"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DIAMOND_SHAPES_GRID } from "@/lib/home-data";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/**
 * Facet-accurate diamond silhouettes (48x48 optical grid, uniform 1.25 stroke).
 */
function FacetShapeIcon({ shape }: { shape: string }) {
  const cls =
    "w-11 h-11 text-theme-text/80 group-hover:text-theme-accent transition-colors duration-300";

  switch (shape) {
    case "Round":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="24,13 31.8,16.2 35,24 31.8,31.8 24,35 16.2,31.8 13,24 16.2,16.2" stroke="currentColor" strokeWidth="1" />
          <path d="M24 8V13M35.3 12.7L31.8 16.2M40 24H35M35.3 35.3L31.8 31.8M24 40V35M12.7 35.3L16.2 31.8M8 24H13M12.7 12.7L16.2 16.2" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        </svg>
      );
    case "Oval":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <ellipse cx="24" cy="24" rx="11.5" ry="17" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="24" cy="24" rx="6.5" ry="10.5" stroke="currentColor" strokeWidth="1" />
          <path d="M24 7V13.5M24 34.5V41M12.5 24H17.5M30.5 24H35.5M15.8 12L19.5 16.5M32.2 12L28.5 16.5M15.8 36L19.5 31.5M32.2 36L28.5 31.5" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        </svg>
      );
    case "Cushion":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <rect x="9" y="9" width="30" height="30" rx="8.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="15.5" y="15.5" width="17" height="17" rx="4" stroke="currentColor" strokeWidth="1" />
          <path d="M11.5 11.5L16.8 16.8M36.5 11.5L31.2 16.8M11.5 36.5L16.8 31.2M36.5 36.5L31.2 31.2M24 9V15.5M24 32.5V39M9 24H15.5M32.5 24H39" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        </svg>
      );
    case "Princess":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <rect x="9" y="9" width="30" height="30" stroke="currentColor" strokeWidth="1.25" />
          <rect x="15.5" y="15.5" width="17" height="17" stroke="currentColor" strokeWidth="1" />
          <path d="M9 9L15.5 15.5M39 9L32.5 15.5M9 39L15.5 32.5M39 39L32.5 32.5M15.5 15.5L32.5 32.5M32.5 15.5L15.5 32.5" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        </svg>
      );
    case "Emerald":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <polygon points="15,7 33,7 37,11 37,37 33,41 15,41 11,37 11,11" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="18,12 30,12 32.5,14.5 32.5,33.5 30,36 18,36 15.5,33.5 15.5,14.5" stroke="currentColor" strokeWidth="0.95" />
          <rect x="19" y="16" width="10" height="16" stroke="currentColor" strokeWidth="0.9" opacity="0.75" />
          <path d="M15 7L19 16M33 7L29 16M15 41L19 32M33 41L29 32" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
    case "Pear":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <path d="M24 7C30 16 36.5 22 36.5 29.5C36.5 36.4 30.9 41.5 24 41.5C17.1 41.5 11.5 36.4 11.5 29.5C11.5 22 18 16 24 7Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M24 14.5C27.8 20.5 31.5 24.5 31.5 29.5C31.5 33.6 28.1 36.8 24 36.8C19.9 36.8 16.5 33.6 16.5 29.5C16.5 24.5 20.2 20.5 24 14.5Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M24 7V14.5M24 36.8V41.5M11.5 29.5H16.5M31.5 29.5H36.5" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Radiant":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <polygon points="14.5,7.5 33.5,7.5 37.5,11.5 37.5,36.5 33.5,40.5 14.5,40.5 10.5,36.5 10.5,11.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="16" y="13.5" width="16" height="21" stroke="currentColor" strokeWidth="0.95" />
          <path d="M10.5 11.5L16 13.5M37.5 11.5L32 13.5M10.5 36.5L16 34.5M37.5 36.5L32 34.5M16 13.5L32 34.5M32 13.5L16 34.5" stroke="currentColor" strokeWidth="0.85" opacity="0.68" />
        </svg>
      );
    case "Marquise":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <path d="M24 6.5C31.8 14.5 34.5 24 24 41.5C13.5 24 16.2 14.5 24 6.5Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M24 13.5C28.5 18.8 30 24 24 34.5C18 24 19.5 18.8 24 13.5Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M24 6.5V13.5M24 34.5V41.5M16.5 24H31.5" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Asscher":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <polygon points="15.5,8.5 32.5,8.5 39.5,15.5 39.5,32.5 32.5,39.5 15.5,39.5 8.5,32.5 8.5,15.5" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="18.5,13.5 29.5,13.5 34.5,18.5 34.5,29.5 29.5,34.5 18.5,34.5 13.5,29.5 13.5,18.5" stroke="currentColor" strokeWidth="0.95" />
          <rect x="18.5" y="18.5" width="11" height="11" stroke="currentColor" strokeWidth="0.9" opacity="0.75" />
          <path d="M15.5 8.5L18.5 18.5M32.5 8.5L29.5 18.5M15.5 39.5L18.5 29.5M32.5 39.5L29.5 29.5" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
    default:
      // Heart
      return (
        <svg viewBox="0 0 48 48" fill="none" className={cls} aria-hidden="true">
          <path d="M24 40C24 40 9 30 9 18.5C9 12.8 13.3 9 18.2 9C21.2 9 23.1 10.6 24 12.6C24.9 10.6 26.8 9 29.8 9C34.7 9 39 12.8 39 18.5C39 30 24 40 24 40Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M24 33.5C24 33.5 14 26.8 14 19C14 15.5 16.5 13.5 19 13.5C21.3 13.5 23 15 24 16.8C25 15 26.7 13.5 29 13.5C31.5 13.5 34 15.5 34 19C34 26.8 24 33.5 24 33.5Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M24 16.8V40M14 19H9M34 19H39" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
  }
}

export function ShapeDiscovery() {
  return (
    <section
      id="diamond-shapes"
      aria-labelledby="shapes-heading"
      className="py-16 md:py-24 bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <Reveal variant="slide-left">
            <span className="block text-fluid-label font-medium uppercase tracking-[0.12em] text-theme-accent">
              Ten Signature Cuts
            </span>
            <h2
              id="shapes-heading"
              className="font-serif text-fluid-h2 font-normal text-theme-text mt-2"
            >
              Shop diamonds by <em className="italic text-theme-accent">shape</em>
            </h2>
          </Reveal>

          <Link
            href="/diamonds"
            className="group inline-flex items-center gap-2 text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-text hover:text-theme-accent transition-colors shrink-0 pb-1 border-b border-theme-border hover:border-theme-accent"
          >
            <span>View all shapes</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {DIAMOND_SHAPES_GRID.map((shape, idx) => (
            <Reveal key={shape.id} variant="line-mask" delay={idx * 30}>
              <Link
                href={`/diamonds?shape=${encodeURIComponent(shape.id)}`}
                className={cn(
                  "group relative overflow-hidden flex flex-col items-center justify-center gap-3 rounded-card border border-theme-border bg-theme-bg p-4 text-center min-h-[116px]",
                  "transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-theme-accent hover:shadow-sm"
                )}
              >
                {/* Soft diagonal light sweep across the stone on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <FacetShapeIcon shape={shape.id} />
                <span className="text-fluid-label font-medium uppercase tracking-[0.12em] text-theme-soft group-hover:text-theme-text transition-colors">
                  {shape.label}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
