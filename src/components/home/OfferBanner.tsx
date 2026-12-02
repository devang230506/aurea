"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Copy, Sparkles } from "lucide-react";
import { SEASONAL_OFFER_BANNER } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { FacetCornerOrnaments } from "@/components/ui/SignatureElements";

export function OfferBanner() {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(SEASONAL_OFFER_BANNER.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="seasonal-offer"
      aria-labelledby="offer-banner-heading"
      className="py-10 sm:py-12 bg-theme-bg facet-pattern-light border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="scale-fade">
          <div className="relative rounded-card bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg border border-theme-accent/45 px-6 py-9 sm:px-12 sm:py-11 flex flex-col lg:flex-row lg:items-center justify-between gap-7 shadow-emerald-lg overflow-hidden">
            <FacetCornerOrnaments />
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {SEASONAL_OFFER_BANNER.eyebrow}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label={`Copy promo code ${SEASONAL_OFFER_BANNER.code}`}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-theme-accent/50 bg-theme-emerald-soft px-4 min-h-[44px] py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-champagne-soft hover:bg-theme-accent hover:text-theme-accent-fg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" aria-hidden="true" />
                      Code Copied: {SEASONAL_OFFER_BANNER.code}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      Apply Code: {SEASONAL_OFFER_BANNER.code}
                    </>
                  )}
                </button>
              </div>
              <h2
                id="offer-banner-heading"
                className="font-serif text-fluid-h3 font-normal text-theme-emerald-fg text-balance"
              >
                {SEASONAL_OFFER_BANNER.headline}
              </h2>
              <p className="text-sm text-theme-emerald-fg/85 text-pretty">
                {SEASONAL_OFFER_BANNER.description}
              </p>
            </div>

            <Link
              href={SEASONAL_OFFER_BANNER.ctaHref}
              className="btn-luxury-sheen inline-flex items-center justify-center gap-2 rounded-pill bg-theme-accent text-theme-accent-fg px-7 min-h-[48px] text-fluid-btn font-semibold uppercase tracking-[0.1em] shadow-emerald hover:bg-theme-champagne-soft transition-colors shrink-0"
            >
              {SEASONAL_OFFER_BANNER.ctaLabel}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
