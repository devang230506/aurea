"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { LOOSE_STONE_SHAPES } from "@/lib/emerald-content";
import { getImage } from "@/lib/images";
import { Reveal } from "@/components/motion/Reveal";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { cn } from "@/lib/utils";

/**
 * Fallback facet linework SVG when photography fails to load.
 */
function DiamondCutSvg({ shape }: { shape: string }) {
  const cls =
    "w-14 h-14 text-theme-champagne-soft group-hover:text-theme-accent transition-transform duration-300 group-hover:scale-105";

  switch (shape) {
    case "Round":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="1.25" />
          <polygon points="32,17 42.6,21.4 47,32 42.6,42.6 32,47 21.4,42.6 17,32 21.4,21.4" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "Oval":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <ellipse cx="32" cy="32" rx="15.5" ry="23" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="32" cy="32" rx="8.8" ry="14" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "Cushion":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="11" stroke="currentColor" strokeWidth="1.25" />
          <rect x="20.5" y="20.5" width="23" height="23" rx="5.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "Princess":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" stroke="currentColor" strokeWidth="1.25" />
          <rect x="20.5" y="20.5" width="23" height="23" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "Emerald":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="20,9 44,9 49.5,14.5 49.5,49.5 44,55 20,55 14.5,49.5 14.5,14.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="25.5" y="21.5" width="13" height="21" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      );
    case "Pear":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 9C40 21 49 29 49 39.5C49 48.8 41.4 55.5 32 55.5C22.6 55.5 15 48.8 15 39.5C15 29 24 21 32 9Z" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case "Radiant":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="19.5,10 44.5,10 50,15.5 50,48.5 44.5,54 19.5,54 14,48.5 14,15.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="21.5" y="18" width="21" height="28" stroke="currentColor" strokeWidth="0.95" />
        </svg>
      );
    case "Marquise":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 8.5C42.5 19.2 46 32 32 55.5C18 32 21.5 19.2 32 8.5Z" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case "Asscher":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <polygon points="20.5,11 43.5,11 53,20.5 53,43.5 43.5,53 20.5,53 11,43.5 11,20.5" stroke="currentColor" strokeWidth="1.25" />
          <rect x="24.5" y="24.5" width="15" height="15" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={cls} aria-hidden="true">
          <path d="M32 53.5C32 53.5 12 40 12 24.5C12 17 17.8 12 24.2 12C28.2 12 30.8 14.2 32 16.8C33.2 14.2 35.8 12 39.8 12C46.2 12 52 17 52 24.5C52 40 32 53.5 32 53.5Z" stroke="currentColor" strokeWidth="1.25" />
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
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = getImage({ shape: shape.id, title: shape.label, alt: shape.alt });

  return (
    <Link
      href={`/diamonds?shape=${encodeURIComponent(shape.queryShape)}`}
      onMouseEnter={onFocusShape}
      onFocus={onFocusShape}
      title={`${shape.label} — ${shape.facetNote}`}
      className={cn(
        "card-luxury group snap-start flex flex-col items-center shrink-0 w-[160px] sm:w-[174px] rounded-xl border px-4 py-5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent",
        selected
          ? "border-theme-accent bg-theme-bg shadow-emerald"
          : "border-theme-border bg-theme-bg hover:border-theme-accent"
      )}
    >
      <div className="relative w-24 h-24 rounded-full bg-theme-emerald border border-theme-accent/55 flex items-center justify-center shadow-emerald mb-3.5 overflow-hidden">
        {imgFailed ? (
          <DiamondCutSvg shape={shape.id} />
        ) : (
          <Image
            src={resolved.src}
            alt={resolved.alt}
            width={96}
            height={96}
            loading="eager"
            sizes="96px"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>

      <span className="font-serif text-lg leading-tight text-theme-text group-hover:text-theme-accent-text transition-colors">
        {shape.label}
      </span>
      <span className="text-[11px] leading-snug tracking-[0.04em] text-theme-muted mt-1 line-clamp-2 max-w-[140px]">
        {shape.facetNote}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-2.5 h-px bg-theme-accent transition-all duration-200",
          selected ? "w-10" : "w-0 group-hover:w-10"
        )}
      />
    </Link>
  );
}

export function ShapeDiscovery({ sectionNumber = "02" }: { sectionNumber?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [focusedShape, setFocusedShape] = useState<string>("Round");

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.75, 560);
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section
      id="diamond-shapes"
      aria-labelledby="shape-heading"
      className="py-12 sm:py-16 bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="slide-left">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Certified Loose Stones"
            headingId="shape-heading"
            className="mb-7"
            title={
              <>
                Find your <em className="italic text-theme-accent-text">perfect cut</em>
              </>
            }
            subtitle="Every loose diamond silhouette is optical-graded for ideal light return, fire, and symmetry."
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Scroll shapes left"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(1)}
                  aria-label="Scroll shapes right"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <Link
                  href="/diamonds"
                  className="inline-flex items-center gap-1.5 text-fluid-label uppercase tracking-[0.14em] font-semibold text-theme-text hover:text-theme-accent-text transition-colors min-h-[44px] pl-2"
                >
                  Browse All Cuts
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            }
          />
        </Reveal>

        <div
          ref={trackRef}
          role="list"
          aria-label="Shop certified diamonds by shape"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") scrollTrack(-1);
            if (e.key === "ArrowRight") scrollTrack(1);
          }}
          className="sm:shape-scroll-mask flex items-stretch gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-px-3 py-2 px-1 sm:px-3"
        >
          {LOOSE_STONE_SHAPES.map((shape) => (
            <div key={shape.id} role="listitem" className="shrink-0">
              <ShapeTile
                shape={shape}
                selected={focusedShape === shape.id}
                onFocusShape={() => setFocusedShape(shape.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
