"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Video } from "lucide-react";
import { SHOWROOM_CONTENT } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader, FacetCornerOrnaments } from "@/components/ui/SignatureElements";

export function ShowroomSection({ sectionNumber = "07" }: { sectionNumber?: string }) {
  return (
    <section
      id="showroom"
      aria-labelledby="showroom-heading"
      className="py-12 sm:py-16 bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg border-b border-theme-accent/25"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <EditorialSectionHeader
          number={sectionNumber}
          eyebrow={SHOWROOM_CONTENT.eyebrow}
          headingId="showroom-heading"
          dark
          title={
            <>
              Experience <em className="italic text-theme-champagne-soft">AUREA</em> in person or online
            </>
          }
          subtitle={SHOWROOM_CONTENT.description}
        />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <Reveal variant="diamond-mask" className="lg:col-span-6 lg:-mt-4">
            <TiltCard maxTilt={3.5} className="arch-frame">
              <div className="relative aspect-[4/3.6] w-full arch-frame overflow-hidden bg-theme-emerald-soft border border-theme-accent/45 shadow-emerald-lg">
                <FacetCornerOrnaments />
                <Image
                  src={SHOWROOM_CONTENT.image}
                  alt="AUREA Private Gemologist Showroom"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 92vw, 560px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-theme-emerald/75 via-transparent to-transparent"
                />
                <span className="absolute bottom-5 left-5 rounded-pill bg-theme-emerald/85 backdrop-blur-sm border border-theme-accent/45 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft">
                  Non-Commissioned Gemologists
                </span>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal variant="slide-left" delay={80} className="lg:col-span-6 space-y-6 rounded-card border border-theme-accent/30 bg-theme-emerald-soft/85 p-7 sm:p-10 shadow-emerald">
            <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
              Complimentary Appointments
            </span>
            <h3 className="font-serif text-fluid-h3 text-theme-emerald-fg text-balance">
              Inspect certified loose diamonds under 40× studio magnification
            </h3>
            <p className="text-sm text-theme-emerald-fg/80 text-pretty">
              Compare cut performance side-by-side, preview metal patinas against skin tone, and finalize ring sizing with a GIA-trained specialist.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
              <Link
                href={SHOWROOM_CONTENT.primaryCta.href}
                className="btn-luxury-sheen inline-flex items-center justify-center gap-2 rounded-pill bg-theme-accent text-theme-accent-fg px-7 min-h-[48px] text-fluid-btn font-semibold uppercase tracking-[0.1em] hover:bg-theme-champagne-soft transition-colors shadow-emerald"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {SHOWROOM_CONTENT.primaryCta.label}
              </Link>
              <Link
                href={SHOWROOM_CONTENT.secondaryCta.href}
                className="inline-flex items-center justify-center gap-2 rounded-pill border border-theme-accent/45 bg-transparent px-7 min-h-[48px] text-fluid-btn font-semibold uppercase tracking-[0.1em] text-theme-emerald-fg hover:border-theme-champagne-soft hover:text-theme-champagne-soft transition-colors"
              >
                <Video className="w-4 h-4 text-theme-accent" aria-hidden="true" />
                {SHOWROOM_CONTENT.secondaryCta.label}
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
