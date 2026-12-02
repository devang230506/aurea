"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { LOOSE_STONE_SHAPES } from "@/lib/emerald-content";
import { Reveal } from "@/components/motion/Reveal";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { cn } from "@/lib/utils";

/**
 * Unified, optical-grade 64x64 diamond facet linework SVG suite.
 * Gives every cut the exact same stroke weight, pedestal lighting, and editorial finish.
 */
function DiamondCutSvg({ shape }: { shape: string }) {
  const cls =
    "w-16 h-16 text-theme-champagne-soft group-hover:text-theme-accent group-hover:scale-110 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]";

  switch (shape) {
    case "Round":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="32,17 42.6,21.4 47,32 42.6,42.6 32,47 21.4,42.6 17,32 21.4,21.4" stroke="currentColor" strokeWidth="1" />
          <path d="M32 10V17M47.5 16.5L42.6 21.4M54 32H47M47.5 47.5L42.6 42.6M32 54V47M16.5 47.5L21.4 42.6M10 32H17M16.5 16.5L21.4 21.4" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Oval":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <ellipse cx="32" cy="32" rx="15.5" ry="23" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="32" cy="32" rx="8.8" ry="14" stroke="currentColor" strokeWidth="1" />
          <path d="M32 9V18M32 46V55M16.5 32H23.2M40.8 32H47.5M21 15.5L26 22M43 15.5L38 22M21 48.5L26 42M43 48.5L38 42" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Cushion":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="11" stroke="currentColor" strokeWidth="1.25" />
          <rect x="20.5" y="20.5" width="23" height="23" rx="5.5" stroke="currentColor" strokeWidth="1" />
          <path d="M15.5 15.5L22.5 22.5M48.5 15.5L41.5 22.5M15.5 48.5L22.5 41.5M48.5 48.5L41.5 41.5M32 12V20.5M32 43.5V52M12 32H20.5M43.5 32H52" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Princess":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" stroke="currentColor" strokeWidth="1.25" />
          <rect x="20.5" y="20.5" width="23" height="23" stroke="currentColor" strokeWidth="1" />
          <path d="M12 12L20.5 20.5M52 12L43.5 20.5M12 52L20.5 43.5M52 52L43.5 43.5M20.5 20.5L43.5 43.5M43.5 20.5L20.5 43.5" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Emerald":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="20,9 44,9 49.5,14.5 49.5,49.5 44,55 20,55 14.5,49.5 14.5,14.5" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="24,15.5 40,15.5 43.5,19 43.5,45 40,48.5 24,48.5 20.5,45 20.5,19" stroke="currentColor" strokeWidth="0.95" />
          <rect x="25.5" y="21.5" width="13" height="21" stroke="currentColor" strokeWidth="0.85" opacity="0.75" />
          <path d="M20 9L25.5 21.5M44 9L38.5 21.5M20 55L25.5 42.5M44 55L38.5 42.5" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
    case "Pear":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 9C40 21 49 29 49 39.5C49 48.8 41.4 55.5 32 55.5C22.6 55.5 15 48.8 15 39.5C15 29 24 21 32 9Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M32 19C37 27 42 32.5 42 39.5C42 45 37.5 49.2 32 49.2C26.5 49.2 22 45 22 39.5C22 32.5 27 27 32 19Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M32 9V19M32 49.2V55.5M15 39.5H22M42 39.5H49" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Radiant":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="19.5,10 44.5,10 50,15.5 50,48.5 44.5,54 19.5,54 14,48.5 14,15.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="21.5" y="18" width="21" height="28" stroke="currentColor" strokeWidth="0.95" />
          <path d="M14 15.5L21.5 18M50 15.5L42.5 18M14 48.5L21.5 46M50 48.5L42.5 46M21.5 18L42.5 46M42.5 18L21.5 46" stroke="currentColor" strokeWidth="0.85" opacity="0.68" />
        </svg>
      );
    case "Marquise":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 8.5C42.5 19.2 46 32 32 55.5C18 32 21.5 19.2 32 8.5Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M32 18C38 25 40 32 32 46C24 32 26 25 32 18Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M32 8.5V18M32 46V55.5M22 32H42" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        </svg>
      );
    case "Asscher":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="20.5,11 43.5,11 53,20.5 53,43.5 43.5,53 20.5,53 11,43.5 11,20.5" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="24.5,18 39.5,18 46,24.5 46,39.5 39.5,46 24.5,46 18,39.5 18,24.5" stroke="currentColor" strokeWidth="0.95" />
          <rect x="24.5" y="24.5" width="15" height="15" stroke="currentColor" strokeWidth="0.85" opacity="0.75" />
          <path d="M20.5 11L24.5 24.5M43.5 11L39.5 24.5M20.5 53L24.5 39.5M43.5 53L39.5 39.5" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 53.5C32 53.5 12 40 12 24.5C12 17 17.8 12 24.2 12C28.2 12 30.8 14.2 32 16.8C33.2 14.2 35.8 12 39.8 12C46.2 12 52 17 52 24.5C52 40 32 53.5 32 53.5Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M32 45C32 45 18.5 35.8 18.5 25.2C18.5 20.6 22 18 25.5 18C28.5 18 30.8 20 32 22.4C33.2 20 35.5 18 38.5 18C42 18 45.5 20.6 45.5 25.2C45.5 35.8 32 45 32 45Z" stroke="currentColor" strokeWidth="0.95" />
          <path d="M32 22.4V53.5M18.5 25.2H12M45.5 25.2H52" stroke="currentColor" strokeWidth="0.85" opacity="0.65" />
        </svg>
      );
  }
}

