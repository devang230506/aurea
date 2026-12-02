"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_PHOTO_TILES } from "@/lib/emerald-content";
import { CURATED_SILHOUETTES_FALLBACK } from "@/lib/homepage-sections";
import { getImage } from "@/lib/images";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { cn } from "@/lib/utils";

const MIN_ITEMS = 4;

export function CategoryPhotoGrid({ sectionNumber = "01" }: { sectionNumber?: string }) {
  const tiles =
    CATEGORY_PHOTO_TILES.length >= MIN_ITEMS
      ? CATEGORY_PHOTO_TILES.map((c) => {
          const resolved = getImage({ title: c.title, category: c.title, image: c.image });
          return {
            title: c.title,
            href: c.href,
            image: resolved.src,
            alt: resolved.alt,
          };
        })
      : CURATED_SILHOUETTES_FALLBACK.map((c) => {
          const resolved = getImage({ title: c.title, shape: c.shape, image: c.image, alt: c.alt });
          return {
            title: c.title,
            href: c.href,
            image: resolved.src,
            alt: resolved.alt,
          };
        });

  if (tiles.length < MIN_ITEMS) {
    return null;
  }

  return (
    <section
      id="shop-by-category"
      aria-labelledby="category-heading"
      className="py-12 sm:py-16 bg-theme-bg facet-pattern-light text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <EditorialSectionHeader
          number={sectionNumber}
          eyebrow="Curated Silhouettes"
          headingId="category-heading"
          title={
            <>
              Shop by <em className="italic text-theme-accent-text">category</em>
            </>
          }
          subtitle="Heirloom settings and daily signatures crafted in 100% recycled precious metals."
          action={
            <Link
              href="/diamonds"
              className="inline-flex items-center gap-1.5 text-fluid-label uppercase tracking-[0.14em] font-semibold text-theme-text hover:text-theme-accent-text transition-colors min-h-[44px]"
            >
              Explore All Jewellery
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {tiles.map((cat, idx) => {
            const isArched = idx % 2 === 0;
            return (
              <Reveal key={cat.title} delay={idx * 30}>
                <TiltCard maxTilt={4.5} className={isArched ? "arch-frame" : "rounded-card"}>
                  <Link
                    href={cat.href}
                    className={cn(
                      "card-luxury group block overflow-hidden border border-theme-border bg-theme-surface hover:border-theme-accent shadow-emerald",
                      isArched ? "arch-frame" : "rounded-card"
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-theme-elevated">
                      <Image
                        src={cat.image}
                        alt={cat.alt}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 46vw, 25vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-theme-emerald via-theme-emerald/45 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-2 bg-theme-emerald/80 text-theme-emerald-fg">
                        <div>
                          <span className="block font-serif text-lg sm:text-xl leading-tight text-theme-emerald-fg group-hover:text-theme-champagne-soft transition-colors">
                            {cat.title}
                          </span>
                          <span className="block text-[10px] uppercase tracking-[0.14em] text-theme-champagne-soft mt-1">
                            View Pieces
                          </span>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-theme-champagne-soft group-hover:translate-x-1 transition-transform shrink-0 mb-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
