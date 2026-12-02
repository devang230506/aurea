"use client";
import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Diamond } from "@/lib/data";
import { DiamondGrid } from "@/components/diamonds/DiamondGrid";
import { TopFilterBar } from "@/components/diamonds/TopFilterBar";
import { DiamondModal } from "@/components/diamonds/DiamondModal";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Select } from "@/components/ui/Select";
import { cn, type CurrencyCode } from "@/lib/utils";
import { LayoutGrid, List, Globe, ShieldCheck, Award, Sparkles } from "lucide-react";

interface DiamondsClientProps {
  initialDiamonds: Diamond[];
  searchParams: { [key: string]: string | string[] | undefined };
}

const CARAT_PRESETS = [
  { id: "lt1", label: "< 1ct", min: "0.30", max: "0.99" },
  { id: "1to2", label: "1ct–2ct", min: "1.00", max: "1.99" },
  { id: "2to3", label: "2ct–3ct", min: "2.00", max: "2.99" },
  { id: "3to4", label: "3ct–4ct", min: "3.00", max: "4.99" },
  { id: "5plus", label: "5ct+", min: "5.00", max: "6.00" },
];

const QUALITY_PRESETS = [
  { id: "exceptional", title: "Exceptional", sub: "D-E • FL-VVS1", color: "E,D", clarity: "VVS1,IF,FL" },
  { id: "balanced", title: "Balanced", sub: "F-G • VVS2-VS1", color: "G,F", clarity: "VS1,VVS2" },
  { id: "budget", title: "Signature Value", sub: "H-I • VS2-SI1", color: "I,H", clarity: "SI1,VS2" },
];

