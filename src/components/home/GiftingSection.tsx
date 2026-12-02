"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GIFTING_CATEGORIES, GIFTING_PRICE_PILLS } from "@/lib/emerald-content";
import { MILESTONE_OCCASIONS_FALLBACK } from "@/lib/homepage-sections";
import { getImage } from "@/lib/images";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";

const MIN_ITEMS = 3;

export function GiftingSection({ sectionNumber = "05" }: { sectionNumber?: string }) {
  const items =
    GIFTING_CATEGORIES.length >= MIN_ITEMS
      ? GIFTING_CATEGORIES.map((g) => {
          const resolved = getImage({ title: g.title, image: g.image, alt: `${g.title} — ${g.desc}` });
          return {
            title: g.title,
            desc: g.desc,
            href: g.href,
            image: resolved.src,
            alt: resolved.alt,
          };
        })
      : MILESTONE_OCCASIONS_FALLBACK.map((m) => {
          const resolved = getImage({ title: m.title, category: m.category, image: m.image, alt: m.alt });
          return {
            title: m.title,
            desc: m.desc,
            href: m.href,
            image: resolved.src,
            alt: resolved.alt,
          };
        });

  if (items.length < MIN_ITEMS) {
    return null;
  }

  return (
    <section
      id="gifting"
      aria-labelledby="gifting-heading"
      className="py-12 sm:py-16 bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal>
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Milestone Jewellery"
            headingId="gifting-heading"
            title={
              <>
                Designed to mark what <em className="italic text-theme-accent-text">endures</em>
              </>
            }
            subtitle="Ready-to-wrap heirlooms organized by occasion and price tier — delivered in emerald velvet presentation boxes."
            action={
              <div className="flex flex-wrap items-center gap-2.5">
                {GIFTING_PRICE_PILLS.map((pill) => (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className="min-h-[44px] inline-flex items-center rounded-pill border border-theme-border bg-theme-bg px-4 py-2 text-xs font-semibold tracking-[0.06em] text-theme-text hover:border-theme-accent hover:bg-theme-emerald hover:text-theme-emerald-fg transition-all"
                  >
                    {pill.label}
                  </Link>
                ))}
              </div>
            }
          />
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((gift, idx) => (
            <Reveal key={gift.title} delay={idx * 35}>
              <TiltCard maxTilt={4} className="rounded-card">
                <Link
                  href={gift.href}
                  className="card-luxury group block rounded-card overflow-hidden border border-theme-border bg-theme-bg hover:border-theme-accent shadow-emerald"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-theme-elevated">
                    <Image
                      src={gift.image}
                      alt={gift.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-xl text-theme-text group-hover:text-theme-accent-text transition-colors">
                        {gift.title}
                      </h3>
                      <p className="text-xs text-theme-soft mt-1">{gift.desc}</p>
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
