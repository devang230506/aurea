"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  Info,
  Mail,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Undo2,
} from "lucide-react";
import { DIAMONDS, type Diamond } from "@/lib/data";
import {
  BAND_WIDTHS,
  CARAT_STEPS,
  GEM_SHAPES,
  US_RING_SIZES,
  type BandWidthMm,
  type DiamondColor,
  type GemShape,
  type SideDiamondType,
  type USRingSize,
} from "@/lib/design-lab/catalog";
import { checkHeadShapeCompatibility } from "@/lib/design-lab/compatibility";
import { calculateDesignPricing } from "@/lib/design-lab/pricing";
import { getGemDimensionsMm } from "@/lib/design-lab/sizing";
import {
  BAND_OPTIONS,
  BuilderStep,
  BuilderV2State,
  DEFAULT_BUILDER_V2_STATE,
  HEAD_FAMILIES,
  HEAD_OPTIONS,
  SIDE_COLOR_SWATCHES,
  UNIFIED_METAL_OPTIONS,
  calculateBuilderV2Pricing,
  computeOptionDeltaUsd,
  decodeBuilderV2Params,
  encodeBuilderV2Params,
  findBandBySlug,
  findHeadBySlug,
  findMetalBySlug,
  sanitizeBuilderV2State,
  toRingDesignConfig,
  trackBuilderEvent,
} from "@/lib/design-lab/builder-v2";
import { useCart } from "@/lib/contexts/CartContext";
import { cn, formatPrice, type CurrencyCode } from "@/lib/utils";
import type { DesignLabCanvasHandle } from "@/components/design-lab/DesignLabCanvas";
import { SelectionBreakdownDrawer } from "@/components/design-lab/SelectionBreakdownDrawer";
import { BuilderCertificatePanel } from "@/components/authenticity/BuilderCertificatePanel";
import { getCertificateForProduct } from "@/content/authenticity";
import { BuilderV2HelpDrawer } from "@/components/design-lab/BuilderV2HelpDrawer";
import {
  BandThumbSvg,
  HeadThumbSvg,
  ShapeThumbSvg,
} from "@/components/design-lab/SvgSwatches";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const DynamicDesignLabCanvas = dynamic(
  () => import("@/components/design-lab/DesignLabCanvas").then((mod) => mod.DesignLabCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-[45vh] min-h-[260px] lg:h-[500px] w-full rounded-2xl border border-theme-border bg-theme-surface flex items-center justify-center text-sm text-theme-soft">
        Preparing 3D ring studio…
      </div>
    ),
  }
);

type AccordionKey = "style" | "metal" | "side";
const SAVED_BUILDS_KEY = "aurea_builder_v2_saved";

interface DesignLabV2WorkspaceProps {
  initialDiamond?: Diamond | null;
}