export function DiamondsClient({ initialDiamonds }: DiamondsClientProps) {
  const router = useRouter();
  const urlSearchParams = useSearchParams();
  const [modalDiamondId, setModalDiamondId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("aurea_currency") as CurrencyCode | null;
      if (saved) setCurrency(saved);
    } catch {
      // ignore storage errors
    }
    const onCurr = (e: Event) => {
      const custom = e as CustomEvent<CurrencyCode>;
      if (custom.detail) setCurrency(custom.detail);
    };
    window.addEventListener("aurea-currency-change", onCurr);
    return () => window.removeEventListener("aurea-currency-change", onCurr);
  }, []);

  const selectedDiamondId = urlSearchParams.get("diamond");

  const updateParams = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(urlSearchParams.toString());
    Object.entries(params).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    router.push(`/diamonds?${sp.toString()}`, { scroll: false });
  };

  const filteredDiamonds = useMemo(() => {
    let result = [...initialDiamonds];
    const type = urlSearchParams.get("type");
    const shape = urlSearchParams.get("shape");
    const category = (urlSearchParams.get("category") || "").toLowerCase();
    const occasion = (urlSearchParams.get("occasion") || "").toLowerCase();
    const priceMin = urlSearchParams.get("priceMin");
    const priceMax = urlSearchParams.get("priceMax") || urlSearchParams.get("maxPrice");
    const caratMin = urlSearchParams.get("caratMin");
    const caratMax = urlSearchParams.get("caratMax");
    const cut = urlSearchParams.get("cut");
    const color = urlSearchParams.get("color");
    const clarity = urlSearchParams.get("clarity");
    const cert = urlSearchParams.get("cert");
    const polish = urlSearchParams.get("polish");
    const symmetry = urlSearchParams.get("symmetry");
    const fluor = urlSearchParams.get("fluor");
    const lwMin = urlSearchParams.get("lwMin");
    const lwMax = urlSearchParams.get("lwMax");
    const depthMin = urlSearchParams.get("depthMin");
    const depthMax = urlSearchParams.get("depthMax");
    const tableMin = urlSearchParams.get("tableMin");
    const tableMax = urlSearchParams.get("tableMax");
    const returnable = urlSearchParams.get("returnable");
    const crazyDeals = urlSearchParams.get("crazyDeals");
    const sort = urlSearchParams.get("sort");

    if (type && type !== "all") result = result.filter((d) => d.type === type);
    if (shape) result = result.filter((d) => shape.split(",").includes(d.shape));
    if (category === "earrings") result = result.filter((d) => ["Round", "Princess", "Pear"].includes(d.shape));
    if (category === "necklaces") result = result.filter((d) => ["Pear", "Heart", "Oval", "Round"].includes(d.shape));
    if (category === "bracelets") result = result.filter((d) => ["Round", "Emerald", "Cushion"].includes(d.shape));
    if (category === "gemstone") result = result.filter((d) => ["Emerald", "Asscher", "Radiant"].includes(d.shape));
    if (category === "rings" || category === "engagement" || category === "wedding") {
      result = result.filter((d) => d.carat >= 0.7);
    }
    if (occasion === "engagement") result = result.filter((d) => d.carat >= 1.0);
    if (occasion === "anniversary") result = result.filter((d) => d.cut === "Ideal" || ["VVS1", "VVS2", "IF", "FL"].includes(d.clarity));
    if (occasion === "birth") result = result.filter((d) => ["Pear", "Heart", "Oval", "Radiant", "Emerald"].includes(d.shape));
    if (occasion === "wedding") result = result.filter((d) => ["Round", "Emerald", "Asscher", "Princess"].includes(d.shape));
    if (priceMin) result = result.filter((d) => d.price >= Number(priceMin));
    if (priceMax) result = result.filter((d) => d.price <= Number(priceMax));
    if (caratMin) result = result.filter((d) => d.carat >= Number(caratMin));
    if (caratMax) result = result.filter((d) => d.carat <= Number(caratMax));
    if (cut) result = result.filter((d) => cut.split(",").includes(d.cut));
    if (color) result = result.filter((d) => color.split(",").includes(d.color));
    if (clarity) result = result.filter((d) => clarity.split(",").includes(d.clarity));
    if (cert) result = result.filter((d) => cert.split(",").includes(d.cert));
    if (polish) result = result.filter((d) => polish.split(",").includes(d.polish));
    if (symmetry) result = result.filter((d) => symmetry.split(",").includes(d.symmetry));
    if (fluor) result = result.filter((d) => fluor.split(",").includes(d.fluorescence));
    if (lwMin) result = result.filter((d) => d.lwRatio >= Number(lwMin));
    if (lwMax) result = result.filter((d) => d.lwRatio <= Number(lwMax));
    if (depthMin) result = result.filter((d) => d.depth >= Number(depthMin));
    if (depthMax) result = result.filter((d) => d.depth <= Number(depthMax));
    if (tableMin) result = result.filter((d) => d.table >= Number(tableMin));
    if (tableMax) result = result.filter((d) => d.table <= Number(tableMax));
    if (returnable === "true") result = result.filter((d) => d.returnable);
    if (returnable === "false") result = result.filter((d) => !d.returnable);
    if (crazyDeals === "true") result = result.filter((d) => d.crazyDeal);

    switch (sort) {
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "carat-desc":
        result.sort((a, b) => b.carat - a.carat);
        break;
      case "value":
        result.sort((a, b) => (b.compareAt - b.price) / b.price - (a.compareAt - a.price) / a.price);
        break;
      case "popular":
        result.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
        break;
      default:
        result.sort((a, b) => a.price - b.price);
    }
    return result;
  }, [initialDiamonds, urlSearchParams]);

  const modalDiamond = useMemo(
    () => initialDiamonds.find((d) => d.id === modalDiamondId) || null,
    [initialDiamonds, modalDiamondId]
  );

  const handleSelect = (id: string) => {
    const sp = new URLSearchParams(urlSearchParams.toString());
    sp.set("diamond", id);
    router.push(`/diamonds?${sp.toString()}`, { scroll: false });
  };

  const handleToggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleViewDetails = (id: string) => setModalDiamondId(id);
  const closeModal = () => setModalDiamondId(null);

  const continueDiamondOnly = () => {
    const targetId = modalDiamondId || selectedDiamondId;
    closeModal();
    router.push(targetId ? `/checkout?diamond=${targetId}` : "/checkout");
  };

  const customizeRing = () => {
    const targetId = modalDiamondId || selectedDiamondId;
    closeModal();
    router.push(targetId ? `/design-lab?diamond=${targetId}&step=2` : "/design-lab");
  };

  const activeCaratPreset = CARAT_PRESETS.find(
    (p) => urlSearchParams.get("caratMin") === p.min && urlSearchParams.get("caratMax") === p.max
  )?.id;

  const activeQualityPreset = QUALITY_PRESETS.find(
    (q) => urlSearchParams.get("color") === q.color && urlSearchParams.get("clarity") === q.clarity
  )?.id;

  return (
    <section className="max-w-7xl mx-auto px-6 pb-28">
      <Breadcrumbs items={[{ label: "Certified Loose Diamonds" }]} />
      {/* Editorial Global Luxury Hero */}
      <div className="relative overflow-hidden rounded-card bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg border border-theme-accent/35 px-6 py-10 md:py-14 mb-8 text-center shadow-emerald">
        <p className="text-[11px] uppercase tracking-[0.28em] text-theme-champagne-soft font-semibold mb-3">
          Global Diamond Vault • Ethically Curated
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-medium tracking-tight text-theme-emerald-fg">
          Certified Loose Diamonds
        </h1>
        <p className="mt-3 text-theme-emerald-fg/80 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          Explore investment-grade natural and laboratory-grown diamonds graded by GIA, IGI, and GCAL — insured for
          worldwide delivery.
        </p>

        <div className="mt-7 pt-6 border-t border-theme-accent/25 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-xs text-theme-emerald-fg/85">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-theme-accent" />
            Insured Shipping to 140+ Countries
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-theme-accent" />
            GIA • IGI • GCAL • HRD Certified
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-theme-accent" />
            Conflict-Free Provenance
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
            30-Day Complimentary Returns
          </span>
        </div>
      </div>

      {/* Full-Width Atelier Filter Console */}
      <TopFilterBar />

      {/* Results Header, Global Currency & View Controls */}
      <div className="space-y-4 mb-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-serif text-xl md:text-2xl font-medium text-ink">
              Curated Selection
            </h2>
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              ({filteredDiamonds.length} {filteredDiamonds.length === 1 ? "Stone" : "Stones"})
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Global Currency Selector */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 py-1.5 text-xs">
              <Globe className="w-3.5 h-3.5 text-gold-dark" />
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent font-semibold text-ink focus:outline-none cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AED">AED</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>

            {/* Gallery Grid / Descriptive List Switcher */}
            <div className="inline-flex items-center rounded-xl border border-line bg-card p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                  viewMode === "grid" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-soft hover:text-theme-text"
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Gallery
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                  viewMode === "list" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-soft hover:text-theme-text"
                )}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
            </div>

            <Select
              id="sort"
              value={urlSearchParams.get("sort") || "price-asc"}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="w-48 rounded-xl"
            >
              <option value="price-asc">Sort: Price Low to High</option>
              <option value="price-desc">Sort: Price High to Low</option>
              <option value="carat-desc">Sort: Carat High to Low</option>
              <option value="value">Sort: Best Value</option>
              <option value="popular">Sort: Most Popular</option>
            </Select>
          </div>
        </div>

        {/* Carat & Quality Tier Presets */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {CARAT_PRESETS.map((p) => {
              const active = activeCaratPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    updateParams({
                      caratMin: active ? undefined : p.min,
                      caratMax: active ? undefined : p.max,
                    })
                  }
                  className={cn(
                    "min-h-[44px] px-4 py-2 text-xs font-medium rounded-full border transition-all",
                    active
                      ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent shadow-sm"
                      : "bg-theme-surface text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUALITY_PRESETS.map((q) => {
              const active = activeQualityPreset === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() =>
                    updateParams({
                      color: active ? undefined : q.color,
                      clarity: active ? undefined : q.clarity,
                    })
                  }
                  className={cn(
                    "min-h-[44px] px-4 py-2 text-xs rounded-full border transition-all",
                    active
                      ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent shadow-sm"
                      : "bg-theme-surface text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                  )}
                >
                  <span className="font-semibold">{q.title}</span>{" "}
                  <span className={active ? "text-gold-light" : "text-muted"}>• {q.sub}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gallery Grid or Descriptive List View */}
      <DiamondGrid
        diamonds={filteredDiamonds}
        viewMode={viewMode}
        currency={currency}
        selectedId={selectedDiamondId}
        expandedId={expandedId}
        onSelect={handleSelect}
        onToggleExpand={handleToggleExpand}
        onViewDetails={handleViewDetails}
      />

      {/* Global Diamond Assurance Strip */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-line pt-12">
        <div className="bg-card border border-line/80 rounded-2xl p-6 space-y-2">
          <Globe className="w-5 h-5 text-gold-dark" />
          <h3 className="font-serif text-lg font-medium text-ink">Global Insured Transit</h3>
          <p className="text-xs text-ink-soft leading-relaxed">
            Every loose stone ships via armored courier or FedEx Priority with 100% transit insurance to over 140
            countries.
          </p>
        </div>
        <div className="bg-card border border-line/80 rounded-2xl p-6 space-y-2">
          <Award className="w-5 h-5 text-gold-dark" />
          <h3 className="font-serif text-lg font-medium text-ink">Verified Lab Dossiers</h3>
          <p className="text-xs text-ink-soft leading-relaxed">
            Each diamond includes its original GIA, IGI, GCAL, GSI, or HRD grading dossier and laser-inscribed girdle
            verification.
          </p>
        </div>
        <div className="bg-card border border-line/80 rounded-2xl p-6 space-y-2">
          <Sparkles className="w-5 h-5 text-gold-dark" />
          <h3 className="font-serif text-lg font-medium text-ink">Bespoke Atelier Pairing</h3>
          <p className="text-xs text-ink-soft leading-relaxed">
            Select any diamond to pair it with a custom platinum or 18K gold setting in our interactive Design Lab.
          </p>
        </div>
      </div>

      <DiamondModal
        diamond={modalDiamond}
        onClose={closeModal}
        onDiamondOnly={continueDiamondOnly}
        onCustomize={customizeRing}
      />
    </section>
  );
}
