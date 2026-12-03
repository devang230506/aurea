"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Camera,
  Eye,
  Gem,
  Hand,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTheme } from "@/lib/contexts/ThemeContext";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import {
  DEFAULT_DESIGN_CONFIG,
  type RingDesignConfig,
} from "@/lib/design-lab/schema";
import {
  DIAMOND_COLORS,
  METAL_COLORS,
  METAL_GRADES,
  resolveMetalHex,
} from "@/lib/design-lab/catalog";
import { checkMetalColorCompatibility } from "@/lib/design-lab/compatibility";
import { prefetchModelAsset } from "@/lib/viewer-3d/asset-cache";
import {
  acquireWebGLSlot,
  releaseWebGLSlot,
  subscribeWebGLSlot,
} from "@/lib/viewer-3d/context-registry";
import {
  detectQualityTier,
  hasWebGLSupport,
  loadViewerSessionPrefs,
  saveViewerSessionPrefs,
} from "@/lib/viewer-3d/quality-tier";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { cn } from "@/lib/utils";
import { ImageSequenceFallback } from "./ImageSequenceFallback";
import "./product-viewer-3d.css";
import { ViewerFeatureAdapter } from "./ViewerFeatureAdapter";
import { useViewerFeatureFlags } from "@/lib/viewer-3d/feature-flags";
import type { ProductViewer3DSceneHandle } from "./ProductViewer3DScene";
import type {
  CameraViewPreset,
  ProductViewer3DProps,
  ProductViewer3DHandle,
  ProductViewerSnapshotOptions,
  QualityTier,
  ViewerMode,
} from "./types";

const ProductViewer3DScene = dynamic(
  () => import("./ProductViewer3DScene").then((m) => m.ProductViewer3DScene),
  { ssr: false }
);

const MODE_OPTIONS: { id: ViewerMode; label: string; icon: typeof RotateCw }[] = [
  { id: "spin", label: "360 Spin", icon: RotateCw },
  { id: "inspect", label: "Inspect", icon: Eye },
  { id: "views", label: "Views", icon: Camera },
  { id: "material", label: "Material", icon: Palette },
  { id: "gem", label: "Gem Focus", icon: Gem },
];

const VIEW_PRESETS: CameraViewPreset[] = ["Front", "Top", "Side", "Profile", "Finger View"];

type InternalViewerProps = ProductViewer3DProps & {
  viewerV2?: boolean;
  snapshotEnabled?: boolean;
};

