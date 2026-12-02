"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { RangeSlider } from "@/components/ui/RangeSlider";
import {
  SHAPES,
  COLORS,
  CLARITIES,
  CUTS,
  CERTS,
  POLISH_OPTIONS,
  SYMMETRY_OPTIONS,
  FLUORESCENCE_OPTIONS,
} from "@/lib/data";
import { Info, SlidersHorizontal, ChevronDown, ChevronUp, RotateCcw, Sparkles } from "lucide-react";

function FacetedDiamondThumb({ shape }: { shape: string }) {
  const gradId = `dgrad-${shape}`;

  const renderCut = () => {
    switch (shape) {
      case "Round":
        return (
          <>
            <circle cx="24" cy="24" r="17" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <circle cx="24" cy="24" r="10.5" fill="rgba(255,255,255,0.55)" stroke="#c7ccd1" strokeWidth="0.7" />
            <polygon points="24,13.5 31.5,16.5 34.5,24 31.5,31.5 24,34.5 16.5,31.5 13.5,24 16.5,16.5" fill="rgba(241,243,245,0.6)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M24 7v6.5M24 34.5V41M7 24h6.5M34.5 24H41M12 12l4.5 4.5M31.5 31.5L36 36M36 12l-4.5 4.5M16.5 31.5L12 36" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Oval":
        return (
          <>
            <ellipse cx="24" cy="24" rx="12.5" ry="17.5" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <ellipse cx="24" cy="24" rx="7.5" ry="11" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M24 6.5V13M24 35v6.5M11.5 24h5M31.5 24h5M15 12l4 4M33 12l-4 4M15 36l4-4M33 36l-4-4" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Pear":
        return (
          <>
            <path d="M24 6C30 15.5 36 22.5 36 29C36 36 30.6 41 24 41C17.4 41 12 36 12 29C12 22.5 18 15.5 24 6Z" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <path d="M24 13C28 19.5 31.5 24 31.5 28.5C31.5 33 28 36 24 36C20 36 16.5 33 16.5 28.5C16.5 24 20 19.5 24 13Z" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M24 6v7M24 36v5M12.5 29h4M31.5 29h4" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Emerald":
        return (
          <>
            <polygon points="15,7 33,7 37,11 37,37 33,41 15,41 11,37 11,11" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <rect x="15.5" y="11.5" width="17" height="25" rx="1.5" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <rect x="18.5" y="15" width="11" height="18" rx="1" fill="rgba(235,238,242,0.7)" stroke="#c3c8ce" strokeWidth="0.6" />
            <path d="M15 7l1 4.5M33 7l-1 4.5M37 37l-4.5-1M11 37l4.5-1" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Radiant":
        return (
          <>
            <polygon points="15,7 33,7 37,11 37,37 33,41 15,41 11,37 11,11" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <polygon points="17,13 31,13 33,15 33,33 31,35 17,35 15,33 15,15" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M11 11l6 4M37 11l-6 4M11 37l6-4M37 37l-6-4M24 7v6M24 35v6" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Marquise":
        return (
          <>
            <path d="M24 5C33.5 14.5 33.5 33.5 24 43C14.5 33.5 14.5 14.5 24 5Z" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <path d="M24 12C29.5 18.5 29.5 29.5 24 36C18.5 29.5 18.5 18.5 24 12Z" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M24 5v7M24 36v7M17 24h2.5M28.5 24H31" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Cushion":
        return (
          <>
            <rect x="8.5" y="8.5" width="31" height="31" rx="8.5" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <rect x="14.5" y="14.5" width="19" height="19" rx="5" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M12 12l4 4M36 12l-4 4M12 36l4-4M36 36l-4-4M24 8.5v6M24 33.5v6M8.5 24h6M33.5 24h6" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Princess":
        return (
          <>
            <rect x="9" y="9" width="30" height="30" rx="1.5" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <rect x="15" y="15" width="18" height="18" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M9 9l6 6M39 9l-6 6M9 39l6-6M39 39l-6-6M24 9v6M24 33v6M9 24h6M33 24h6" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Asscher":
        return (
          <>
            <polygon points="15,8 33,8 40,15 40,33 33,40 15,40 8,33 8,15" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <rect x="15" y="15" width="18" height="18" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <rect x="19" y="19" width="10" height="10" fill="rgba(235,238,242,0.7)" stroke="#c3c8ce" strokeWidth="0.6" />
            <path d="M15 8l3 7M33 8l-3 7M8 33l7-3M40 33l-7-3" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      case "Heart":
        return (
          <>
            <path d="M24 40C13 32 8 24.5 8 17.5C8 11.5 12.5 8 17.5 8C20.5 8 22.8 9.8 24 12C25.2 9.8 27.5 8 30.5 8C35.5 8 40 11.5 40 17.5C40 24.5 35 32 24 40Z" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <path d="M24 33.5C16.5 27.5 13 22 13 17.5C13 14 15.5 12 18.5 12C20.8 12 22.5 13.5 24 15.5C25.5 13.5 27.2 12 29.5 12C32.5 12 35 14 35 17.5C35 22 31.5 27.5 24 33.5Z" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
          </>
        );
      case "Kite":
        return (
          <>
            <polygon points="24,6 38,18 24,42 10,18" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <polygon points="24,12 32,19 24,35 16,19" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
            <path d="M24 6v6M24 35v7M10 18h6M32 19h6" stroke="#c3c8ce" strokeWidth="0.6" />
          </>
        );
      default:
        return (
          <>
            <polygon points="24,7 38,15 38,33 24,41 10,33 10,15" fill={`url(#${gradId})`} stroke="#b9bec4" strokeWidth="0.9" />
            <polygon points="24,13 33,18.5 33,29.5 24,35 15,29.5 15,18.5" fill="rgba(255,255,255,0.55)" stroke="#aeb4bc" strokeWidth="0.6" />
          </>
        );
    }
  };

  return (
    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#eceff3" />
          <stop offset="100%" stopColor="#cfd5dc" />
        </linearGradient>
      </defs>
      {renderCut()}
    </svg>
  );
}

function Label({ text, hint }: { text: string; hint?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
      {text}
      <span title={hint || text} className="cursor-help">
        <Info className="w-3.5 h-3.5 text-muted/70 hover:text-gold transition-colors" />
      </span>
    </span>
  );
}

export function TopFilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateParams = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    router.push(`/diamonds?${sp.toString()}`, { scroll: false });
  };

  const getStr = (key: string) => searchParams.get(key) || "";
  const getArr = (key: string) => searchParams.get(key)?.split(",").filter(Boolean) || [];

  const getRangeIndices = (key: string, options: string[]): [number, number] => {
    const selected = getArr(key);
    if (selected.length === 0) return [0, options.length - 1];
    const indices = selected.map((s) => options.indexOf(s)).filter((i) => i >= 0);
    if (indices.length === 0) return [0, options.length - 1];
    return [Math.min(...indices), Math.max(...indices)];
  };

  const setRangeIndices = (key: string, options: string[], [low, high]: [number, number]) => {
    if (low === 0 && high === options.length - 1) {
      updateParams({ [key]: undefined });
    } else {
      updateParams({ [key]: options.slice(low, high + 1).join(",") });
    }
  };

  const toggleArr = (key: string, value: string) => {
    const arr = getArr(key);
    const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    updateParams({ [key]: next.length ? next.join(",") : undefined });
  };

  const caratMin = Number(getStr("caratMin") || 0.3);
  const caratMax = Number(getStr("caratMax") || 6.0);
  const priceMin = Number(getStr("priceMin") || 0);
  const priceMax = Number(getStr("priceMax") || 50000);

  const lwMin = Number(getStr("lwMin") || 0.8);
  const lwMax = Number(getStr("lwMax") || 2.5);
  const depthMin = Number(getStr("depthMin") || 50);
  const depthMax = Number(getStr("depthMax") || 80);
  const tableMin = Number(getStr("tableMin") || 50);
  const tableMax = Number(getStr("tableMax") || 80);

  const colorRange = getRangeIndices("color", COLORS);
  const clarityRange = getRangeIndices("clarity", CLARITIES);
  const cutRange = getRangeIndices("cut", CUTS);
  const polishRange = getRangeIndices("polish", POLISH_OPTIONS);
  const symmetryRange = getRangeIndices("symmetry", SYMMETRY_OPTIONS);
  const fluorRange = getRangeIndices("fluor", FLUORESCENCE_OPTIONS);

  const origin = getStr("type") || "all";
  const returnFilter = getStr("returnable");
  const crazyDeals = getStr("crazyDeals") === "true";

  const activeFilterCount = Array.from(searchParams.keys()).filter(
    (k) => !["diamond", "sort"].includes(k)
  ).length;

  return (
    <div className="bg-theme-surface/95 text-theme-text backdrop-blur-md border border-theme-border rounded-3xl p-6 md:p-8 mb-10 space-y-7 shadow-[0_12px_40px_rgba(26,26,26,0.04)]">
      {/* Row 1: Origin Toggle + Diamond Shape Selector */}
      <div className="space-y-4 pb-6 border-b border-line/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Label text="Diamond Shape" hint="Select one or more diamond cuts" />
            <div className="inline-flex rounded-full border border-line bg-bg p-1 text-xs">
              {[
                { val: "all", label: "All Stones" },
                { val: "Lab-Grown", label: "Lab-Grown" },
                { val: "Natural", label: "Natural Earth-Mined" },
              ].map((o) => (
                <button
                  key={o.val}
                  type="button"
                  onClick={() => updateParams({ type: o.val === "all" ? undefined : o.val })}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full font-medium transition-all",
                    origin === o.val
                      ? "bg-theme-emerald text-theme-emerald-fg shadow-sm"
                      : "text-theme-soft hover:text-theme-text"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {getArr("shape").length > 0 && (
            <button
              type="button"
              onClick={() => updateParams({ shape: undefined })}
              className="text-xs font-medium text-gold-dark hover:text-ink underline underline-offset-4 transition-colors"
            >
              View All Shapes
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
          {SHAPES.map((s) => {
            const active = getArr("shape").includes(s);
            return (
              <button
                key={s}
                type="button"
                title={s}
                onClick={() => toggleArr("shape", s)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[76px] py-2.5 px-2.5 rounded-xl border transition-all duration-200 whitespace-nowrap",
                  active
                    ? "border-gold bg-gold/[0.08] ring-1 ring-gold/60 shadow-sm text-theme-text -translate-y-0.5"
                    : "border-theme-border bg-theme-bg/60 hover:bg-theme-elevated hover:border-theme-accent text-theme-soft hover:text-theme-text"
                )}
                role="checkbox"
                aria-checked={active}
              >
                <FacetedDiamondThumb shape={s} />
                <span className={cn("text-[11px] mt-1.5", active ? "font-semibold text-ink" : "font-medium")}>
                  {s}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: 2-Column Core Filter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-7">
        {/* Left Column */}
        <div className="space-y-6">
          <div>
            <Label text="Color Grade" hint="D (Colorless) to K (Faint)" />
            <RangeSlider
              min={0}
              max={COLORS.length - 1}
              step={1}
              value={colorRange}
              labels={COLORS}
              onChange={(next) => setRangeIndices("color", COLORS, next)}
            />
          </div>

          <div>
            <Label text="Carat Weight" hint="Filter by diamond carat size" />
            <RangeSlider
              min={0.3}
              max={6.0}
              step={0.05}
              value={[caratMin, caratMax]}
              onChange={([low, high]) =>
                updateParams({
                  caratMin: low > 0.3 ? low.toFixed(2) : undefined,
                  caratMax: high < 6.0 ? high.toFixed(2) : undefined,
                })
              }
            />
            <div className="flex items-center justify-between gap-4 mt-2.5">
              <div className="relative w-32">
                <Input
                  type="number"
                  step="0.01"
                  value={caratMin}
                  onChange={(e) => updateParams({ caratMin: e.target.value || undefined })}
                  className="bg-bg/60 pr-8 text-center font-medium"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">ct</span>
              </div>
              <div className="h-px flex-1 bg-line/70" />
              <div className="relative w-32">
                <Input
                  type="number"
                  step="0.01"
                  value={caratMax}
                  onChange={(e) => updateParams({ caratMax: e.target.value || undefined })}
                  className="bg-bg/60 pr-8 text-center font-medium"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">ct</span>
              </div>
            </div>
          </div>

          <div>
            <Label text="Lab Certifications" hint="Independent grading laboratories" />
            <div className="grid grid-cols-5 gap-2 mt-3">
              {CERTS.map((cert) => {
                const active = getArr("cert").includes(cert);
                return (
                  <button
                    key={cert}
                    type="button"
                    onClick={() => toggleArr("cert", cert)}
                    className={cn(
                      "py-2.5 text-xs font-semibold tracking-wider rounded-xl border transition-all",
                      active
                        ? "border-theme-accent bg-theme-emerald text-theme-emerald-fg shadow-sm"
                        : "border-theme-border bg-theme-bg/50 text-theme-soft hover:border-theme-accent hover:bg-theme-elevated hover:text-theme-text"
                    )}
                  >
                    {cert}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div>
            <Label text="Clarity" hint="SI2 (Included) to FL (Flawless)" />
            <RangeSlider
              min={0}
              max={CLARITIES.length - 1}
              step={1}
              value={clarityRange}
              labels={CLARITIES}
              onChange={(next) => setRangeIndices("clarity", CLARITIES, next)}
            />
          </div>

          <div>
            <Label text="Price Range (USD)" hint="Base USD pricing with live global currency conversion" />
            <RangeSlider
              min={0}
              max={50000}
              step={100}
              value={[priceMin, priceMax]}
              onChange={([low, high]) =>
                updateParams({
                  priceMin: low > 0 ? String(low) : undefined,
                  priceMax: high < 50000 ? String(high) : undefined,
                })
              }
            />
            <div className="flex items-center justify-between gap-4 mt-2.5">
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
                <Input
                  type="number"
                  value={priceMin}
                  onChange={(e) => updateParams({ priceMin: e.target.value || undefined })}
                  className="bg-bg/60 pl-7 text-right font-medium"
                />
              </div>
              <div className="h-px flex-1 bg-line/70" />
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
                <Input
                  type="number"
                  value={priceMax}
                  onChange={(e) => updateParams({ priceMax: e.target.value || undefined })}
                  className="bg-bg/60 pl-7 text-right font-medium"
                />
              </div>
            </div>
          </div>

          <div>
            <Label text="Cut Grade" hint="Light performance & proportion grade" />
            <RangeSlider
              min={0}
              max={CUTS.length - 1}
              step={1}
              value={cutRange}
              labels={CUTS}
              onChange={(next) => setRangeIndices("cut", CUTS, next)}
            />
          </div>
        </div>
      </div>

      {/* Row 3: Quick Actions & Advanced Gemological Filters */}
      <div className="pt-5 border-t border-line/80">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateParams({ returnable: returnFilter === "true" ? undefined : "true" })}
              className={cn(
                "px-3.5 py-2 text-xs font-medium rounded-full border transition-all",
                returnFilter === "true"
                  ? "border-theme-accent bg-theme-emerald text-theme-emerald-fg shadow-sm"
                  : "border-theme-border bg-theme-bg/60 text-theme-soft hover:border-theme-accent hover:bg-theme-elevated"
              )}
            >
              Returnable (R)
            </button>
            <button
              type="button"
              onClick={() => updateParams({ returnable: returnFilter === "false" ? undefined : "false" })}
              className={cn(
                "px-3.5 py-2 text-xs font-medium rounded-full border transition-all",
                returnFilter === "false"
                  ? "border-theme-accent bg-theme-emerald text-theme-emerald-fg shadow-sm"
                  : "border-theme-border bg-theme-bg/60 text-theme-soft hover:border-theme-accent hover:bg-theme-elevated"
              )}
            >
              Final Sale (F)
            </button>
            <button
              type="button"
              onClick={() => updateParams({ crazyDeals: crazyDeals ? undefined : "true" })}
              className={cn(
                "px-3.5 py-2 text-xs font-medium rounded-full border transition-all inline-flex items-center gap-1.5",
                crazyDeals
                  ? "border-theme-accent bg-theme-accent text-theme-accent-fg shadow-sm"
                  : "border-theme-border bg-theme-bg/60 text-theme-soft hover:border-theme-accent hover:bg-theme-elevated"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Atelier Deals
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => router.push("/diamonds", { scroll: false })}
                className="px-3 py-2 text-xs font-medium text-theme-accent hover:text-theme-text inline-flex items-center gap-1.5 transition-colors"
              >
                Reset ({activeFilterCount}) <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-theme-border bg-theme-bg/70 hover:bg-theme-elevated hover:border-theme-accent text-xs font-semibold text-theme-text transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-gold-dark" />
            Advanced Filters
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6 mt-5 p-5 rounded-2xl bg-bg/60 border border-line/80 animate-fade-in">
            <div>
              <Label text="L/W Ratio" />
              <RangeSlider
                min={0.8}
                max={2.5}
                step={0.05}
                value={[lwMin, lwMax]}
                onChange={([low, high]) =>
                  updateParams({
                    lwMin: low > 0.8 ? low.toFixed(2) : undefined,
                    lwMax: high < 2.5 ? high.toFixed(2) : undefined,
                  })
                }
              />
              <div className="flex justify-between text-xs text-muted mt-1 font-medium">
                <span>{lwMin.toFixed(2)}</span>
                <span>{lwMax.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <Label text="Depth %" />
              <RangeSlider
                min={50}
                max={80}
                step={0.5}
                value={[depthMin, depthMax]}
                onChange={([low, high]) =>
                  updateParams({
                    depthMin: low > 50 ? String(low) : undefined,
                    depthMax: high < 80 ? String(high) : undefined,
                  })
                }
              />
              <div className="flex justify-between text-xs text-muted mt-1 font-medium">
                <span>{depthMin}%</span>
                <span>{depthMax}%</span>
              </div>
            </div>

            <div>
              <Label text="Table %" />
              <RangeSlider
                min={50}
                max={80}
                step={0.5}
                value={[tableMin, tableMax]}
                onChange={([low, high]) =>
                  updateParams({
                    tableMin: low > 50 ? String(low) : undefined,
                    tableMax: high < 80 ? String(high) : undefined,
                  })
                }
              />
              <div className="flex justify-between text-xs text-muted mt-1 font-medium">
                <span>{tableMin}%</span>
                <span>{tableMax}%</span>
              </div>
            </div>

            <div>
              <Label text="Polish" />
              <RangeSlider
                min={0}
                max={POLISH_OPTIONS.length - 1}
                step={1}
                value={polishRange}
                labels={POLISH_OPTIONS}
                onChange={(next) => setRangeIndices("polish", POLISH_OPTIONS, next)}
              />
            </div>

            <div>
              <Label text="Symmetry" />
              <RangeSlider
                min={0}
                max={SYMMETRY_OPTIONS.length - 1}
                step={1}
                value={symmetryRange}
                labels={SYMMETRY_OPTIONS}
                onChange={(next) => setRangeIndices("symmetry", SYMMETRY_OPTIONS, next)}
              />
            </div>

            <div>
              <Label text="Fluorescence" />
              <RangeSlider
                min={0}
                max={FLUORESCENCE_OPTIONS.length - 1}
                step={1}
                value={fluorRange}
                labels={FLUORESCENCE_OPTIONS}
                onChange={(next) => setRangeIndices("fluor", FLUORESCENCE_OPTIONS, next)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