export function DesignLabV2Workspace({ initialDiamond }: DesignLabV2WorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewerFeatureFlagOverrides] = useState(() => ({
    viewerV2: searchParams.get("viewer") === "v2" ? true : undefined,
    tryOn: searchParams.get("tryon") === "1" ? true : undefined,
  }));
  const { add, openDrawer } = useCart();
  const canvasRef = useRef<DesignLabCanvasHandle>(null);

  const [state, setState] = useState<BuilderV2State>(() => {
    const decoded = decodeBuilderV2Params(searchParams);
    if (initialDiamond && !decoded.diamondId) {
      return sanitizeBuilderV2State({
        ...decoded,
        diamondId: initialDiamond.id,
        shape: initialDiamond.shape as GemShape,
        carat: initialDiamond.carat,
      });
    }
    return decoded;
  });

  const [undoStack, setUndoStack] = useState<BuilderV2State[]>([]);
  const [openAccordion, setOpenAccordion] = useState<AccordionKey>("style");
  const [openGlossarySlug, setOpenGlossarySlug] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [priceDeltaBanner, setPriceDeltaBanner] = useState<{ deltaUsd: number; ts: number } | null>(
    null
  );
  const [diamondShapeFilter, setDiamondShapeFilter] = useState<"matching" | "all">("matching");
  const [diamondOriginFilter, setDiamondOriginFilter] = useState<"All" | "Lab" | "Natural">("All");
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState<string | null>(null);

  // Sync currency preference from Header
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedCur = localStorage.getItem("aurea_currency") as CurrencyCode | null;
    if (savedCur && ["USD", "INR", "AED", "EUR", "GBP"].includes(savedCur)) {
      setCurrency(savedCur);
    }
    const onCurChange = (ev: Event) => {
      const next = (ev as CustomEvent<CurrencyCode>).detail;
      if (next) setCurrency(next);
    };
    window.addEventListener("aurea-currency-change", onCurChange);
    return () => window.removeEventListener("aurea-currency-change", onCurChange);
  }, []);

  // Sync URL query params cleanly without remounting
  const syncUrl = useCallback(
    (nextState: BuilderV2State) => {
      const sp = encodeBuilderV2Params(nextState);
      router.replace(`/design-lab?${sp.toString()}`, { scroll: false });
    },
    [router]
  );

  // Handle browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = decodeBuilderV2Params(new URLSearchParams(window.location.search));
      setState(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const pricing = useMemo(() => calculateBuilderV2Pricing(state, currency), [state, currency]);
  const canonicalConfig = useMemo(() => toRingDesignConfig(state), [state]);
  const corePricing = useMemo(() => calculateDesignPricing(canonicalConfig), [canonicalConfig]);
  const currentHead = useMemo(() => findHeadBySlug(state.headSlug), [state.headSlug]);
  const currentMetal = useMemo(() => findMetalBySlug(state.metalSlug), [state.metalSlug]);
  const currentBand = useMemo(() => findBandBySlug(state.bandSlug), [state.bandSlug]);

  const dims = useMemo(
    () =>
      getGemDimensionsMm(
        canonicalConfig.diamond.shape,
        pricing.selectedDiamond?.carat ?? canonicalConfig.diamond.carat,
        pricing.selectedDiamond?.measurements,
        pricing.selectedDiamond?.lwRatio
      ),
    [canonicalConfig.diamond.shape, canonicalConfig.diamond.carat, pricing.selectedDiamond]
  );

  const shareUrl = useMemo(() => {
    const sp = encodeBuilderV2Params(state);
    if (typeof window === "undefined") return `/design-lab?${sp.toString()}`;
    return `${window.location.origin}/design-lab?${sp.toString()}`;
  }, [state]);

  const applyPatch = useCallback(
    (patch: Partial<BuilderV2State>, eventField?: string, eventVal?: string | number | boolean) => {
      setState((prev) => {
        const next = sanitizeBuilderV2State({ ...prev, ...patch });
        if (JSON.stringify(prev) === JSON.stringify(next)) return prev;

        const prevSetting = calculateBuilderV2Pricing(prev, "USD").settingPrice;
        const nextSetting = calculateBuilderV2Pricing(next, "USD").settingPrice;
        const deltaUsd = nextSetting - prevSetting;
        if (deltaUsd !== 0) {
          setPriceDeltaBanner({ deltaUsd, ts: Date.now() });
        }

        setUndoStack((hist) => [prev, ...hist].slice(0, 15));
        syncUrl(next);

        if (eventField) {
          trackBuilderEvent("builder_option_changed", {
            field: eventField,
            value: eventVal ?? "",
            settingUsd: nextSetting,
          });
        }
        return next;
      });
    },
    [syncUrl]
  );

  useEffect(() => {
    if (!priceDeltaBanner) return;
    const t = window.setTimeout(() => setPriceDeltaBanner(null), 2600);
    return () => window.clearTimeout(t);
  }, [priceDeltaBanner]);

  const goToStep = useCallback(
    (step: BuilderStep) => {
      setState((prev) => {
        if (prev.step === step) return prev;
        const next = sanitizeBuilderV2State({ ...prev, step });
        setUndoStack((hist) => [prev, ...hist].slice(0, 15));
        syncUrl(next);
        trackBuilderEvent("builder_step_reached", { step });
        return next;
      });
    },
    [syncUrl]
  );

  const handleSaveBuild = useCallback(async () => {
    try {
      const existing = JSON.parse(localStorage.getItem(SAVED_BUILDS_KEY) || "[]");
      existing.unshift({ id: Date.now(), state, savedAt: new Date().toISOString() });
      localStorage.setItem(SAVED_BUILDS_KEY, JSON.stringify(existing.slice(0, 15)));
    } catch {
      // ignore storage quota errors
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard errors
    }
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  }, [shareUrl, state]);

  // Listen to Focus Header actions (Step clicks, Save, Help)
  useEffect(() => {
    const onGotoStep = (ev: Event) => {
      const detail = (ev as CustomEvent<number>).detail;
      if (detail === 1 || detail === 2 || detail === 3) {
        goToStep(detail);
      }
    };
    const onHeaderAction = (ev: Event) => {
      const action = (ev as CustomEvent<"save" | "help">).detail;
      if (action === "save") {
        void handleSaveBuild();
      } else if (action === "help") {
        setHelpOpen(true);
      }
    };
    window.addEventListener("aurea-builder-v2-goto-step", onGotoStep);
    window.addEventListener("aurea-builder-v2-action", onHeaderAction);
    return () => {
      window.removeEventListener("aurea-builder-v2-goto-step", onGotoStep);
      window.removeEventListener("aurea-builder-v2-action", onHeaderAction);
    };
  }, [goToStep, handleSaveBuild]);

  const handleUndo = () => {
    setUndoStack((hist) => {
      if (hist.length === 0) return hist;
      const [latest, ...rest] = hist;
      setState(latest);
      syncUrl(latest);
      return rest;
    });
  };

  const handleReset = () => {
    setUndoStack((hist) => [state, ...hist].slice(0, 15));
    setState(DEFAULT_BUILDER_V2_STATE);
    setOpenAccordion("style");
    syncUrl(DEFAULT_BUILDER_V2_STATE);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleAddToBag = async () => {
    if (isFinalizing) return;
    if (!pricing.selectedDiamond) {
      goToStep(2);
      return;
    }
    setIsFinalizing(true);
    setFinalizeError(null);
    trackBuilderEvent("builder_cta_clicked", {
      cta: "add_to_bag",
      step: state.step,
      hasDiamond: true,
    });

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: canonicalConfig }),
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
      setFinalizeError(
        err instanceof Error ? err.message : "Failed to add ring to bag. Please retry."
      );
    } finally {
      setIsFinalizing(false);
    }
  };

  const filteredDiamonds = useMemo(() => {
    return DIAMONDS.filter((d) => {
      const shapeMatch =
        diamondShapeFilter === "all" ||
        d.shape.toLowerCase() === state.shape.toLowerCase();
      const originMatch =
        diamondOriginFilter === "All" ||
        (diamondOriginFilter === "Lab" ? d.type === "Lab-Grown" : d.type === "Natural");
      return shapeMatch && originMatch;
    }).slice(0, 18);
  }, [diamondShapeFilter, diamondOriginFilter, state.shape]);

  const screenReaderSummary = `Configured ring setting: ${currentHead.id} in ${currentMetal.label}, ${currentBand.label} ${state.bandWidthMm} millimeter band, ${state.sideType} ${state.sideColor} side diamonds, paired with ${
    pricing.selectedDiamond
      ? `${pricing.selectedDiamond.carat} carat ${pricing.selectedDiamond.shape} center diamond`
      : `${state.carat} carat ${state.shape} shape preview`
  }, US size ${state.ringSize}. ${
    pricing.hasDiamond
      ? `Complete ring total ${formatPrice(pricing.totalWithGstUsd, currency)}.`
      : `Setting from ${formatPrice(pricing.settingPrice, currency)}. Your diamond is chosen next.`
  }`;

  const productJsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Product",
      name: pricing.selectedDiamond
        ? `${currentHead.id} ${currentMetal.label} Ring with ${pricing.selectedDiamond.carat.toFixed(
            2
          )}ct ${pricing.selectedDiamond.shape} Diamond`
        : `${currentHead.id} Ring Setting in ${currentMetal.label}`,
      description: currentHead.description,
      brand: { "@type": "Brand", name: "AUREA" },
      sku: `AUREA-${currentHead.slug}-${currentMetal.slug}-${state.bandSlug}`,
      offers: {
        "@type": "Offer",
        priceCurrency: currency,
        price: String(pricing.hasDiamond ? pricing.totalWithGstUsd : pricing.settingPrice),
        availability: "https://schema.org/MadeToOrder",
      },
    }),
    [
      currentHead,
      currentMetal,
      currency,
      pricing.hasDiamond,
      pricing.selectedDiamond,
      pricing.settingPrice,
      pricing.totalWithGstUsd,
      state.bandSlug,
    ]
  );

  const shareSummaryText = `AUREA Custom Ring Design: ${currentHead.id} · ${currentMetal.label} · ${currentBand.label} (${state.bandWidthMm}mm) · ${state.sideType} ${state.sideColor} side diamonds`;

  return (
    <div className="overflow-x-clip pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Guided Step Bar + Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme-border pb-4 mb-5">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
            Guided Ring Studio · v2
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-normal text-theme-text">
            {state.step === 1
              ? "Choose Your Setting"
              : state.step === 2
              ? "Select Your Center Diamond"
              : "Review & Finalize Your Ring"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Step Bar */}
          <nav
            aria-label="Ring builder progression"
            className="flex items-center rounded-full border border-theme-border bg-theme-surface p-1 shadow-[0_2px_10px_-4px_rgba(7,26,21,0.06)]"
          >
            {[
              { id: 1 as BuilderStep, label: "1 Setting" },
              { id: 2 as BuilderStep, label: "2 Diamond" },
              { id: 3 as BuilderStep, label: "3 Review" },
            ].map((s) => {
              const active = state.step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={cn(
                    "min-h-[38px] px-3 sm:px-3.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer",
                    active
                      ? "bg-theme-emerald text-theme-emerald-fg"
                      : "text-theme-soft hover:text-theme-text"
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-theme-border bg-theme-surface text-xs font-medium text-theme-text disabled:opacity-40 hover:bg-theme-elevated transition-colors cursor-pointer disabled:cursor-default"
            title="Undo last change"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-theme-border bg-theme-surface text-xs font-medium text-theme-text hover:bg-theme-elevated transition-colors cursor-pointer"
            title="Reset to default setting"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-theme-border bg-theme-surface text-xs font-medium text-theme-accent-text hover:bg-theme-elevated transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Not sure?</span>
          </button>
        </div>
      </div>

      {savedToast && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-theme-emerald/30 bg-theme-surface px-4 py-2.5 text-xs font-medium text-theme-text flex items-center gap-2 shadow-sm"
        >
          <Check className="w-4 h-4 text-theme-accent-text" />
          Design saved locally &amp; shareable URL copied to clipboard.
        </div>
      )}

      {/* Main Split: Top/Left 3D Viewer + Bottom/Right Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* 3D Studio Viewport */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-3">
          <div className="relative rounded-2xl border border-theme-border bg-theme-surface shadow-[0_14px_40px_-14px_rgba(7,26,21,0.08)] overflow-hidden">
            {/* Compact top badge kept cleanly away from ring center */}
            <div className="px-4 py-2.5 border-b border-theme-border/80 bg-theme-bg/70 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-theme-border shrink-0"
                  style={{ backgroundColor: currentMetal.hex }}
                  aria-hidden="true"
                />
                <span className="font-medium text-theme-text truncate">
                  {currentHead.id} · {currentMetal.label}
                </span>
              </div>
              <span className="text-[11px] text-theme-soft shrink-0">
                {pricing.selectedDiamond
                  ? `${pricing.selectedDiamond.carat.toFixed(2)}ct ${pricing.selectedDiamond.shape}`
                  : `${state.carat.toFixed(1)}ct ${state.shape} preview`}
              </span>
            </div>

            <ErrorBoundary>
              <DynamicDesignLabCanvas
                ref={canvasRef}
                config={canonicalConfig}
                dims={dims}
                activeStep={state.step}
                screenReaderSummary={screenReaderSummary}
                featureFlagOverrides={viewerFeatureFlagOverrides}
                hideMaterialControls={true}
                showHotspots={false}
                stageClassName={
                  mobileSheetExpanded
                    ? "h-[30vh] min-h-[220px] lg:h-[490px]"
                    : "h-[45vh] min-h-[260px] max-h-[390px] lg:h-[490px] lg:max-h-none"
                }
              />
            </ErrorBoundary>
          </div>

          {/* Calm Trust Strip (strictly factual, no invented urgency) */}
          <div className="rounded-xl border border-theme-border bg-theme-surface px-4 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-theme-soft">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-theme-accent-text shrink-0" />
              BIS Hallmarked Gold &amp; PT950
            </span>
            <span>Ships by {pricing.shipByDate} ({pricing.leadTimeDays} days)</span>
            <span>30-day complimentary first resize</span>
          </div>
        </div>

        {/* Controls Panel / Mobile Expandable Sheet */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-theme-border bg-theme-surface shadow-[0_14px_40px_-14px_rgba(7,26,21,0.08)] overflow-hidden">
            {/* Mobile Sheet Expand Toggle */}
            <button
              type="button"
              onClick={() => setMobileSheetExpanded((v) => !v)}
              className="lg:hidden w-full min-h-[44px] px-4 py-2.5 border-b border-theme-border bg-theme-bg/80 flex items-center justify-between text-xs font-medium text-theme-text cursor-pointer"
            >
              <span>
                {mobileSheetExpanded ? "Show larger 3D preview" : "Expand customization panel"}
              </span>
              {mobileSheetExpanded ? (
                <ChevronDown className="w-4 h-4 text-theme-soft" />
              ) : (
                <ChevronUp className="w-4 h-4 text-theme-soft" />
              )}
            </button>

            <div className="p-4 sm:p-6 space-y-5">
              {/* STEP 1: PROGRESSIVE 3-PANEL ACCORDION */}
              {state.step === 1 && (
                <div className="space-y-3">
                  {/* ACCORDION 1: STYLE */}
                  <section className="rounded-xl border border-theme-border bg-theme-bg/60 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={openAccordion === "style"}
                      onClick={() =>
                        setOpenAccordion((prev) => (prev === "style" ? "metal" : "style"))
                      }
                      className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-theme-bg transition-colors"
                    >
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-theme-accent-text">
                          1 · Style &amp; Proportions
                        </p>
                        <p className="text-sm font-medium text-theme-text mt-0.5">
                          {currentHead.id} · {currentBand.label} ({state.bandWidthMm}mm) · {state.shape}
                        </p>
                      </div>
                      {openAccordion === "style" ? (
                        <ChevronUp className="w-4 h-4 text-theme-soft shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-theme-soft shrink-0" />
                      )}
                    </button>

                    {openAccordion === "style" && (
                      <div className="px-4 pb-4 pt-2 border-t border-theme-border/80 space-y-5 bg-theme-surface">
                        {/* Head Styles Grouped by Family */}
                        <div className="space-y-3">
                          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-theme-soft">
                            Head &amp; Prong Architecture
                          </h2>
                          {HEAD_FAMILIES.map((fam) => {
                            const items = HEAD_OPTIONS.filter((h) => h.family === fam.id);
                            return (
                              <div key={fam.id} className="space-y-2">
                                <div>
                                  <p className="text-xs font-semibold text-theme-text">{fam.label}</p>
                                  <p className="text-[11px] text-theme-soft">{fam.summary}</p>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {items.map((head) => {
                                    const compat = checkHeadShapeCompatibility(head.id, state.shape);
                                    const selected = state.headSlug === head.slug;
                                    const deltaUsd = computeOptionDeltaUsd(state, {
                                      headSlug: head.slug,
                                    });
                                    return (
                                      <div
                                        key={head.slug}
                                        className={cn(
                                          "rounded-xl border p-3 transition-all duration-150",
                                          selected
                                            ? "border-theme-emerald bg-theme-bg ring-1 ring-theme-emerald/30"
                                            : "border-theme-border bg-theme-surface",
                                          !compat.compatible && "opacity-50"
                                        )}
                                      >
                                        <button
                                          type="button"
                                          disabled={!compat.compatible}
                                          onClick={() =>
                                            applyPatch({ headSlug: head.slug }, "head", head.slug)
                                          }
                                          className="w-full text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
                                        >
                                          <div className="shrink-0 mt-0.5">
                                            <HeadThumbSvg style={head.id} />
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-1.5">
                                              <span className="text-xs font-semibold text-theme-text leading-tight">
                                                {head.id}
                                              </span>
                                              {deltaUsd !== 0 && !selected && compat.compatible && (
                                                <span className="text-[11px] font-medium text-theme-soft shrink-0">
                                                  {deltaUsd > 0 ? "+" : "-"}
                                                  {formatPrice(Math.abs(deltaUsd), currency)}
                                                </span>
                                              )}
                                            </div>
                                            <p className="text-[11px] text-theme-soft leading-snug mt-0.5">
                                              {compat.compatible
                                                ? head.description
                                                : compat.reason || "Best paired with Round or Oval cuts"}
                                            </p>
                                            {head.tag && compat.compatible && (
                                              <span className="inline-block mt-1.5 rounded-full bg-theme-bg border border-theme-border px-2 py-0.5 text-[10px] font-medium text-theme-accent-text">
                                                {head.tag}
                                              </span>
                                            )}
                                          </div>
                                        </button>

                                        {head.glossaryTerm && (
                                          <div className="mt-1.5 pt-1.5 border-t border-theme-border/60">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setOpenGlossarySlug((prev) =>
                                                  prev === head.slug ? null : head.slug
                                                )
                                              }
                                              className="inline-flex items-center gap-1 text-[11px] text-theme-accent-text hover:underline cursor-pointer"
                                            >
                                              <Info className="w-3 h-3" />
                                              <span>What is this?</span>
                                            </button>
                                            {openGlossarySlug === head.slug && (
                                              <p className="mt-1 text-[11px] text-theme-soft bg-theme-bg rounded-lg p-2">
                                                {head.glossaryTerm}
                                              </p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Preview Gem Shape + Band Profile */}
                        <div className="space-y-2.5 pt-3 border-t border-theme-border">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-theme-text">
                              Center Cut Preview
                            </span>
                            <span className="text-[11px] text-theme-soft">
                              Actual diamond chosen in Step 2
                            </span>
                          </div>
                          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                            {GEM_SHAPES.map((shape) => {
                              const active = state.shape === shape;
                              return (
                                <button
                                  key={shape}
                                  type="button"
                                  onClick={() => applyPatch({ shape }, "shape", shape)}
                                  className={cn(
                                    "shrink-0 min-h-[44px] px-2.5 py-2 rounded-xl border flex flex-col items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer",
                                    active
                                      ? "border-theme-emerald bg-theme-bg text-theme-text"
                                      : "border-theme-border bg-theme-surface text-theme-soft hover:text-theme-text"
                                  )}
                                >
                                  <ShapeThumbSvg shape={shape} />
                                  <span>{shape}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Band Profile & Width */}
                        <div className="space-y-2.5 pt-3 border-t border-theme-border">
                          <span className="block text-xs font-semibold text-theme-text">
                            Band Silhouette
                          </span>
                          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                            {BAND_OPTIONS.map((band) => {
                              const active = state.bandSlug === band.slug;
                              return (
                                <button
                                  key={band.slug}
                                  type="button"
                                  onClick={() =>
                                    applyPatch({ bandSlug: band.slug }, "band", band.slug)
                                  }
                                  className={cn(
                                    "shrink-0 min-h-[44px] px-3 py-2 rounded-xl border flex flex-col items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer",
                                    active
                                      ? "border-theme-emerald bg-theme-bg text-theme-text"
                                      : "border-theme-border bg-theme-surface text-theme-soft hover:text-theme-text"
                                  )}
                                >
                                  <BandThumbSvg style={band.id} />
                                  <span>{band.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div>
                              <label
                                htmlFor="v2-band-width"
                                className="block text-[11px] font-medium text-theme-soft mb-1"
                              >
                                Band Width (mm)
                              </label>
                              <div id="v2-band-width" className="grid grid-cols-4 gap-1.5">
                                {BAND_WIDTHS.map((w) => (
                                  <button
                                    key={w}
                                    type="button"
                                    onClick={() =>
                                      applyPatch({ bandWidthMm: w as BandWidthMm }, "bandWidth", w)
                                    }
                                    className={cn(
                                      "min-h-[44px] rounded-lg border text-xs font-medium cursor-pointer transition-colors",
                                      state.bandWidthMm === w
                                        ? "border-theme-emerald bg-theme-emerald text-theme-emerald-fg"
                                        : "border-theme-border bg-theme-surface text-theme-text hover:bg-theme-bg"
                                    )}
                                  >
                                    {w}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="v2-ring-size"
                                className="block text-[11px] font-medium text-theme-soft mb-1"
                              >
                                US Ring Size
                              </label>
                              <select
                                id="v2-ring-size"
                                value={state.ringSize}
                                onChange={(e) =>
                                  applyPatch(
                                    { ringSize: e.target.value as USRingSize },
                                    "ringSize",
                                    e.target.value
                                  )
                                }
                                className="w-full min-h-[44px] rounded-lg border border-theme-border bg-theme-surface px-3 text-xs font-medium text-theme-text"
                              >
                                {US_RING_SIZES.map((sz) => (
                                  <option key={sz} value={sz}>
                                    US {sz}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-theme-soft mb-1">
                              Preview Center Carat
                            </label>
                            <div className="flex gap-1.5 overflow-x-auto pb-1">
                              {CARAT_STEPS.map((ct) => (
                                <button
                                  key={ct}
                                  type="button"
                                  disabled={Boolean(pricing.selectedDiamond)}
                                  onClick={() => applyPatch({ carat: ct }, "caratPreview", ct)}
                                  className={cn(
                                    "shrink-0 min-h-[40px] px-2.5 rounded-lg border text-xs font-medium cursor-pointer disabled:opacity-50",
                                    state.carat === ct
                                      ? "border-theme-emerald bg-theme-bg text-theme-text"
                                      : "border-theme-border bg-theme-surface text-theme-soft"
                                  )}
                                >
                                  {ct.toFixed(1)}ct
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* ACCORDION 2: METAL (SINGLE MERGED VALID-ONLY MATRIX) */}
                  <section className="rounded-xl border border-theme-border bg-theme-bg/60 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={openAccordion === "metal"}
                      onClick={() =>
                        setOpenAccordion((prev) => (prev === "metal" ? "side" : "metal"))
                      }
                      className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-theme-bg transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full border border-theme-border shrink-0"
                          style={{ backgroundColor: currentMetal.hex }}
                          aria-hidden="true"
                        />
                        <div className="truncate">
                          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-theme-accent-text">
                            2 · Precious Metal
                          </p>
                          <p className="text-sm font-medium text-theme-text truncate mt-0.5">
                            {currentMetal.label} — {currentMetal.note}
                          </p>
                        </div>
                      </div>
                      {openAccordion === "metal" ? (
                        <ChevronUp className="w-4 h-4 text-theme-soft shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-theme-soft shrink-0" />
                      )}
                    </button>

                    {openAccordion === "metal" && (
                      <div className="px-4 pb-4 pt-3 border-t border-theme-border/80 bg-theme-surface space-y-2.5">
                        <p className="text-xs text-theme-soft">
                          Only hallmarked alloy and color combinations that exist in fine jewellery are shown.
                        </p>
                        <div
                          role="radiogroup"
                          aria-label="Precious metal alloy and finish"
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                        >
                          {UNIFIED_METAL_OPTIONS.map((metal) => {
                            const selected = state.metalSlug === metal.slug;
                            const deltaUsd = computeOptionDeltaUsd(state, {
                              metalSlug: metal.slug,
                            });
                            return (
                              <button
                                key={metal.slug}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() =>
                                  applyPatch({ metalSlug: metal.slug }, "metal", metal.slug)
                                }
                                className={cn(
                                  "min-h-[52px] rounded-xl border p-2.5 text-left flex items-center gap-2.5 transition-all duration-150 cursor-pointer",
                                  selected
                                    ? "border-theme-emerald bg-theme-bg ring-1 ring-theme-emerald/30"
                                    : "border-theme-border bg-theme-surface hover:border-theme-accent/60"
                                )}
                              >
                                <span
                                  className="w-7 h-7 rounded-full border border-theme-border shrink-0 shadow-inner"
                                  style={{ backgroundColor: metal.hex }}
                                  aria-hidden="true"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-semibold text-theme-text truncate">
                                      {metal.label}
                                    </span>
                                    <span className="text-[11px] font-medium text-theme-soft shrink-0">
                                      {selected
                                        ? "Selected"
                                        : deltaUsd === 0
                                        ? "Included"
                                        : `${deltaUsd > 0 ? "+" : "-"}${formatPrice(
                                            Math.abs(deltaUsd),
                                            currency
                                          )}`}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-theme-soft truncate">
                                    {metal.note}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </section>

                  {/* ACCORDION 3: SIDE DIAMONDS */}
                  <section className="rounded-xl border border-theme-border bg-theme-bg/60 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={openAccordion === "side"}
                      onClick={() =>
                        setOpenAccordion((prev) => (prev === "side" ? "style" : "side"))
                      }
                      className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-theme-bg transition-colors"
                    >
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-theme-accent-text">
                          3 · Side Diamonds
                        </p>
                        <p className="text-sm font-medium text-theme-text mt-0.5">
                          {state.sideType} Diamonds · {state.sideColor}
                        </p>
                      </div>
                      {openAccordion === "side" ? (
                        <ChevronUp className="w-4 h-4 text-theme-soft shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-theme-soft shrink-0" />
                      )}
                    </button>

                    {openAccordion === "side" && (
                      <div className="px-4 pb-4 pt-3 border-t border-theme-border/80 bg-theme-surface space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          {(["Lab", "Natural"] as SideDiamondType[]).map((origin) => {
                            const active = state.sideType === origin;
                            const deltaUsd = computeOptionDeltaUsd(state, { sideType: origin });
                            return (
                              <button
                                key={origin}
                                type="button"
                                onClick={() =>
                                  applyPatch({ sideType: origin }, "sideType", origin)
                                }
                                className={cn(
                                  "min-h-[56px] rounded-xl border p-3 text-left transition-colors cursor-pointer",
                                  active
                                    ? "border-theme-emerald bg-theme-bg ring-1 ring-theme-emerald/30"
                                    : "border-theme-border bg-theme-surface"
                                )}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-semibold text-theme-text">
                                    {origin} Side Stones
                                  </span>
                                  {!active && deltaUsd !== 0 && (
                                    <span className="text-[11px] text-theme-soft">
                                      {deltaUsd > 0 ? "+" : "-"}
                                      {formatPrice(Math.abs(deltaUsd), currency)}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-theme-soft mt-0.5">
                                  {origin === "Lab"
                                    ? "Identical optical brilliance, curated sustainable value"
                                    : "Earth-grown natural melee, matched for fire"}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <span className="block text-xs font-semibold text-theme-text mb-2">
                            Accent Stone Tone
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {SIDE_COLOR_SWATCHES.map((sw) => {
                              const active = state.sideColor === sw.id;
                              return (
                                <button
                                  key={sw.id}
                                  type="button"
                                  onClick={() =>
                                    applyPatch(
                                      { sideColor: sw.id as DiamondColor },
                                      "sideColor",
                                      sw.id
                                    )
                                  }
                                  className={cn(
                                    "min-h-[44px] rounded-xl border px-3 py-2 flex items-center gap-2.5 text-left cursor-pointer transition-colors",
                                    active
                                      ? "border-theme-emerald bg-theme-bg"
                                      : "border-theme-border bg-theme-surface"
                                  )}
                                >
                                  <span
                                    className="w-5 h-5 rounded-full border border-theme-border shrink-0"
                                    style={{ backgroundColor: sw.hex }}
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-theme-text truncate">
                                      {sw.plainLabel}
                                    </p>
                                    <p className="text-[11px] text-theme-soft">{sw.gradeLabel}</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* STEP 2: DIAMOND SELECTION */}
              {state.step === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-normal text-theme-text">
                        Pair a Certified Center Stone
                      </h2>
                      <p className="text-xs text-theme-soft">
                        Showing live graded diamonds ready to set into your {currentHead.id}.
                      </p>
                    </div>
                    {pricing.selectedDiamond && (
                      <button
                        type="button"
                        onClick={() => applyPatch({ diamondId: null }, "clearDiamond", true)}
                        className="min-h-[36px] px-2.5 rounded-lg border border-theme-border text-xs text-theme-soft hover:text-theme-text cursor-pointer"
                      >
                        Clear Stone
                      </button>
                    )}
                  </div>

                  {/* Quick Filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDiamondShapeFilter((f) => (f === "matching" ? "all" : "matching"))
                      }
                      className="min-h-[38px] px-3 rounded-full border border-theme-border bg-theme-bg text-xs font-medium text-theme-text cursor-pointer"
                    >
                      {diamondShapeFilter === "matching"
                        ? `Shape: ${state.shape} Only`
                        : "Shape: All Cuts"}
                    </button>
                    {(["All", "Lab", "Natural"] as const).map((orig) => (
                      <button
                        key={orig}
                        type="button"
                        onClick={() => setDiamondOriginFilter(orig)}
                        className={cn(
                          "min-h-[38px] px-3 rounded-full border text-xs font-medium cursor-pointer transition-colors",
                          diamondOriginFilter === orig
                            ? "border-theme-emerald bg-theme-emerald text-theme-emerald-fg"
                            : "border-theme-border bg-theme-surface text-theme-soft"
                        )}
                      >
                        {orig === "All" ? "All Origins" : orig}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
                    {filteredDiamonds.map((d) => {
                      const active = state.diamondId === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() =>
                            applyPatch(
                              {
                                diamondId: d.id,
                                shape: d.shape as GemShape,
                                carat: d.carat,
                              },
                              "selectDiamond",
                              d.id
                            )
                          }
                          className={cn(
                            "w-full min-h-[56px] rounded-xl border p-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer",
                            active
                              ? "border-theme-emerald bg-theme-bg ring-1 ring-theme-emerald/30"
                              : "border-theme-border bg-theme-surface hover:border-theme-accent/60"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-theme-text truncate">
                              {d.carat.toFixed(2)} ct {d.shape} · {d.color} · {d.clarity} · {d.cut}
                            </p>
                            <p className="text-[11px] text-theme-soft mt-0.5">
                              {d.type} · {d.cert} Certified ({d.certNo})
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-semibold text-theme-text">
                              {formatPrice(d.price, currency)}
                            </p>
                            {active && (
                              <span className="text-[10px] font-semibold text-theme-accent-text">
                                Selected
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW & FINALIZE */}
              {state.step === 3 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-serif text-xl font-normal text-theme-text">
                      Your Bespoke Ring Summary
                    </h2>
                    <p className="text-xs text-theme-soft mt-0.5">
                      Crafted to order in Surat with insured worldwide delivery.
                    </p>
                  </div>

                  <div className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-theme-soft">Setting Architecture</span>
                      <span className="font-medium text-theme-text">{currentHead.id}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-theme-soft">Precious Metal</span>
                      <span className="font-medium text-theme-text">{currentMetal.label}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-theme-soft">Band &amp; Ring Size</span>
                      <span className="font-medium text-theme-text">
                        {currentBand.label} ({state.bandWidthMm}mm) · US {state.ringSize}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-theme-soft">Side Stones</span>
                      <span className="font-medium text-theme-text">
                        {state.sideType} · {state.sideColor}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 pt-2 border-t border-theme-border">
                      <span className="text-theme-soft">Center Diamond</span>
                      {pricing.selectedDiamond ? (
                        <span className="font-medium text-theme-text text-right">
                          {pricing.selectedDiamond.carat.toFixed(2)}ct {pricing.selectedDiamond.shape}{" "}
                          {pricing.selectedDiamond.color} {pricing.selectedDiamond.clarity} (
                          {pricing.selectedDiamond.cert})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="font-medium text-theme-accent-text hover:underline cursor-pointer"
                        >
                          Select a diamond in Step 2
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Share & Concierge Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="min-h-[44px] rounded-lg border border-theme-border bg-theme-surface px-2.5 text-xs font-medium text-theme-text inline-flex items-center justify-center gap-1.5 hover:bg-theme-bg cursor-pointer"
                    >
                      {copiedToast ? (
                        <Check className="w-3.5 h-3.5 text-theme-accent-text" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedToast ? "Copied" : "Copy Link"}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${shareSummaryText} ${shareUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] rounded-lg border border-theme-border bg-theme-surface px-2.5 text-xs font-medium text-theme-text inline-flex items-center justify-center gap-1.5 hover:bg-theme-bg"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(
                        "AUREA Custom Ring Design"
                      )}&body=${encodeURIComponent(`${shareSummaryText}\n\n${shareUrl}`)}`}
                      className="min-h-[44px] rounded-lg border border-theme-border bg-theme-surface px-2.5 text-xs font-medium text-theme-text inline-flex items-center justify-center gap-1.5 hover:bg-theme-bg"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                    <Link
                      href="/contact?subject=Bespoke+Ring+Appointment"
                      className="min-h-[44px] rounded-lg border border-theme-border bg-theme-surface px-2.5 text-xs font-medium text-theme-text inline-flex items-center justify-center gap-1.5 hover:bg-theme-bg"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-theme-accent-text" />
                      <span>Book Consult</span>
                    </Link>
                  </div>

                  <BuilderCertificatePanel certificate={getCertificateForProduct(pricing.selectedDiamond ?? state)} />
                </div>
              )}

              {/* STICKY PRICING & PRIMARY CTA BAR */}
              <div className="pt-4 border-t border-theme-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {pricing.hasDiamond ? (
                      <>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-theme-soft">
                          Complete Ring Total
                        </p>
                        <p className="font-serif text-2xl font-normal text-theme-text">
                          {formatPrice(pricing.totalWithGstUsd, currency)}
                        </p>
                        <p className="text-[11px] text-theme-soft">
                          {currency === "INR" ? "Includes 3% GST · " : ""}
                          From {formatPrice(pricing.monthlyEmiUsd, currency)}/mo · Ships by{" "}
                          {pricing.shipByDate}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-theme-soft">
                          Setting from
                        </p>
                        <p className="font-serif text-2xl font-normal text-theme-text">
                          {formatPrice(pricing.settingPrice, currency)}
                        </p>
                        <p className="text-[11px] text-theme-soft">
                          Your diamond is chosen next · Ships by {pricing.shipByDate}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setBreakdownOpen(true);
                        trackBuilderEvent("builder_price_drawer_opened", {
                          step: state.step,
                          hasDiamond: pricing.hasDiamond,
                        });
                      }}
                      className="min-h-[38px] text-xs font-medium text-theme-accent-text hover:underline cursor-pointer"
                    >
                      View Breakdown
                    </button>

                    <div aria-live="polite" className="min-h-[18px]">
                      {priceDeltaBanner && (
                        <span className="inline-block rounded-full bg-theme-bg border border-theme-border px-2 py-0.5 text-[11px] font-medium text-theme-text">
                          {priceDeltaBanner.deltaUsd > 0 ? "+" : "-"}
                          {formatPrice(Math.abs(priceDeltaBanner.deltaUsd), currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {finalizeError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {finalizeError}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  {state.step > 1 && (
                    <button
                      type="button"
                      onClick={() => goToStep((state.step - 1) as BuilderStep)}
                      className="min-h-[48px] px-4 rounded-xl border border-theme-border bg-theme-surface text-sm font-medium text-theme-text hover:bg-theme-bg transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                  )}

                  {state.step === 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        trackBuilderEvent("builder_cta_clicked", {
                          cta: "next_diamond",
                          step: 1,
                        });
                        goToStep(2);
                      }}
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-theme-emerald text-theme-emerald-fg text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      Next: Choose Your Diamond
                    </button>
                  )}

                  {state.step === 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        trackBuilderEvent("builder_cta_clicked", {
                          cta: "next_review",
                          step: 2,
                          hasDiamond: pricing.hasDiamond,
                        });
                        goToStep(3);
                      }}
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-theme-emerald text-theme-emerald-fg text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      {pricing.selectedDiamond ? "Next: Review Ring" : "Continue to Review"}
                    </button>
                  )}

                  {state.step === 3 && (
                    <button
                      type="button"
                      disabled={isFinalizing}
                      onClick={handleAddToBag}
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-theme-emerald text-theme-emerald-fg text-sm font-medium hover:opacity-95 transition-opacity disabled:opacity-60 cursor-pointer"
                    >
                      {isFinalizing
                        ? "Confirming Ring Specs…"
                        : pricing.selectedDiamond
                        ? "Add Custom Ring to Bag"
                        : "Choose Center Diamond First"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown & Help Drawers */}
      <SelectionBreakdownDrawer
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        config={canonicalConfig}
        dims={dims}
        pricing={corePricing}
        selectedDiamond={pricing.selectedDiamond}
        currency={currency}
        gstRatePct={pricing.gstRatePct}
        monthlyEmiUsd={pricing.monthlyEmiUsd}
        onEditSection={(section) => {
          if (section === "diamond") {
            goToStep(2);
          } else {
            goToStep(1);
            setOpenAccordion(section);
          }
        }}
      />

      <BuilderV2HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