const ProductViewer3DBase = forwardRef<ProductViewer3DHandle, InternalViewerProps>(
  function ProductViewer3DBase(
    {
      productName,
      altText,
      poster,
      fallbackFrames = [],
      modelUrl,
      hotspots = [],
      designLabConfig,
      gemDimensions,
      activeDesignStep,
      onDesignConfigChange,
      activation = "view",
      defaultMode = "spin",
      defaultView = "Profile",
      compact = false,
      hideMaterialControls = false,
      stageClassName,
      className,
      screenReaderSummary,
      onModeChange,
      viewerV2 = false,
      snapshotEnabled = false,
    },
    ref
  ) {
    const slotId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const cursorRef = useRef<HTMLDivElement>(null);
    const sceneHandleRef = useRef<ProductViewer3DSceneHandle | null>(null);
    const lastTapRef = useRef(0);

    const { resolvedTheme } = useTheme();
    const { isMobile, isLowPower, reducedMotion } = useDeviceCapability();
    const isDark = resolvedTheme === "dark";

    const [mode, setModeState] = useState<ViewerMode>(defaultMode);
    const [viewPreset, setViewPresetState] = useState<CameraViewPreset>(defaultView);
    const [localConfig, setLocalConfig] = useState<RingDesignConfig>(
      designLabConfig ?? DEFAULT_DESIGN_CONFIG
    );
    const [nearViewport, setNearViewport] = useState(false);
    const [userActivated, setUserActivated] = useState(activation === "view");
    const [ownsWebGLSlot, setOwnsWebGLSlot] = useState(false);
    const [forceFallback, setForceFallback] = useState(false);
    const [fallbackNotice, setFallbackNotice] = useState<string | undefined>(undefined);
    const [sceneReady, setSceneReady] = useState(false);
    const [loadProgress, setLoadProgress] = useState(0);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [tier, setTier] = useState<QualityTier>("high");
    const [ceilingTier, setCeilingTier] = useState<QualityTier>("high");
    const [zoomCmd, setZoomCmd] = useState<{ dir: -1 | 0 | 1; seq: number }>({ dir: 0, seq: 0 });
    const [rotCmd, setRotCmd] = useState<{ dir: -1 | 0 | 1; seq: number }>({ dir: 0, seq: 0 });
    const [resetSignal, setResetSignal] = useState(0);

    const effectiveConfig = designLabConfig ?? localConfig;
    const isCoarsePointer = isMobile;
    const labelAlt = altText || `${productName} interactive 3D ring view`;

    // Restore session mode/view & detect initial quality tier cleanly on mount
    useEffect(() => {
      const prefs = loadViewerSessionPrefs();
      if (prefs.mode) setModeState(prefs.mode);
      if (prefs.view) setViewPresetState(prefs.view);

      const hasGL = hasWebGLSupport();
      const detected = detectQualityTier({
        hardwareConcurrency: navigator.hardwareConcurrency,
        deviceMemory: (navigator as unknown as { deviceMemory?: number }).deviceMemory,
        isCoarsePointer: window.matchMedia("(pointer: coarse)").matches,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        hasWebGL: hasGL,
      });

      setTier(detected);
      setCeilingTier(detected);

      if (!hasGL || detected === "fallback") {
        setForceFallback(true);
        setFallbackNotice("360° studio image view active for current device compatibility.");
      }

      if (reducedMotion) {
        setUserActivated(false);
      }
    }, [reducedMotion]);

    // IntersectionObserver for lazy WebGL boot & release off-screen
    useEffect(() => {
      const el = rootRef.current;
      if (!el || typeof IntersectionObserver === "undefined") {
        setNearViewport(true);
        return;
      }
      const obs = new IntersectionObserver(
        ([entry]) => {
          setNearViewport(entry.isIntersecting);
        },
        { rootMargin: "220px" }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, []);

    // Enforce 1-WebGL-context budget via central registry
    const wantsCanvas = nearViewport && userActivated && !forceFallback;
    useEffect(() => {
      if (!wantsCanvas) {
        releaseWebGLSlot(slotId);
        setOwnsWebGLSlot(false);
        return;
      }

      const priority = isFullscreen ? 20 : activation === "intent" ? 12 : 5;
      setOwnsWebGLSlot(acquireWebGLSlot(slotId, priority));

      const unsub = subscribeWebGLSlot((ownerId) => {
        setOwnsWebGLSlot(ownerId === slotId);
      });

      return () => {
        unsub();
        releaseWebGLSlot(slotId);
      };
    }, [wantsCanvas, slotId, isFullscreen, activation]);

    // Prefetch model GLB on idle / near viewport
    useEffect(() => {
      if (nearViewport && modelUrl) {
        prefetchModelAsset(modelUrl);
      }
    }, [nearViewport, modelUrl]);

    // Fullscreen ESC & browser fullscreen API
    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        }
      };
      const onFsChange = () => {
        setIsFullscreen(document.fullscreenElement === rootRef.current);
      };
      window.addEventListener("keydown", onKey);
      document.addEventListener("fullscreenchange", onFsChange);
      return () => {
        window.removeEventListener("keydown", onKey);
        document.removeEventListener("fullscreenchange", onFsChange);
      };
    }, [isFullscreen]);

    const toggleFullscreen = useCallback(async () => {
      const el = rootRef.current;
      if (document.fullscreenElement === el) {
        try {
          await document.exitFullscreen();
        } catch {
          // Keep the existing CSS state consistent even if the browser refuses to exit.
        } finally {
          setIsFullscreen(false);
        }
        return;
      }
      if (el?.requestFullscreen) {
        try {
          await el.requestFullscreen();
          setIsFullscreen(true);
        } catch {
          // Avoid leaving the viewer in fixed positioning when browser fullscreen is denied.
          setIsFullscreen(false);
        }
        return;
      }
      setIsFullscreen((current) => !current);
    }, []);

    const setMode = useCallback(
      (next: ViewerMode) => {
        setModeState(next);
        saveViewerSessionPrefs({ mode: next });
        onModeChange?.(next);
        if (!userActivated) setUserActivated(true);
      },
      [onModeChange, userActivated]
    );

    const setView = useCallback((next: CameraViewPreset) => {
      setViewPresetState(next);
      setModeState("views");
      saveViewerSessionPrefs({ view: next, mode: "views" });
    }, []);

    const resetView = useCallback(() => {
      setViewPresetState(defaultView);
      setModeState("spin");
      setResetSignal((s) => s + 1);
    }, [defaultView]);

    const handleDownloadScreenshot = useCallback(() => {
      const dataUrl = sceneHandleRef.current?.captureScreenshot();
      if (!dataUrl) return;
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${productName.toLowerCase().replace(/\s+/g, "-")}-aurea-3d.png`;
      a.click();
    }, [productName]);

    useImperativeHandle(ref, () => ({
      captureScreenshot: () => sceneHandleRef.current?.captureScreenshot() ?? null,
      getSnapshot: (options: ProductViewerSnapshotOptions) => snapshotEnabled
        ? sceneHandleRef.current?.getSnapshot(options) ?? Promise.resolve(null)
        : Promise.resolve(null),
      setMode,
      setView,
      resetView,
    }), [resetView, setMode, setView, snapshotEnabled]);

    const updateMaterialConfig = (updater: (prev: RingDesignConfig) => RingDesignConfig) => {
      if (onDesignConfigChange) {
        onDesignConfigChange(updater);
      } else {
        setLocalConfig((prev) => updater(prev));
      }
      if (!userActivated) setUserActivated(true);
    };

    const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setRotCmd((c) => ({ dir: -1, seq: c.seq + 1 }));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setRotCmd((c) => ({ dir: 1, seq: c.seq + 1 }));
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoomCmd((c) => ({ dir: 1, seq: c.seq + 1 }));
      } else if (e.key === "-") {
        e.preventDefault();
        setZoomCmd((c) => ({ dir: -1, seq: c.seq + 1 }));
      } else if (e.key === "0" || e.key.toLowerCase() === "r") {
        e.preventDefault();
        resetView();
      }
    };

    // Transform-only custom cursor ring on desktop WebGL canvas
    const handlePointerMoveCursor = (e: React.PointerEvent<HTMLDivElement>) => {
      if (isCoarsePointer || reducedMotion || !cursorRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cursorRef.current.style.opacity = "1";
      cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const handleDoubleActivateGem = () => {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        setMode(mode === "gem" ? "inspect" : "gem");
      }
      lastTapRef.current = now;
    };

    const showWebGL = wantsCanvas && ownsWebGLSlot;

    const accessibleDescription = useMemo(
      () =>
        screenReaderSummary ||
        `${labelAlt}. Current mode: ${mode}. Camera angle: ${viewPreset}. Use arrow keys to rotate, plus and minus keys to zoom, R to reset.`,
      [screenReaderSummary, labelAlt, mode, viewPreset]
    );

    return (
      <div
        ref={rootRef}
        data-viewer-root
        data-viewer-version={viewerV2 ? "v2" : "legacy"}
        tabIndex={0}
        onKeyDown={handleContainerKeyDown}
        onMouseEnter={() => {
          if (activation === "intent" && !reducedMotion && !isLowPower) {
            setUserActivated(true);
          }
          if (modelUrl) prefetchModelAsset(modelUrl);
        }}
        role="region"
        aria-label={`${productName} 3D Product Viewer`}
        className={cn(
          "relative flex flex-col rounded-card border border-theme-border bg-theme-surface overflow-hidden shadow-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent",
          isFullscreen && "fixed inset-0 z-[110] rounded-none border-none h-screen w-screen bg-theme-bg",
          className
        )}
      >
        <p className="sr-only" aria-live="polite">
          {accessibleDescription}
        </p>

        {/* Viewport Stage (ResizeObserver-driven via flex/aspect container, touch-action: pan-y) */}
        <div
          onPointerMove={handlePointerMoveCursor}
          onPointerLeave={() => {
            if (cursorRef.current) cursorRef.current.style.opacity = "0";
          }}
          onPointerDown={handleDoubleActivateGem}
          style={{ touchAction: "pan-y" }}
          className={cn(
            "relative w-full overflow-hidden",
            viewerV2
              ? "viewer-v2-stage"
              : "bg-theme-bg",
            isFullscreen
              ? "flex-1"
              : stageClassName
              ? stageClassName
              : compact
              ? "aspect-[4/3] min-h-[260px]"
              : "aspect-square max-h-[540px]"
          )}
        >
          {/* LCP Poster First + Smooth Opacity Crossfade */}
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-200",
              showWebGL && sceneReady ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
          >
            <Image
              src={poster}
              alt={labelAlt}
              fill
              priority={!compact}
              sizes="(max-width: 768px) 92vw, 560px"
              className="object-cover"
            />
          </div>

          {forceFallback ? (
            <div className="relative z-10 w-full h-full">
              <ImageSequenceFallback
                frames={fallbackFrames}
                poster={poster}
                altText={labelAlt}
                notice={fallbackNotice}
                compact={compact}
                onSwitchTo3D={
                  hasWebGLSupport()
                    ? () => {
                        setForceFallback(false);
                        setUserActivated(true);
                      }
                    : undefined
                }
              />
            </div>
          ) : showWebGL ? (
            <ErrorBoundary
              fallback={
                <ImageSequenceFallback
                  frames={fallbackFrames}
                  poster={poster}
                  altText={labelAlt}
                  notice="Studio 360° image fallback active"
                  compact={compact}
                />
              }
            >
              <div
                className={cn(
                  "relative z-10 w-full h-full transition-opacity duration-500",
                  sceneReady ? "opacity-100" : "opacity-0"
                )}
              >
                <ProductViewer3DScene
                  mode={mode}
                  viewPreset={viewPreset}
                  tier={tier}
                  ceilingTier={ceilingTier}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  isDark={isDark}
                  isActive={nearViewport}
                  viewerV2={viewerV2}
                  snapshotEnabled={snapshotEnabled}
                  modelUrl={modelUrl}
                  designLabConfig={effectiveConfig}
                  gemDimensions={gemDimensions}
                  activeDesignStep={activeDesignStep}
                  hotspots={hotspots}
                  zoomCommand={zoomCmd}
                  rotateCommand={rotCmd}
                  resetSignal={resetSignal}
                  onTierChange={setTier}
                  onProgress={(pct, active) => {
                    setLoadProgress(pct);
                    if (!active) setSceneReady(true);
                  }}
                  onFirstInteract={() => setHasInteracted(true)}
                  onContextLost={() => {
                    setForceFallback(true);
                    setFallbackNotice("3D context paused — 360° image mode active.");
                  }}
                  onReady={(handle) => {
                    sceneHandleRef.current = handle;
                    setSceneReady(true);
                    setLoadProgress(100);
                  }}
                />
              </div>

              {/* Plain Scrim Loading Overlay with Thin Progress Bar (No full-screen blur) */}
              {!sceneReady && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-theme-bg/85 gap-3 pointer-events-none">
                  <span className="font-serif text-xl tracking-[0.26em] text-theme-accent-text uppercase">
                    AUREA
                  </span>
                  <p className="text-xs font-medium text-theme-soft tabular-nums">
                    Preparing 3D showcase… {loadProgress}%
                  </p>
                  <div className="w-44 h-[2px] rounded-full bg-theme-border overflow-hidden">
                    <div
                      style={{ width: `${Math.max(12, loadProgress)}%` }}
                      className="h-full bg-theme-accent transition-all duration-150"
                    />
                  </div>
                </div>
              )}
            </ErrorBoundary>
          ) : (
            <div className="absolute inset-0 z-10 flex items-end justify-center p-5 bg-gradient-to-t from-theme-emerald/75 via-transparent to-transparent">
              <button
                type="button"
                onClick={() => {
                  setForceFallback(false);
                  setUserActivated(true);
                }}
                className="btn-luxury-sheen min-h-[44px] inline-flex items-center gap-2 rounded-pill bg-theme-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-theme-accent-fg shadow-emerald"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {activation === "intent" ? "Tap to view in 3D" : "Load Interactive 3D"}
              </button>
            </div>
          )}

          {/* First-View Hint Badge (positioned above zoom bar on small screens, bottom-left on larger screens) */}
          {showWebGL && sceneReady && !hasInteracted && (
            <div className="pointer-events-none absolute bottom-16 left-3 sm:bottom-3 z-20 max-w-[85%] sm:max-w-[58%]">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-theme-emerald/90 border border-theme-accent/45 px-3 py-1.5 text-[11px] font-medium text-theme-champagne-soft shadow-emerald">
                <Hand className="w-3.5 h-3.5 text-theme-accent shrink-0" aria-hidden="true" />
                {isCoarsePointer ? "Drag to rotate · Pinch to zoom" : "Click to enable scroll zoom · Drag to spin"}
              </span>
            </div>
          )}

          {/* Top-right Utility Strip: Fallback, Screenshot, Fullscreen */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setForceFallback((f) => !f)}
              className="min-h-[44px] px-3.5 rounded-pill bg-theme-surface/95 border border-theme-border text-[11px] font-semibold text-theme-text hover:border-theme-accent transition-colors cursor-pointer"
            >
              {forceFallback ? "3D Studio" : "360° Frames"}
            </button>

            {showWebGL && (
              <button
                type="button"
                onClick={handleDownloadScreenshot}
                aria-label="Download PNG screenshot"
                title="Save PNG snapshot"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-pill bg-theme-surface/95 border border-theme-border text-theme-text hover:border-theme-accent transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Open fullscreen"}
              title={isFullscreen ? "Exit fullscreen (Esc)" : "Fullscreen"}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-pill bg-theme-surface/95 border border-theme-border text-theme-text hover:border-theme-accent transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Floating Zoom & Reset Controls */}
          {showWebGL && (
            <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-0.5 rounded-pill bg-theme-surface/95 border border-theme-border p-1 shadow-sm">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoomCmd((c) => ({ dir: -1, seq: c.seq + 1 }))}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-theme-soft hover:text-theme-text cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoomCmd((c) => ({ dir: 1, seq: c.seq + 1 }))}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-theme-soft hover:text-theme-text cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Reset camera view"
                onClick={resetView}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-theme-soft hover:text-theme-text border-l border-theme-border pl-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Optional Desktop Custom Cursor Ring (transform-only) */}
          {!isCoarsePointer && !reducedMotion && showWebGL && (
            <div
              ref={cursorRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-30 h-10 w-10 rounded-full border border-theme-accent/70 transition-opacity duration-200 will-change-transform"
            />
          )}
        </div>

        {/* Viewer Mode Switcher & Contextual Views / Material Strip */}
        <div className="border-t border-theme-border bg-theme-surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="3D viewer modes">
              {MODE_OPTIONS.filter((opt) => !hideMaterialControls || opt.id !== "material").map((opt) => {
                const Icon = opt.icon;
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(opt.id)}
                    className={cn(
                      "min-h-[40px] inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent"
                        : "bg-theme-bg text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] text-theme-soft hidden sm:inline">
              Drag to orbit · Arrow keys rotate · Use +/− to zoom
            </span>
          </div>

          {mode === "views" && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-theme-border/60" role="group" aria-label="Preset camera views">
              {VIEW_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setView(preset)}
                  className={cn(
                    "min-h-[38px] px-3 py-1 rounded-pill border text-xs font-medium transition-colors",
                    viewPreset === preset
                      ? "bg-theme-accent text-theme-accent-fg border-theme-accent font-semibold"
                      : "bg-theme-bg text-theme-soft border-theme-border hover:border-theme-accent"
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          )}

          {mode === "material" && !hideMaterialControls && (
            <div className="pt-2.5 border-t border-theme-border/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Switch metal color">
                <span className="text-[11px] uppercase tracking-[0.1em] text-theme-muted mr-1">Metal:</span>
                {METAL_GRADES.slice(0, 3).map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() =>
                      updateMaterialConfig((p) => ({
                        ...p,
                        head: { ...p.head, metal: grade },
                        band: { ...p.band, metal: grade },
                      }))
                    }
                    className={cn(
                      "min-h-[36px] px-2.5 py-1 rounded-pill border text-[11px] font-medium",
                      effectiveConfig.band.metal === grade
                        ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent"
                        : "bg-theme-bg text-theme-soft border-theme-border"
                    )}
                  >
                    {grade}
                  </button>
                ))}
                {METAL_COLORS.map((mc) => {
                  const compat = checkMetalColorCompatibility(effectiveConfig.band.metal, mc);
                  return (
                    <button
                      key={mc}
                      type="button"
                      disabled={!compat.compatible}
                      title={compat.reason || mc}
                      aria-label={`Select ${mc} metal`}
                      onClick={() =>
                        updateMaterialConfig((p) => ({
                          ...p,
                          head: { ...p.head, metalColor: mc },
                          band: { ...p.band, metalColor: mc },
                        }))
                      }
                      className={cn(
                        "min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-pill border text-[11px]",
                        !compat.compatible
                          ? "opacity-40 cursor-not-allowed border-theme-border"
                          : effectiveConfig.band.metalColor === mc
                          ? "border-theme-accent bg-theme-elevated text-theme-text font-semibold"
                          : "border-theme-border bg-theme-bg text-theme-soft"
                      )}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-theme-border"
                        style={{ backgroundColor: resolveMetalHex(effectiveConfig.band.metal, mc) }}
                      />
                      {mc}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Switch diamond color">
                <span className="text-[11px] uppercase tracking-[0.1em] text-theme-muted mr-1">Stone:</span>
                {DIAMOND_COLORS.slice(0, 5).map((dc) => (
                  <button
                    key={dc.id}
                    type="button"
                    aria-label={`Select ${dc.label} diamond`}
                    onClick={() =>
                      updateMaterialConfig((p) => ({
                        ...p,
                        diamond: { ...p.diamond, color: dc.id },
                      }))
                    }
                    className={cn(
                      "min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-pill border text-[11px]",
                      effectiveConfig.diamond.color === dc.id
                        ? "border-theme-accent bg-theme-elevated text-theme-text font-semibold"
                        : "border-theme-border bg-theme-bg text-theme-soft"
                    )}
                  >
                    <span className="h-2.5 w-2.5 rounded-full border border-theme-border" style={{ backgroundColor: dc.hex }} />
                    {dc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

export const ProductViewer3D = forwardRef<ProductViewer3DHandle, ProductViewer3DProps>(
  function ProductViewer3D(props, ref) {
    const { viewerV2, tryOn } = useViewerFeatureFlags();
    const baseRef = useRef<ProductViewer3DHandle>(null);
    useImperativeHandle(ref, () => ({
      captureScreenshot: () => baseRef.current?.captureScreenshot() ?? null,
      getSnapshot: (options) => baseRef.current?.getSnapshot(options) ?? Promise.resolve(null),
      setMode: (mode) => baseRef.current?.setMode(mode),
      setView: (view) => baseRef.current?.setView(view),
      resetView: () => baseRef.current?.resetView(),
    }), []);
    const viewer = (
      <ProductViewer3DBase
        {...props}
        ref={baseRef}
        viewerV2={viewerV2}
        snapshotEnabled={viewerV2 || tryOn}
      />
    );
    const getSnapshot = useCallback(
      (options: ProductViewerSnapshotOptions) => baseRef.current?.getSnapshot(options) ?? Promise.resolve(null),
      []
    );
    if (!tryOn) return viewer;
    return (
      <ViewerFeatureAdapter
        config={props.designLabConfig ?? DEFAULT_DESIGN_CONFIG}
        tryOn={tryOn}
        getSnapshot={getSnapshot}
      >
        {viewer}
      </ViewerFeatureAdapter>
    );
  }
);
