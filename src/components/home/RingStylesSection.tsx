"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ENGAGEMENT_RING_STYLES } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { CardTile } from "@/components/home/CardTile";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";

export function RingStylesSection({ sectionNumber = "04" }: { sectionNumber?: string }) {
  return (
    <section id="ring-styles" aria-labelledby="ring-styles-heading" className="py-12 sm:py-16 bg-theme-bg facet-pattern-light text-theme-text border-b border-theme-border">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="word-blur">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Engagement Ring Settings"
            headingId="ring-styles-heading"
            title={<>Signature <em className="italic text-theme-accent-text">ring styles</em></>}
            subtitle="From botanical cathedral galleries to architectural bezels — pair any setting with your stone."
            action={<Link href="/design-lab" className="inline-flex items-center gap-1.5 text-fluid-label uppercase tracking-[0.14em] font-semibold text-theme-text hover:text-theme-accent-text transition-colors min-h-[44px]">Design Your Setting in 3D<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>}
          />
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {ENGAGEMENT_RING_STYLES.map((style, idx) => (
            <Reveal key={style.id} variant="scale-fade" delay={idx * 45}>
              <CardTile item={style} variant="style" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
