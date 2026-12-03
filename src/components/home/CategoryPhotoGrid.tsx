"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_PHOTO_TILES } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { CardTile } from "@/components/home/CardTile";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";

const MIN_ITEMS = 4;

export function CategoryPhotoGrid({ sectionNumber = "01" }: { sectionNumber?: string }) {
  const tiles = CATEGORY_PHOTO_TILES;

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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 items-stretch">
          {tiles.map((cat, idx) => {
            return (
              <Reveal key={cat.title} delay={idx * 30}>
                <CardTile item={cat} variant="category" />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
