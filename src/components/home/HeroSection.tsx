"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Gem, Shield, Sparkles, Truck } from "lucide-react";
import { HERO_QUICK_CHIPS } from "@/lib/home-data";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const HERO_POSTER_URL =
  "https://images.unsplash.com/photo-1750767324156-03168af8f8a5?auto=format&fit=crop&w=900&q=85";

const HeroDiamond3D = dynamic(
  () => import("./HeroDiamond3D").then((mod) => mod.HeroDiamond3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[460px] mx-auto">
        <div className="relative aspect-square w-full rounded-2xl border border-theme-border bg-theme-elevated overflow-hidden">
          <Image
            src={HERO_POSTER_URL}
            alt="Certified Round Brilliant Diamond"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 460px"
            className="object-cover"
          />
        </div>
      </div>
    ),
  }
);

export function HeroSection() {
  const chipRailRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = chipRailRef.current;
    if (!el) return;
    isDragging.current = true;
    startX.current = e.pageX - el.offsetLeft;
    scrollLeft.current = el.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = chipRailRef.current;
    if (!isDragging.current || !el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    el.scrollLeft = scrollLeft.current - (x - startX.current) * 1.4;
  };

  const stopDrag = () => {
    isDragging.current = false;
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative bg-theme-bg text-theme-text overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-24 border-b border-theme-border"
    >
      <div className="max-w-container mx-auto w-full px-6">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div>
            <Reveal variant="clip-wipe" immediate delay={30}>
              <span className="inline-flex items-center gap-2 rounded-chip border border-theme-border bg-theme-surface px-3.5 py-1.5 text-fluid-label font-medium uppercase tracking-[0.12em] text-theme-accent">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                AI Price &amp; Quality Intelligence
              </span>
            </Reveal>

            <h1
              id="hero-heading"
              className="font-serif text-fluid-h1 font-normal text-theme-text mt-6"
            >
              <Reveal variant="line-mask" immediate delay={60}>
                The smarter way to buy{" "}
                <em className="italic text-theme-accent">certified</em> diamonds
              </Reveal>
            </h1>

            <p className="text-fluid-body text-theme-soft mt-6 max-w-measure">
              <Reveal variant="word-blur" immediate delay={180}>
                Save up to 40% by shopping with AI price and quality scores. Compare GIA, IGI and GCAL certified stones in real time.
              </Reveal>
            </p>

            {/* Equal-height primary & secondary CTAs with fill-wipe hover */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Magnetic>
                <Link
                  href="/diamonds"
                  className="group relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-btn bg-theme-text px-7 h-12 text-fluid-btn font-semibold uppercase tracking-[0.08em] text-theme-bg transition-colors w-full sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-theme-accent transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <span className="relative z-10 inline-flex items-center gap-2 group-hover:text-theme-accent-fg transition-colors">
                    Shop Diamonds
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Magnetic>

              <Magnetic>
                <Link
                  href="/design-lab"
                  className="group relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-btn border border-theme-border bg-theme-surface px-7 h-12 text-fluid-btn font-semibold uppercase tracking-[0.08em] text-theme-text transition-colors hover:border-theme-accent w-full sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-theme-elevated transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <span className="relative z-10">Design Your Ring</span>
                </Link>
              </Magnetic>
            </div>

            {/* Thin-line trust badges with sans uppercase/small-caps labels */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-fluid-label uppercase tracking-[0.12em] text-theme-muted">
              <span className="inline-flex items-center gap-2">
                <Shield className="w-4 h-4 text-theme-accent" strokeWidth={1.25} />
                Lifetime Warranty
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="w-4 h-4 text-theme-accent" strokeWidth={1.25} />
                Free Insured Shipping
              </span>
              <span className="inline-flex items-center gap-2">
                <Gem className="w-4 h-4 text-theme-accent" strokeWidth={1.25} />
                30-Day Free Returns
              </span>
            </div>
          </div>

          <div>
            <ErrorBoundary>
              <HeroDiamond3D />
            </ErrorBoundary>
          </div>
        </div>

        {/* Horizontally Scrollable Quick-Link Chips */}
        <div className="mt-14 pt-8 border-t border-theme-border">
          <div
            ref={chipRailRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={stopDrag}
            onMouseLeave={stopDrag}
            role="navigation"
            aria-label="Quick category links"
            className="overflow-x-auto no-scrollbar -mx-6 px-6 pb-2 cursor-grab active:cursor-grabbing select-none"
          >
            <div className="flex items-center gap-2.5 min-w-max">
              {HERO_QUICK_CHIPS.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="whitespace-nowrap inline-flex items-center min-h-[44px] rounded-chip border border-theme-border bg-theme-surface px-4 py-2 text-fluid-label font-medium uppercase tracking-[0.08em] text-theme-soft hover:border-theme-accent hover:text-theme-accent transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
