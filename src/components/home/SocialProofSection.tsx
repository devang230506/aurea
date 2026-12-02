"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { SOCIAL_PROOF_ITEMS } from "@/lib/home-data";
import { INSTAGRAM_GALLERY, SOCIAL_REVIEWS } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { cn } from "@/lib/utils";

export function SocialProofSection({ sectionNumber = "10" }: { sectionNumber?: string }) {
  const pressItems = [...SOCIAL_PROOF_ITEMS, ...SOCIAL_PROOF_ITEMS];

  return (
    <section
      id="social-proof"
      aria-labelledby="social-proof-heading"
      className="py-12 sm:py-16 bg-theme-bg facet-pattern-light text-theme-text overflow-hidden"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6 mb-4">
        <Reveal variant="slide-right">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Featured Press & Verified Stories"
            headingId="social-proof-heading"
            title={
              <>
                Trusted by <em className="italic text-theme-accent-text">collectors</em> nationwide
              </>
            }
            subtitle="Read independent collector reviews and explore custom commissions created in our Design Lab."
          />
        </Reveal>
      </div>

      <div className="relative flex overflow-hidden py-4 mb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-theme-bg to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-theme-bg to-transparent"
        />
        <div className="flex min-w-max animate-marquee items-center gap-6 px-6 will-change-transform hover:[animation-play-state:paused]">
          {pressItems.map((item, idx) => (
            <div
              key={`${item.source}-${idx}`}
              className="flex items-center gap-4 rounded-pill border border-theme-border bg-theme-surface px-6 py-3 shrink-0 shadow-emerald"
            >
              <span className="font-serif text-base font-semibold text-theme-text whitespace-nowrap">
                {item.source}
              </span>
              <span className="h-4 w-px bg-theme-accent/50" aria-hidden="true" />
              <p className="text-xs text-theme-soft whitespace-nowrap">&ldquo;{item.quote}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-container mx-auto px-4 sm:px-6 space-y-12">
        {/* Verified Client Reviews */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SOCIAL_REVIEWS.map((review, idx) => (
            <Reveal key={review.author} variant="scale-fade" delay={idx * 50}>
              <TiltCard maxTilt={3.5} className="rounded-card h-full">
                <div className="card-luxury h-full rounded-card border border-theme-border bg-theme-surface p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-theme-accent shadow-emerald">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className="w-4 h-4 fill-theme-accent text-theme-accent"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-theme-text leading-relaxed text-pretty">
                      &ldquo;{review.text}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-theme-border text-xs text-theme-muted flex items-center justify-between">
                    <span className="font-semibold text-theme-text">{review.author}</span>
                    <span className="text-theme-accent-text">{review.location} · Verified Client</span>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {/* 4-Tile Signature Community Gallery (alternating arch + chamfered frames) */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
              Worn by Our Community · @MaisonAurea
            </span>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] inline-flex items-center text-xs font-semibold uppercase tracking-[0.1em] text-theme-text hover:text-theme-accent-text transition-colors"
            >
              Follow @MaisonAurea
            </a>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {INSTAGRAM_GALLERY.map((photo, idx) => {
              const isArched = idx % 2 === 1;
              return (
                <TiltCard key={photo.alt} maxTilt={4} className={isArched ? "arch-frame" : "rounded-card"}>
                  <div
                    className={cn(
                      "card-luxury group relative aspect-square overflow-hidden border border-theme-border bg-theme-elevated hover:border-theme-accent shadow-emerald",
                      isArched ? "arch-frame" : "rounded-card"
                    )}
                  >
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 1024px) 46vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-theme-emerald/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
