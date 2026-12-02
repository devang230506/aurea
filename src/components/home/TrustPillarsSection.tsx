"use client";

import { Headphones, Ruler, ShieldCheck, TrendingUp, Truck } from "lucide-react";
import { TRUST_PILLARS } from "@/lib/emerald-content";
import { AnimatedCounter, Reveal } from "@/components/motion/Reveal";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";

function PillarIcon({ icon }: { icon: (typeof TRUST_PILLARS)[number]["icon"] }) {
  const cls = "w-5 h-5 text-theme-accent";
  switch (icon) {
    case "truck":
      return <Truck className={cls} strokeWidth={1.35} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={cls} strokeWidth={1.35} aria-hidden="true" />;
    case "headphones":
      return <Headphones className={cls} strokeWidth={1.35} aria-hidden="true" />;
    case "trending-up":
      return <TrendingUp className={cls} strokeWidth={1.35} aria-hidden="true" />;
    case "ruler":
      return <Ruler className={cls} strokeWidth={1.35} aria-hidden="true" />;
  }
}

export function TrustPillarsSection({ sectionNumber = "08" }: { sectionNumber?: string }) {
  return (
    <section
      id="trust-pillars"
      aria-labelledby="trust-pillars-heading"
      className="py-12 sm:py-16 bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="scale-fade">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="The AUREA Standard"
            headingId="trust-pillars-heading"
            title={
              <>
                Built on <em className="italic text-theme-accent-text">transparent</em> confidence
              </>
            }
            subtitle="Every piece carries independent laboratory certification, lifetime care, and insured doorstep delivery."
          />
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TRUST_PILLARS.map((pillar, idx) => (
            <Reveal
              key={pillar.id}
              variant="line-mask"
              delay={idx * 45}
              className="card-luxury rounded-card border border-theme-border bg-theme-bg hover:border-theme-accent p-6 flex flex-col justify-between gap-5 shadow-emerald"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-theme-accent/40 bg-theme-surface">
                  <PillarIcon icon={pillar.icon} />
                </span>
                {pillar.metric !== null && (
                  <span className="font-serif text-2xl text-theme-accent-text tabular-nums">
                    <AnimatedCounter target={pillar.metric} suffix={pillar.suffix} />
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-serif text-lg text-theme-text">{pillar.title}</h3>
                <div className="h-px w-8 bg-theme-accent/60 my-2.5" aria-hidden="true" />
                <p className="text-xs text-theme-soft leading-relaxed text-pretty">
                  {pillar.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
