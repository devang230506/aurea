"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JEWELRY_CATEGORIES } from "@/lib/home-data";
import { Reveal } from "@/components/motion/Reveal";

export function ShopJewelrySection() {
  return (
    <section
      id="shop-jewelry"
      aria-labelledby="jewelry-heading"
      className="py-16 md:py-24 bg-theme-bg text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <Reveal variant="slide-right">
            <span className="font-sans text-fluid-label font-medium uppercase tracking-[0.12em] text-theme-accent">
              Fine Jewellery Collections
            </span>
            <h2 id="jewelry-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
              Shop <em className="italic text-theme-accent">jewelry</em>
            </h2>
          </Reveal>
          <Link href="/design-lab" className="text-sm font-medium text-theme-accent hover:underline shrink-0">
            Explore Design Lab &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
          {JEWELRY_CATEGORIES.map((cat, idx) => (
            <Reveal key={cat.title} variant="diamond-mask" delay={idx * 70}>
              <Link
                href={cat.href}
                data-cursor="view"
                className="group block rounded-card border border-theme-border bg-theme-surface overflow-hidden transition-all duration-300 hover:border-theme-accent"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-theme-elevated">
                  <Image
                    src={cat.image}
                    alt={`${cat.title} — ${cat.description}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                    <Reveal variant={idx % 2 === 0 ? "slide-left" : "slide-right"} delay={100}>
                      <h3 className="font-serif text-xl font-medium text-white group-hover:text-champagne transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-white/80 mt-1">{cat.description}</p>
                    </Reveal>
                    <ArrowRight className="w-4 h-4 text-champagne group-hover:translate-x-1 transition-transform shrink-0 mb-1" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
