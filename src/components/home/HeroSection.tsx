"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Gem, Shield, Sparkles, Truck } from "lucide-react";
import { HERO_CAMPAIGN } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const HeroDiamond3D = dynamic(
  () => import("./HeroDiamond3D").then((mod) => mod.HeroDiamond3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[460px] mx-auto">
        <div className="relative aspect-[4/4.4] w-full arch-frame border border-theme-accent/45 bg-theme-emerald-soft overflow-hidden shadow-emerald-lg">
          <Image
            src={HERO_CAMPAIGN.posterImage}
            alt="Certified Brilliant Diamond Ring"
            fill
            priority
            sizes="(max-width: 1024px) 92vw, 460px"
            className="object-cover"
          />
        </div>
      </div>
    ),
  }
);

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning from the Atelier";
  if (hr < 17) return "Good afternoon from the Atelier";
  return "Private Evening Viewing";
}

export function HeroSection() {
  const [greeting, setGreeting] = useState(HERO_CAMPAIGN.eyebrow);

  useEffect(() => {
    setGreeting(`${HERO_CAMPAIGN.eyebrow} · ${getTimeGreeting()}`);
  }, []);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16 lg:pt-40 lg:pb-24 border-b border-theme-accent/25"
    >
      {/* Subtle Light-Play Caustic Drift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-theme-champagne-soft/15 to-transparent blur-2xl animate-caustic-drift"
      />

      <div className="relative z-10 max-w-container mx-auto w-full px-4 sm:px-6">
        <div className="grid lg:grid-cols-[1.12fr_0.88fr] gap-10 lg:gap-14 items-center">
          <div>
            <Reveal variant="clip-wipe" immediate delay={30}>
              <span className="inline-flex items-center gap-2 rounded-pill border border-theme-accent/45 bg-theme-emerald-soft/90 px-4 py-1.5 text-fluid-label font-medium uppercase tracking-[0.14em] text-theme-champagne-soft shadow-emerald">
                <Sparkles className="w-3.5 h-3.5 text-theme-accent" strokeWidth={1.5} aria-hidden="true" />
                {greeting}
              </span>
            </Reveal>

            <h1
              id="hero-heading"
              className="font-serif text-fluid-h1 font-normal text-theme-emerald-fg mt-7 text-balance"
            >
              <Reveal variant="line-mask" immediate delay={60}>
                {HERO_CAMPAIGN.headlinePrefix}{" "}
                <em className="italic text-theme-champagne-soft">{HERO_CAMPAIGN.headlineItalic}</em>{" "}
                {HERO_CAMPAIGN.headlineSuffix}
              </Reveal>
            </h1>

            <div className="mt-5 h-px w-24 bg-gradient-to-r from-theme-accent to-transparent" aria-hidden="true" />

            <p className="text-fluid-body text-theme-emerald-fg/85 mt-5 max-w-measure text-pretty">
              <Reveal variant="word-blur" immediate delay={140}>
                {HERO_CAMPAIGN.offerLine}
              </Reveal>
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Magnetic>
                <Link
                  href={HERO_CAMPAIGN.primaryCta.href}
                  className="btn-luxury-sheen inline-flex items-center justify-center gap-2 rounded-pill bg-theme-accent px-8 min-h-[50px] text-fluid-btn font-semibold uppercase tracking-[0.1em] text-theme-accent-fg shadow-emerald hover:bg-theme-champagne-soft transition-all w-full sm:w-auto"
                >
                  {HERO_CAMPAIGN.primaryCta.label}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Magnetic>

              <Magnetic>
                <Link
                  href={HERO_CAMPAIGN.secondaryCta.href}
                  className="inline-flex items-center justify-center gap-2 rounded-pill border border-theme-accent/40 bg-theme-emerald-soft/80 px-8 min-h-[50px] text-fluid-btn font-semibold uppercase tracking-[0.1em] text-theme-emerald-fg hover:border-theme-champagne-soft hover:text-theme-champagne-soft transition-all w-full sm:w-auto"
                >
                  {HERO_CAMPAIGN.secondaryCta.label}
                </Link>
              </Magnetic>
            </div>

            <div className="mt-10 pt-7 border-t border-theme-accent/25 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-fluid-label uppercase tracking-[0.13em] text-theme-emerald-fg/80">
                <span className="inline-flex items-center gap-2">
                  <Shield className="w-4 h-4 text-theme-accent" strokeWidth={1.35} aria-hidden="true" />
                  Lifetime Warranty
                </span>
                <span className="inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-theme-accent" strokeWidth={1.35} aria-hidden="true" />
                  Insured Delivery
                </span>
                <span className="inline-flex items-center gap-2">
                  <Gem className="w-4 h-4 text-theme-accent" strokeWidth={1.35} aria-hidden="true" />
                  30-Day Returns
                </span>
              </div>

              <a
                href="#shop-by-category"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft hover:text-theme-accent transition-colors"
              >
                Explore Atelier
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:translate-y-2">
            <ErrorBoundary>
              <HeroDiamond3D />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </section>
  );
}
