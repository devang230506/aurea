"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ENGAGEMENT_RING_STYLES } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { cn } from "@/lib/utils";

export function RingStylesSection({ sectionNumber = "04" }: { sectionNumber?: string }) {
  const featuredStyles = ENGAGEMENT_RING_STYLES.slice(0, 2);
  const signatureStyles = ENGAGEMENT_RING_STYLES.slice(2);

  return (
    <section
      id="ring-styles"
      aria-labelledby="ring-styles-heading"
      className="py-12 sm:py-16 bg-theme-bg facet-pattern-light text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="word-blur">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Engagement Ring Settings"
            headingId="ring-styles-heading"
            title={
              <>
                Signature <em className="italic text-theme-accent-text">ring styles</em>
              </>
            }
            subtitle="From botanical cathedral galleries to architectural bezels — pair any setting with your stone."
            action={
              <Link
                href="/design-lab"
                className="inline-flex items-center gap-1.5 text-fluid-label uppercase tracking-[0.14em] font-semibold text-theme-text hover:text-theme-accent-text transition-colors min-h-[44px]"
              >
                Design Your Setting in 3D
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>

        {/* Asymmetric Two-Column Flagship Arch Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          {featuredStyles.map((style, idx) => (
            <Reveal
              key={style.title}
              variant={idx === 0 ? "slide-left" : "slide-right"}
              delay={idx * 65}
              className={cn(idx === 0 ? "md:col-span-7" : "md:col-span-5 md:translate-y-4")}
            >
              <TiltCard maxTilt={3.5} className="arch-frame">
                <Link
                  href={style.href}
                  className="card-luxury group block arch-frame overflow-hidden border border-theme-border bg-theme-surface hover:border-theme-accent shadow-emerald"
                >
                  <div className={cn("relative w-full overflow-hidden bg-theme-elevated", idx === 0 ? "aspect-[16/10]" : "aspect-[4/3.6]")}>
                    <Image
                      src={style.image}
                      alt={`${style.title} engagement ring`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 92vw, 55vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute top-5 left-5 rounded-pill bg-theme-emerald/85 backdrop-blur-sm border border-theme-accent/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft">
                      3D Bespoke Ready
                    </span>
                  </div>
                  <div className="p-6 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl text-theme-text group-hover:text-theme-accent-text transition-colors">
                        {style.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-theme-soft mt-1.5 text-pretty">{style.desc}</p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-theme-muted group-hover:text-theme-accent group-hover:translate-x-1 transition-all shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {/* Lower Four Signature Style Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          {signatureStyles.map((style, idx) => (
            <Reveal key={style.title} variant="scale-fade" delay={idx * 45}>
              <TiltCard maxTilt={4} className="rounded-card">
                <Link
                  href={style.href}
                  className="card-luxury group block rounded-card overflow-hidden border border-theme-border bg-theme-surface hover:border-theme-accent shadow-emerald"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-theme-elevated">
                    <Image
                      src={style.image}
                      alt={`${style.title} engagement ring`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl text-theme-text group-hover:text-theme-accent-text transition-colors">
                        {style.title}
                      </h3>
                      <p className="text-xs text-theme-soft mt-1 text-pretty">{style.desc}</p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-theme-muted group-hover:text-theme-accent group-hover:translate-x-1 transition-all shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
