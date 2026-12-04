"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronRight,
  Copy,
  GripHorizontal,
  Heart,
  Info,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Diamond, DIAMONDS } from "@/lib/data";
import {
  BAND_STYLES,
  BAND_WIDTHS,
  CARAT_STEPS,
  DIAMOND_COLORS,
  GEM_SHAPES,
  HEAD_STYLES,
  METAL_COLORS,
  METAL_GRADES,
  SIDE_DIAMOND_TYPES,
  US_RING_SIZES,
  resolveMetalHex,
} from "@/lib/design-lab/catalog";
import {
  checkBandWidthCompatibility,
  checkHeadShapeCompatibility,
  checkMetalColorCompatibility,
} from "@/lib/design-lab/compatibility";
import {
  DEFAULT_DESIGN_CONFIG,
  RingDesignConfig,
  decodeConfigFromParams,
  encodeConfigToParams,
  validateDesignConfig,
} from "@/lib/design-lab/schema";
import { calculateDesignPricing, DesignPriceBreakdown } from "@/lib/design-lab/pricing";
import { getGemDimensionsMm } from "@/lib/design-lab/sizing";
import { useCart } from "@/lib/contexts/CartContext";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import type { DesignLabCanvasHandle } from "./DesignLabCanvas";
import { BandThumbSvg, HeadThumbSvg, ShapeThumbSvg, WidthThumbSvg } from "./SvgSwatches";
import { SharePopover } from "./SharePopover";
import { SelectionBreakdownDrawer } from "./SelectionBreakdownDrawer";
import { BuilderCertificatePanel } from "@/components/authenticity/BuilderCertificatePanel";
import { getCertificateForProduct } from "@/content/authenticity";
import { QuoteRequestModal } from "./QuoteRequestModal";

const DesignLabCanvas = dynamic(
  () => import("./DesignLabCanvas").then((m) => m.DesignLabCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-square w-full max-h-[540px] rounded-2xl border border-line bg-bg-alt flex flex-col items-center justify-center gap-2">
        <span className="font-serif text-xl tracking-[0.2em] text-ink">AUREA</span>
        <span className="text-xs text-ink-soft">Loading 3D ring studio...</span>
      </div>
    ),
  }
);

const LAB_TABS = [
  { id: 1, label: "1. Shape" },
  { id: 2, label: "2. Head" },
  { id: 3, label: "3. Band" },
  { id: 4, label: "4. Diamond" },
] as const;

interface EnrichedDiamond extends Diamond {
  lengthMm: number;
  widthMm: number;
  depthMm: number;
  fancyColor: string;
}

const DRAFT_STORAGE_KEY = "aurea_design_lab_draft_v1";
const WISHLIST_STORAGE_KEY = "aurea_design_lab_wishlist_v1";

