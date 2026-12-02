"use client";

import type { ReactNode } from "react";
import { useRevealOnScroll } from "@/lib/hooks/useRevealOnScroll";
import { cn } from "@/lib/utils";

/**
 * Animated 1px champagne hairline divider that draws in horizontally on scroll.
 */
export function GoldHairline({ className }: { className?: string }) {
  const { ref, isInView } = useRevealOnScroll<HTMLDivElement>();

  return (
    <div ref={ref} className={cn("w-full overflow-hidden", className)} aria-hidden="true">
      <div
        className={cn(
          "h-px w-full bg-gradient-to-r from-theme-accent/80 via-theme-champagne-soft/60 to-transparent origin-left transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          isInView ? "scale-x-100" : "scale-x-0"
        )}
      />
    </div>
  );
}

/**
 * Editorial section header featuring numbered marker (01, 02...), tiny tracked eyebrow,
 * oversized Instrument Serif headline, high-contrast accent tone, and drawn hairline.
 */
export function EditorialSectionHeader({
  number,
  eyebrow,
  title,
  subtitle,
  action,
  headingId,
  dark = false,
  className,
}: {
  number: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  headingId: string;
  dark?: boolean;
  className?: string;
}) {
  const markerColor = dark ? "text-theme-champagne-soft" : "text-theme-accent-text";

  return (
    <div className={cn("space-y-5 mb-12", className)}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-2">
            <span className={cn("font-serif italic text-base tabular-nums", markerColor)}>
              {number}
            </span>
            <span aria-hidden="true" className="inline-block w-6 h-px bg-theme-accent/70" />
            <span className={cn("font-sans text-fluid-label font-semibold uppercase tracking-[0.14em]", markerColor)}>
              {eyebrow}
            </span>
          </div>

          <h2
            id={headingId}
            className={cn(
              "font-serif text-fluid-h2 font-normal text-balance",
              dark ? "text-theme-emerald-fg" : "text-theme-text"
            )}
          >
            {title}
          </h2>

          {subtitle && (
            <p
              className={cn(
                "text-sm sm:text-base mt-3 max-w-measure text-pretty",
                dark ? "text-theme-emerald-fg/85" : "text-theme-soft"
              )}
            >
              {subtitle}
            </p>
          )}
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      <GoldHairline />
    </div>
  );
}

/**
 * Subtle chamfered champagne corner accents for signature architectural cards and 3D panes.
 */
export function FacetCornerOrnaments({ subtle = false }: { subtle?: boolean }) {
  const tone = subtle ? "border-theme-accent/45" : "border-theme-accent/70";
  return (
    <>
      <span aria-hidden="true" className={cn("pointer-events-none absolute top-3 left-3 z-10 h-3.5 w-3.5 border-t border-l", tone)} />
      <span aria-hidden="true" className={cn("pointer-events-none absolute top-3 right-3 z-10 h-3.5 w-3.5 border-t border-r", tone)} />
      <span aria-hidden="true" className={cn("pointer-events-none absolute bottom-3 left-3 z-10 h-3.5 w-3.5 border-b border-l", tone)} />
      <span aria-hidden="true" className={cn("pointer-events-none absolute bottom-3 right-3 z-10 h-3.5 w-3.5 border-b border-r", tone)} />
    </>
  );
}
