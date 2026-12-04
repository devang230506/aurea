"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Award, ChevronDown, ChevronLeft, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductViewer3D } from "@/components/product-viewer-3d/ProductViewer3D";
import { AuthenticityStrip } from "@/components/authenticity/AuthenticityStrip";
import { CertificateCard } from "@/components/authenticity/CertificateCard";
import { getCertificateForProduct } from "@/content/authenticity";
import { resolveProductManifestEntry } from "@/lib/viewer-3d/manifest";
import { DIAMONDS, RING_MODELS } from "@/lib/data";
import { cn, formatPrice, type CurrencyCode } from "@/lib/utils";

interface Product360DemoClientProps {
  slug: string;
  title: string;
  subtitle: string;
}

export function Product360DemoClient({ slug, title, subtitle }: Product360DemoClientProps) {
  const entry = useMemo(
    () => resolveProductManifestEntry(slug, title, RING_MODELS[0].image),
    [slug, title]
  );
  const certificate = useMemo(() => getCertificateForProduct(entry), [entry]);

  const featuredDiamond = DIAMONDS[0];
  const settingPrice = 750;
  const totalPrice = settingPrice + featuredDiamond.price;

  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [certExpanded, setCertExpanded] = useState(false);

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-28 sm:pb-12 space-y-8">
      <Breadcrumbs items={[{ label: "Diamonds", href: "/diamonds" }, { label: entry.name }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border pb-5">
        <div>
          <Link href="/diamonds" className="min-h-[36px] inline-flex items-center text-xs font-medium text-theme-accent-text hover:underline mb-1">
            <ChevronLeft className="w-3.5 h-3.5 mr-1" aria-hidden="true" /> Back to Loose Diamonds
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-theme-text">{title}</h1>
          <p className="text-sm text-theme-soft mt-1 max-w-measure">{subtitle}</p>
        </div>
        <Link href="/design-lab" className="shrink-0">
          <Button className="rounded-pill">Customize in Design Lab</Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <ProductViewer3D
            productName={entry.name || title}
            productSlug={slug}
            altText={entry.altText}
            poster={entry.poster}
            fallbackFrames={entry.frames}
            modelUrl={entry.modelUrl}
            hotspots={entry.hotspots}
            activation="view"
          />
        </div>

        <aside className="lg:col-span-5 space-y-5">
          {/* Transparent Price & Delivery Panel */}
          <div className="rounded-card border border-theme-border bg-theme-surface p-6 shadow-emerald space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent-text">
                  Complete Commission Estimate
                </span>
                <p className="font-serif text-3xl text-theme-text tabular-nums mt-1">
                  {formatPrice(totalPrice, currency)}
                </p>
              </div>
              <span className="rounded-pill bg-theme-elevated border border-theme-border px-3 py-1 text-[11px] font-medium text-theme-soft tabular-nums">
                Est. 0% EMI from {formatPrice(Math.round(totalPrice / 12), currency)}/mo
              </span>
            </div>

            <dl className="space-y-2 border-y border-theme-border py-3 text-sm tabular-nums">
              <div className="flex justify-between gap-2">
                <dt className="text-theme-soft">18K Recycled Setting</dt>
                <dd className="font-medium text-theme-text">{formatPrice(settingPrice, currency)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-theme-soft">
                  {featuredDiamond.carat.toFixed(2)} ct {featuredDiamond.color}-{featuredDiamond.clarity} {featuredDiamond.shape}
                </dt>
                <dd className="font-medium text-theme-text">{formatPrice(featuredDiamond.price, currency)}</dd>
              </div>
              <div className="flex justify-between gap-2 text-xs text-theme-muted">
                <dt>Insured Delivery Window</dt>
                <dd>Ships in 7–10 business days</dd>
              </div>
            </dl>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link href="/design-lab" className="flex-1">
                <Button className="w-full rounded-pill">Customize Setting &amp; Size</Button>
              </Link>
              <Link href="/diamonds" className="flex-1">
                <Button variant="secondary" className="w-full rounded-pill">
                  Change Stone
                </Button>
              </Link>
            </div>
            <AuthenticityStrip certificate={certificate} />
          </div>

          {/* Expandable Certificate Verification Panel */}
          <div className="rounded-card border border-theme-border bg-theme-surface overflow-hidden shadow-emerald">
            <button
              type="button"
              onClick={() => setCertExpanded((v) => !v)}
              aria-expanded={certExpanded}
              className="w-full min-h-[52px] px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-theme-bg/60 transition-colors"
            >
              <div>
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-accent-text block">
                  Independent Grading Dossier
                </span>
                <span className="font-serif text-lg text-theme-text break-all">
                  {featuredDiamond.cert} Report #{featuredDiamond.certNo}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  "w-5 h-5 text-theme-accent-text shrink-0 transition-transform duration-200",
                  certExpanded && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {certExpanded && (
              <dl className="px-5 pb-5 pt-2 border-t border-theme-border grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <dt className="text-theme-muted">Report Number</dt>
                <dd className="font-medium text-theme-text text-right break-all">{featuredDiamond.certNo}</dd>
                <dt className="text-theme-muted">Measurements</dt>
                <dd className="font-medium text-theme-text text-right">{featuredDiamond.measurements} mm</dd>
                <dt className="text-theme-muted">Table / Depth</dt>
                <dd className="font-medium text-theme-text text-right">
                  {featuredDiamond.table}% / {featuredDiamond.depth}%
                </dd>
                <dt className="text-theme-muted">Polish / Symmetry</dt>
                <dd className="font-medium text-theme-text text-right">
                  {featuredDiamond.polish} / {featuredDiamond.symmetry}
                </dd>
                <dt className="text-theme-muted">Fluorescence</dt>
                <dd className="font-medium text-theme-text text-right">{featuredDiamond.fluorescence}</dd>
              </dl>
            )}
          </div>

          {/* Compact Trust Badges */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { icon: Award, label: "GIA / IGI / GCAL Certified" },
              { icon: ShieldCheck, label: "Lifetime Care Warranty" },
              { icon: Truck, label: "Insured Armored Transit" },
              { icon: RotateCcw, label: "30-Day Complimentary Returns" },
            ].map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.label}
                  className="flex items-center gap-2 rounded-xl border border-theme-border bg-theme-surface px-3 py-2.5 text-theme-soft"
                >
                  <Icon className="w-4 h-4 text-theme-accent-text shrink-0" aria-hidden="true" />
                  <span>{badge.label}</span>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      <CertificateCard certificate={certificate} />

      {/* Sticky Mobile Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-theme-border bg-theme-overlay backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.1em] text-theme-muted block">Total Est.</span>
          <span className="font-serif text-lg font-medium text-theme-text tabular-nums">
            {formatPrice(totalPrice, currency)}
          </span>
        </div>
        <Link href="/design-lab" className="shrink-0">
          <Button className="rounded-pill px-5">Customize in Design Lab</Button>
        </Link>
      </div>
    </div>
  );
}