export function DesignLabWorkspace({ initialDiamond }: { initialDiamond: Diamond | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewerFeatureFlagOverrides] = useState(() => ({
    viewerV2: searchParams.get("viewer") === "v2" ? true : undefined,
    tryOn: searchParams.get("tryon") === "1" ? true : undefined,
  }));
  const { add, openDrawer } = useCart();
  const canvasRef = useRef<DesignLabCanvasHandle>(null);

  const [config, setConfig] = useState<RingDesignConfig>(() => {
    const hasQuery = searchParams.toString().length > 0;
    if (hasQuery) return decodeConfigFromParams(searchParams);
    if (initialDiamond) {
      return validateDesignConfig({
        ...DEFAULT_DESIGN_CONFIG,
        diamond: {
          shape: initialDiamond.shape,
          carat: Math.min(5, Math.max(0.5, Math.round(initialDiamond.carat * 2) / 2)),
          color: "White",
          stockId: initialDiamond.id,
        },
      });
    }
    return DEFAULT_DESIGN_CONFIG;
  });

  const [activeStep, setActiveStep] = useState<number>(() => Number(searchParams.get("step")) || 1);
  const [inventory, setInventory] = useState<EnrichedDiamond[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [pricing, setPricing] = useState<DesignPriceBreakdown>(() => calculateDesignPricing(config));
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState<string | null>(null);

  // Restore guest draft if URL has no parameters
  useEffect(() => {
    if (searchParams.toString().length > 0) return;
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) setConfig(validateDesignConfig(JSON.parse(saved)));
    } catch {
      // ignore storage failure
    }
  }, [searchParams]);

  // Persist guest draft + sync URL
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
    const sp = encodeConfigToParams(config);
    sp.set("step", String(activeStep));
    router.replace(`/design-lab?${sp.toString()}`, { scroll: false });
  }, [config, activeStep, router]);

  // Server-authoritative pricing fetch
  useEffect(() => {
    let active = true;
    fetch("/api/design-lab/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.pricing) setPricing(data.pricing);
      })
      .catch(() => {
        if (active) setPricing(calculateDesignPricing(config));
      });
    return () => {
      active = false;
    };
  }, [config]);

  // Inventory diamonds filtered by shape / carat / color
  useEffect(() => {
    let active = true;
    setLoadingInventory(true);
    const sp = new URLSearchParams({
      shape: config.diamond.shape,
      carat: String(config.diamond.carat),
      color: config.diamond.color,
    });
    fetch(`/api/design-lab/diamonds?${sp.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data?.diamonds)) setInventory(data.diamonds);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoadingInventory(false);
      });
    return () => {
      active = false;
    };
  }, [config.diamond.shape, config.diamond.carat, config.diamond.color]);

  const selectedDiamond = useMemo(
    () => DIAMONDS.find((d) => d.id === config.diamond.stockId) ?? null,
    [config.diamond.stockId]
  );

  // Real stone measurements override carat-to-mm approximation
  const gemDimensions = useMemo(
    () =>
      getGemDimensionsMm(
        config.diamond.shape,
        selectedDiamond?.carat ?? config.diamond.carat,
        selectedDiamond?.measurements,
        selectedDiamond?.lwRatio
      ),
    [config.diamond.shape, config.diamond.carat, selectedDiamond]
  );

  const shareUrl = useMemo(() => {
    const sp = encodeConfigToParams(config);
    if (typeof window === "undefined") return `/design-lab?${sp.toString()}`;
    return `${window.location.origin}/design-lab?${sp.toString()}`;
  }, [config]);

  const screenReaderSummary = `Current ring: ${selectedDiamond ? `${selectedDiamond.carat} carat` : `${config.diamond.carat} carat`
    } ${config.diamond.color} ${config.diamond.shape} diamond (${gemDimensions.lengthMm} by ${gemDimensions.widthMm
    } millimeters), ${config.head.style} head in ${config.head.metal} ${config.head.metalColor ?? ""
    }, ${config.band.widthMm} millimeter ${config.band.style} band in ${config.band.metal} ${config.band.metalColor ?? ""
    }, US size ${config.ringSize}. Total ${formatPrice(pricing.totalPrice)}.`;

  const updateConfig = (updater: (prev: RingDesignConfig) => RingDesignConfig) => {
    setConfig((prev) => validateDesignConfig(updater(prev)));
  };

  const handleReset = () => {
    setConfig(DEFAULT_DESIGN_CONFIG);
    setActiveStep(1);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleWishlist = () => {
    const screenshot = canvasRef.current?.captureScreenshot() ?? null;
    try {
      const existing = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || "[]");
      existing.unshift({ id: Date.now(), config, screenshot, savedAt: new Date().toISOString() });
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(existing.slice(0, 20)));
      setWishlisted(true);
      setTimeout(() => setWishlisted(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleSaveSnapshot = () => {
    const dataUrl = canvasRef.current?.captureScreenshot();
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `aurea-${config.diamond.shape.toLowerCase()}-ring.png`;
    a.click();
  };

  const handleFinalize = async () => {
    if (isFinalizing) return;
    setIsFinalizing(true);
    setFinalizeError(null);

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });
      const data = await res.json();
      if (!res.ok || !data?.item) {
        throw new Error(data?.error || "Could not verify configuration with server.");
      }
      const screenshot = canvasRef.current?.captureScreenshot();
      add({
        ...data.item,
        image: screenshot || data.item.image,
      });
      openDrawer();
    } catch (err) {
      setFinalizeError(err instanceof Error ? err.message : "Failed to add ring to bag. Please retry.");
    } finally {
      setIsFinalizing(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <Breadcrumbs items={[{ label: "3D Design Lab" }]} />
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-gold-dark">
            AUREA 3D Studio
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
            Ring Design Lab
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5" onClick={handleReset}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Design</span>
          </Button>
          <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5" onClick={handleCopyLink}>
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? "Copied" : "Copy Link"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-[40px] gap-1.5"
            onClick={handleWishlist}
            aria-pressed={wishlisted}
          >
            <Heart className={cn("w-3.5 h-3.5", wishlisted && "fill-red-600 text-red-600")} />
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Wishlist"}</span>
          </Button>
          <SharePopover shareUrl={shareUrl} onSaveImage={handleSaveSnapshot} summaryText={screenReaderSummary} />
          <Button
            size="sm"
            variant="secondary"
            className="min-h-[40px] gap-1.5"
            onClick={() => setQuoteOpen(true)}
          >
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>Bring Vision to Life</span>
          </Button>
        </div>
      </div>

      {/* Main Responsive Split: Desktop Side-by-Side | Mobile Canvas Top + Expandable Bottom Sheet */}
      <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
        {/* Left / Top: Live Modular 3D Ring Canvas */}
        <div className="lg:sticky lg:top-24">
          <ErrorBoundary>
            <DesignLabCanvas
              ref={canvasRef}
              config={config}
              dims={gemDimensions}
              activeStep={activeStep}
              screenReaderSummary={screenReaderSummary}
              onConfigChange={setConfig}
              featureFlagOverrides={viewerFeatureFlagOverrides}
            />
          </ErrorBoundary>
        </div>

        {/* Right / Bottom Sheet Controls */}
        <div
          className={cn(
            "bg-card border border-line rounded-2xl p-5 sm:p-6 shadow-sm transition-all duration-300",
            "lg:relative",
            mobileSheetExpanded && "ring-2 ring-gold/40"
          )}
        >
          {/* Mobile Sheet Handle */}
          <button
            type="button"
            onClick={() => setMobileSheetExpanded((e) => !e)}
            className="lg:hidden w-full flex flex-col items-center pb-3 mb-3 border-b border-line text-muted"
            aria-label="Toggle controls panel height"
          >
            <GripHorizontal className="w-6 h-5" />
            <span className="text-[10px] uppercase tracking-wider">
              {mobileSheetExpanded ? "Compact Controls" : "Expand Controls"}
            </span>
          </button>

          {/* 4-Step Tab Bar */}
          <div role="tablist" aria-label="Design Lab steps" className="grid grid-cols-4 gap-2 mb-6">
            {LAB_TABS.map((tab) => {
              const active = activeStep === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStep(tab.id)}
                  className={cn(
                    "min-h-[44px] rounded-lg px-2 py-2 text-xs sm:text-sm font-medium border transition-all",
                    active
                      ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent shadow-sm"
                      : "bg-theme-bg text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* STEP 1: SHAPE, CARAT, DIAMOND COLOR */}
          {activeStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink mb-3">Diamond Shape</h2>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5" role="radiogroup" aria-label="Diamond shape">
                  {GEM_SHAPES.map((shape) => {
                    const selected = config.diamond.shape === shape;
                    return (
                      <button
                        key={shape}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          updateConfig((p) => ({ ...p, diamond: { ...p.diamond, shape, stockId: undefined } }))
                        }
                        className={cn(
                          "flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 transition-all min-h-[84px]",
                          selected ? "border-theme-accent bg-theme-elevated scale-[1.02]" : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <ShapeThumbSvg shape={shape} />
                        <span className="text-xs font-medium text-ink">{shape}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-sm text-ink">Carat Weight</h3>
                  <span className="font-sans text-xs font-medium tabular-nums text-gold-dark">
                    {config.diamond.carat.toFixed(2)} ct ({gemDimensions.lengthMm}×{gemDimensions.widthMm}mm)
                  </span>
                </div>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Carat weight">
                  {CARAT_STEPS.map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      role="radio"
                      aria-checked={config.diamond.carat === ct}
                      onClick={() =>
                        updateConfig((p) => ({ ...p, diamond: { ...p.diamond, carat: ct, stockId: undefined } }))
                      }
                      className={cn(
                        "min-h-[44px] px-3 py-1.5 rounded-lg border font-sans text-xs tabular-nums transition-all",
                        config.diamond.carat === ct
                          ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent"
                          : "border-theme-border bg-theme-bg text-theme-soft hover:border-theme-accent"
                      )}
                    >
                      {ct.toFixed(2)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-sm text-ink mb-2">Diamond Color</h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2" role="radiogroup" aria-label="Diamond color">
                  {DIAMOND_COLORS.map((c) => {
                    const selected = config.diamond.color === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateConfig((p) => ({ ...p, diamond: { ...p.diamond, color: c.id } }))}
                        className={cn(
                          "min-h-[44px] flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-all",
                          selected ? "border-theme-accent bg-theme-elevated scale-[1.02]" : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" aria-hidden="true">
                          <circle cx="10" cy="10" r="8" fill={c.hex} stroke="#9ca3af" strokeWidth="1" />
                        </svg>
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: HEAD STYLE, SIDE STONES, HEAD METAL */}
          {activeStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink mb-3">Head Style</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Head style">
                  {HEAD_STYLES.map((h) => {
                    const compat = checkHeadShapeCompatibility(h.id, config.diamond.shape);
                    const selected = config.head.style === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={!compat.compatible}
                        title={compat.reason}
                        onClick={() => updateConfig((p) => ({ ...p, head: { ...p.head, style: h.id } }))}
                        className={cn(
                          "group relative flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all min-h-[92px]",
                          !compat.compatible
                            ? "opacity-45 cursor-not-allowed bg-bg-alt border-line"
                            : selected
                              ? "border-theme-accent bg-theme-elevated scale-[1.02]"
                              : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <HeadThumbSvg style={h.id} />
                        <span className="text-xs font-medium text-ink">{h.label}</span>
                        {!compat.compatible && (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] text-amber-700"
                            aria-label={compat.reason}
                          >
                            <Info className="w-3 h-3" /> Incompatible
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Head Metal</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {METAL_GRADES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => updateConfig((p) => ({ ...p, head: { ...p.head, metal: m } }))}
                        className={cn(
                          "min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium",
                          config.head.metal === m ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent" : "border-theme-border text-theme-soft"
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Head Metal Color</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {METAL_COLORS.map((c) => {
                      const compat = checkMetalColorCompatibility(config.head.metal, c);
                      return (
                        <button
                          key={c}
                          type="button"
                          disabled={!compat.compatible}
                          title={compat.reason}
                          onClick={() => updateConfig((p) => ({ ...p, head: { ...p.head, metalColor: c } }))}
                          className={cn(
                            "min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium",
                            !compat.compatible
                              ? "opacity-40 cursor-not-allowed border-line"
                              : config.head.metalColor === c
                                ? "border-theme-accent bg-theme-elevated"
                                : "border-theme-border"
                          )}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-line"
                            style={{ backgroundColor: resolveMetalHex(config.head.metal, c) }}
                          />
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Side-Diamond Type</h3>
                  <div className="flex gap-2">
                    {SIDE_DIAMOND_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateConfig((p) => ({ ...p, head: { ...p.head, sideType: t } }))}
                        className={cn(
                          "min-h-[44px] flex-1 rounded-lg border text-xs font-medium",
                          config.head.sideType === t ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent" : "border-theme-border text-theme-text"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Side-Diamond Color</h3>
                  <select
                    aria-label="Head side diamond color"
                    value={config.head.sideColor}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        head: { ...p.head, sideColor: e.target.value as RingDesignConfig["head"]["sideColor"] },
                      }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 border border-theme-border rounded-lg bg-theme-surface text-xs font-medium text-theme-text"
                  >
                    {DIAMOND_COLORS.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BAND STYLE (19), WIDTH (2-5MM), METAL, RING SIZE (US 3-13) */}
          {activeStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink mb-3">Band Style (19 Options)</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1" role="radiogroup" aria-label="Band style">
                  {BAND_STYLES.map((b) => {
                    const selected = config.band.style === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateConfig((p) => ({ ...p, band: { ...p.band, style: b.id } }))}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all",
                          selected ? "border-theme-accent bg-theme-elevated scale-[1.02]" : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <BandThumbSvg style={b.id} />
                        <span className="text-[11px] font-medium text-ink leading-tight">{b.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-sm text-ink mb-2">Band Width (mm)</h3>
                <div className="grid grid-cols-4 gap-2">
                  {BAND_WIDTHS.map((w) => {
                    const compat = checkBandWidthCompatibility(config.band.style, w);
                    return (
                      <button
                        key={w}
                        type="button"
                        disabled={!compat.compatible}
                        title={compat.reason}
                        onClick={() => updateConfig((p) => ({ ...p, band: { ...p.band, widthMm: w } }))}
                        className={cn(
                          "min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-lg border p-2 text-xs font-medium",
                          !compat.compatible
                            ? "opacity-40 cursor-not-allowed border-line"
                            : config.band.widthMm === w
                              ? "border-theme-accent bg-theme-elevated"
                              : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <WidthThumbSvg widthMm={w} />
                        <span>{w} mm</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Band Metal</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {METAL_GRADES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => updateConfig((p) => ({ ...p, band: { ...p.band, metal: m } }))}
                        className={cn(
                          "min-h-[40px] px-2.5 py-1 rounded-lg border text-xs font-medium",
                          config.band.metal === m ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent" : "border-theme-border text-theme-soft"
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Band Metal Color</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {METAL_COLORS.map((c) => {
                      const compat = checkMetalColorCompatibility(config.band.metal, c);
                      return (
                        <button
                          key={c}
                          type="button"
                          disabled={!compat.compatible}
                          title={compat.reason}
                          onClick={() => updateConfig((p) => ({ ...p, band: { ...p.band, metalColor: c } }))}
                          className={cn(
                            "min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium",
                            !compat.compatible
                              ? "opacity-40 cursor-not-allowed border-line"
                              : config.band.metalColor === c
                                ? "border-theme-accent bg-theme-elevated"
                                : "border-theme-border"
                          )}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-line"
                            style={{ backgroundColor: resolveMetalHex(config.band.metal, c) }}
                          />
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Band Diamond Type &amp; Color</h3>
                  <div className="flex gap-2">
                    {SIDE_DIAMOND_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateConfig((p) => ({ ...p, band: { ...p.band, type: t } }))}
                        className={cn(
                          "min-h-[44px] flex-1 rounded-lg border text-xs font-medium",
                          config.band.type === t ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent" : "border-theme-border text-theme-text"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                    <select
                      aria-label="Band diamond color"
                      value={config.band.color}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          band: { ...p.band, color: e.target.value as RingDesignConfig["band"]["color"] },
                        }))
                      }
                      className="min-h-[44px] px-2 border border-theme-border rounded-lg bg-theme-surface text-xs text-theme-text"
                    >
                      {DIAMOND_COLORS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-sm text-ink mb-2">Ring Size (US 3–13)</h3>
                  <select
                    aria-label="US Ring Size"
                    value={config.ringSize}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        ringSize: e.target.value as RingDesignConfig["ringSize"],
                      }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 border border-theme-border rounded-lg bg-theme-surface text-sm font-medium text-theme-text"
                  >
                    {US_RING_SIZES.map((sz) => (
                      <option key={sz} value={sz}>US Size {sz}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: REAL INVENTORY DIAMONDS */}
          {activeStep === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink">Select Your Certified Diamond</h2>
                <p className="text-xs text-ink-soft mt-1">
                  Showing {config.diamond.shape} inventory sorted nearest to {config.diamond.carat.toFixed(2)} ct.
                  Picking a stone updates the 3D ring to its true millimeter proportions.
                </p>
              </div>

              {loadingInventory ? (
                <div className="py-10 text-center text-sm text-ink-soft">Loading certified stock...</div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {inventory.map((d) => {
                    const isPicked = config.diamond.stockId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            diamond: { ...p.diamond, stockId: d.id },
                          }))
                        }
                        className={cn(
                          "w-full flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                          isPicked ? "border-theme-accent bg-theme-elevated ring-1 ring-theme-accent" : "border-theme-border hover:border-theme-accent"
                        )}
                      >
                        <Image
                          src={d.image}
                          alt={`${d.carat}ct ${d.shape}`}
                          width={56}
                          height={56}
                          className="w-14 h-14 rounded-lg object-cover border border-line/60 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-sm font-medium text-ink truncate">
                            {d.carat.toFixed(2)} CT {d.shape} {d.color} {d.clarity} {d.type}
                          </p>
                          <p className="text-xs text-ink-soft">
                            {d.cut} Cut · {d.cert} {d.certNo}
                          </p>
                          <p className="font-sans text-[11px] tabular-nums text-muted mt-0.5">
                            {d.measurements} mm · L/W {d.lwRatio.toFixed(2)} · Table {d.table}%
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-serif text-base font-medium text-ink tabular-nums">
                            {formatPrice(d.price)}
                          </p>
                          {isPicked && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-theme-accent-text">
                              <Check className="w-3 h-3" /> Selected
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <BuilderCertificatePanel certificate={getCertificateForProduct(selectedDiamond ?? config)} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Design Lab Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-theme-surface/95 backdrop-blur-md border-t border-theme-border shadow-emerald-lg">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
            <div>
              <span className="text-xs text-muted block">Setting Only</span>
              <span className="font-serif text-lg font-medium text-ink tabular-nums">
                {formatPrice(pricing.settingPrice)}
              </span>
            </div>
            <div>
              <span className="text-xs text-muted block">
                {selectedDiamond ? "Setting + Diamond" : "Estimated Total"}
              </span>
              <span className="font-serif text-2xl font-medium text-ink tabular-nums">
                {formatPrice(pricing.totalPrice)}
              </span>
            </div>
            <div className="hidden md:block">
              <span className="text-xs text-muted block">Ships By</span>
              <span className="text-xs font-medium text-theme-accent-text">{pricing.shipByDate}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {finalizeError && (
              <p role="alert" className="text-xs text-red-600 font-medium">
                {finalizeError}
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <Button variant="outline" size="md" onClick={() => setBreakdownOpen(true)}>
                Selection Breakdown
              </Button>

              {activeStep < 4 ? (
                <Button size="md" onClick={() => setActiveStep(4)} className="gap-1.5">
                  <span>Choose a Diamond</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  size="md"
                  disabled={isFinalizing}
                  onClick={handleFinalize}
                  className="gap-1.5"
                >
                  <span>{isFinalizing ? "Adding to Bag..." : "Finalize My Design"}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <SelectionBreakdownDrawer
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        config={config}
        dims={gemDimensions}
        pricing={pricing}
        selectedDiamond={selectedDiamond}
      />

      <QuoteRequestModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        config={config}
      />
    </div>
  );
}
