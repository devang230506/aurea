"use client";

import { SOCIAL_PROOF_ITEMS } from "@/lib/home-data";
import { Reveal } from "@/components/motion/Reveal";

export function SocialProofMarquee() {
  const items = [...SOCIAL_PROOF_ITEMS, ...SOCIAL_PROOF_ITEMS];

  return (
    <section
      id="social-proof"
      aria-labelledby="social-proof-heading"
      className="relative bg-theme-surface border-b border-theme-border py-10 overflow-hidden"
    >
      <div className="max-w-container mx-auto px-6 mb-6 text-center">
        <Reveal variant="scramble">
          <h2
            id="social-proof-heading"
            className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent"
          >
            What they&apos;re saying about us
          </h2>
        </Reveal>
      </div>

      {/* Pure GPU CSS Marquee with Edge Fade Masks (0 scroll listeners) */}
      <div className="relative flex overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-theme-surface to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-theme-surface to-transparent"
        />

        <div className="flex min-w-max animate-marquee items-center gap-8 px-6 will-change-transform hover:[animation-play-state:paused]">
          {items.map((item, idx) => (
            <div
              key={`${item.source}-${idx}`}
              className="flex items-center gap-4 rounded-card border border-theme-border bg-theme-bg px-5 py-3 shrink-0"
            >
              <span className="font-serif text-base font-semibold text-theme-text whitespace-nowrap">
                {item.source}
              </span>
              <span className="h-4 w-px bg-theme-border" aria-hidden="true" />
              <p className="text-xs text-theme-soft whitespace-nowrap">&ldquo;{item.quote}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