function ShapeTile({
  shape,
  selected,
  onFocusShape,
}: {
  shape: (typeof LOOSE_STONE_SHAPES)[number];
  selected: boolean;
  onFocusShape: () => void;
}) {
  return (
    <Link
      href={`/diamonds?shape=${encodeURIComponent(shape.queryShape)}`}
      onMouseEnter={onFocusShape}
      onFocus={onFocusShape}
      className={cn(
        "card-luxury group shrink-0 w-[164px] sm:w-[178px] rounded-card border p-4 text-center transition-all duration-300",
        selected
          ? "border-theme-accent bg-theme-bg shadow-emerald"
          : "border-theme-border bg-theme-bg hover:border-theme-accent"
      )}
    >
      <div className="mx-auto w-24 h-24 rounded-full bg-theme-emerald facet-pattern-emerald border border-theme-accent/45 flex items-center justify-center shadow-emerald mb-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-theme-champagne-soft/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
        <DiamondCutSvg shape={shape.id} />
      </div>

      <span className="block font-serif text-lg text-theme-text group-hover:text-theme-accent-text transition-colors">
        {shape.label}
      </span>
      <span className="block text-[10px] uppercase tracking-[0.11em] text-theme-muted mt-1">
        {shape.facetNote}
      </span>
      <div
        className={cn(
          "mt-3 h-px mx-auto bg-theme-accent transition-all duration-300",
          selected ? "w-12" : "w-0 group-hover:w-12"
        )}
        aria-hidden="true"
      />
    </Link>
  );
}

export function ShapeDiscovery() {
  const { reducedMotion } = useDeviceCapability();
  const [focusedShape, setFocusedShape] = useState<string>("Emerald");
  const continuousShapes = [...LOOSE_STONE_SHAPES, ...LOOSE_STONE_SHAPES];

  return (
    <section
      id="diamond-shapes"
      aria-labelledby="shape-heading"
      className="py-section-y bg-theme-surface text-theme-text border-b border-theme-border overflow-hidden"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="slide-left">
          <EditorialSectionHeader
            number="02"
            eyebrow="Certified Loose Stones"
            headingId="shape-heading"
            title={
              <>
                Find your <em className="italic text-theme-accent-text">perfect cut</em>
              </>
            }
            subtitle="Every loose diamond silhouette is optical-graded for ideal light return, fire, and symmetry."
            action={
              <Link
                href="/diamonds"
                className="inline-flex items-center gap-1.5 text-fluid-label uppercase tracking-[0.14em] font-semibold text-theme-text hover:text-theme-accent-text transition-colors min-h-[44px]"
              >
                Browse 50,000+ Stones
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
      </div>

      {reducedMotion ? (
        <div className="max-w-container mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {LOOSE_STONE_SHAPES.map((shape) => (
            <ShapeTile
              key={shape.id}
              shape={shape}
              selected={focusedShape === shape.id}
              onFocusShape={() => setFocusedShape(shape.id)}
            />
          ))}
        </div>
      ) : (
        <div className="relative flex overflow-hidden py-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-10 bg-gradient-to-r from-theme-surface to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-10 bg-gradient-to-l from-theme-surface to-transparent"
          />

          <div
            role="list"
            aria-label="Continuous diamond shapes showcase"
            className="flex min-w-max animate-marquee items-stretch gap-5 px-4 will-change-transform hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
          >
            {continuousShapes.map((shape, idx) => (
              <div key={`${shape.id}-${idx}`} role="listitem">
                <ShapeTile
                  shape={shape}
                  selected={focusedShape === shape.id}
                  onFocusShape={() => setFocusedShape(shape.id)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
