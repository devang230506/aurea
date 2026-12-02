"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { MISSION_SLIDES } from "@/lib/emerald-content";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { TiltCard } from "@/components/motion/TiltCard";
import { FacetCornerOrnaments, GoldHairline } from "@/components/ui/SignatureElements";
import { cn } from "@/lib/utils";

const MISSION_WORDS =
  "Every AUREA ring begins with traceable provenance, 100% recycled metals, and unhurried handcraft made to outlast generations.".split(
    " "
  );

export function BrandMissionSection() {
  const { ref: sectionRef, isActive } = useViewportVisibility<HTMLElement>("150px");
  const { reducedMotion } = useDeviceCapability();
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !isActive) return;

    let rafId = 0;
    const updateWords = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.min(1, Math.max(0, (vh * 0.82 - rect.top) / (vh * 0.55)));
        const activeCount = Math.round(progress * MISSION_WORDS.length);

        wordRefs.current.forEach((span, idx) => {
          if (!span) return;
          span.style.opacity = idx < activeCount ? "1" : "0.28";
        });
      });
    };

    updateWords();
    window.addEventListener("scroll", updateWords, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateWords);
      cancelAnimationFrame(rafId);
    };
  }, [isActive, reducedMotion, sectionRef]);

  const activeSlide = MISSION_SLIDES[slideIdx];

  return (
    <section
      id="brand-mission"
      ref={sectionRef}
      aria-labelledby="mission-heading"
      className="py-section-y bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg border-b border-theme-accent/25"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6 space-y-12">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-3">
            <span className="font-serif italic text-base text-theme-accent tabular-nums">09</span>
            <span aria-hidden="true" className="inline-block w-6 h-px bg-theme-accent/60" />
            <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
              Our Mission &amp; Provenance
            </span>
          </div>

          <h2
            id="mission-heading"
            className="font-serif text-[clamp(1.85rem,3.6vw,3.15rem)] leading-[1.14] font-normal mt-3 text-balance"
          >
            {MISSION_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                style={{ opacity: reducedMotion ? 1 : 0.28 }}
                className="inline-block mr-[0.26em] transition-opacity duration-300"
              >
                {word}
              </span>
            ))}
          </h2>
        </div>

        <GoldHairline />

        {/* Asymmetric Overlapping 3-Slide Editorial Carousel */}
        <div className="grid lg:grid-cols-12 gap-8 items-center rounded-card border border-theme-accent/30 bg-theme-emerald-soft/90 p-6 sm:p-10 shadow-emerald-lg">
          <TiltCard maxTilt={3.5} className="lg:col-span-5 arch-frame">
            <div className="relative aspect-[4/4.3] w-full arch-frame overflow-hidden bg-theme-emerald border border-theme-accent/45 shadow-emerald">
              <FacetCornerOrnaments subtle />
              <Image
                key={activeSlide.id}
                src={activeSlide.image}
                alt={activeSlide.title}
                fill
                sizes="(max-width: 1024px) 92vw, 460px"
                className="object-cover animate-fade-in"
              />
            </div>
          </TiltCard>

          <div key={`copy-${activeSlide.id}`} className="lg:col-span-7 space-y-5 lg:pl-4 animate-fade-in">
            <span className="inline-flex items-center gap-2 font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft tabular-nums">
              {activeSlide.eyebrow}
            </span>
            <h3 className="font-serif text-fluid-h2 font-normal text-theme-emerald-fg text-balance">
              {activeSlide.title}
            </h3>
            <p className="text-sm sm:text-base text-theme-emerald-fg/85 text-pretty max-w-measure">
              {activeSlide.desc}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
              <Link
                href={activeSlide.href}
                className="btn-luxury-sheen inline-flex items-center gap-2 rounded-pill bg-theme-accent text-theme-accent-fg px-7 min-h-[46px] text-fluid-btn font-semibold uppercase tracking-[0.1em] hover:bg-theme-champagne-soft transition-colors"
              >
                Explore Pillar
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + MISSION_SLIDES.length) % MISSION_SLIDES.length)
                  }
                  aria-label="Previous mission slide"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-accent/35 text-theme-emerald-fg hover:border-theme-accent hover:text-theme-accent transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center px-1">
                  {MISSION_SLIDES.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={`View mission pillar ${i + 1}: ${s.title}`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full cursor-pointer"
                    >
                      <span
                        className={cn(
                          "h-2 rounded-full transition-all duration-200",
                          i === slideIdx
                            ? "w-7 bg-theme-accent"
                            : "w-2 bg-theme-emerald-fg/35 hover:bg-theme-emerald-fg/65"
                        )}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % MISSION_SLIDES.length)}
                  aria-label="Next mission slide"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-accent/35 text-theme-emerald-fg hover:border-theme-accent hover:text-theme-accent transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
