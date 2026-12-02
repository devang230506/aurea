"use client";
import Image from "next/image";
import { Diamond } from "@/lib/data";
import { getImage } from "@/lib/images";
import { formatPrice, badgeClass, cn, type CurrencyCode } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Eye } from "lucide-react";

interface DiamondCardProps {
  diamond: Diamond;
  currency?: CurrencyCode;
  isSelected: boolean;
  onSelect: () => void;
  onViewDetails: () => void;
}

export function DiamondCard({
  diamond,
  currency = "USD",
  isSelected,
  onSelect,
  onViewDetails,
}: DiamondCardProps) {
  const savingsPct =
    diamond.compareAt > diamond.price
      ? Math.round(((diamond.compareAt - diamond.price) / diamond.compareAt) * 100)
      : 0;

  const resolved = getImage({
    id: diamond.id,
    shape: diamond.shape,
    image: diamond.image,
    alt: `${diamond.carat.toFixed(2)} Carat ${diamond.shape} ${diamond.type} Diamond`,
  });

  return (
    <article
      className={cn(
        "relative bg-card border rounded-2xl overflow-hidden transition-all duration-300 group flex flex-col",
        isSelected
          ? "border-gold ring-2 ring-gold/60 shadow-[0_12px_32px_rgba(184,150,92,0.16)]"
          : "border-line/90 hover:border-gold/50 hover:shadow-[0_14px_36px_rgba(26,26,26,0.07)]"
      )}
    >
      {/* Image Presentation */}
      <div
        onClick={onViewDetails}
        className="aspect-[4/3] relative bg-theme-emerald overflow-hidden cursor-pointer"
      >
        <Image
          src={resolved.src}
          alt={resolved.alt}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

        {diamond.badge && (
          <span
            className={cn(
              "absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-full border shadow-sm",
              badgeClass(diamond.badge)
            )}
          >
            {diamond.badge}
          </span>
        )}

        <span
          className={cn(
            "absolute top-3 right-3 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-full border",
            diamond.type === "Natural"
              ? "bg-theme-champagne-soft text-theme-accent-fg border-theme-accent"
              : "bg-theme-emerald text-theme-emerald-fg border-theme-accent/40"
          )}
        >
          {diamond.type}
        </span>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-surface/95 text-theme-text text-[11px] font-medium shadow">
            <Eye className="w-3.5 h-3.5 text-theme-accent-text" />
            Quick Inspect
          </span>
          <span className="px-2.5 py-1 rounded-full bg-theme-emerald/85 text-theme-emerald-fg text-[10px] font-medium backdrop-blur-sm">
            {diamond.returnable ? "30-Day Return" : "Final Sale"}
          </span>
        </div>
      </div>

      {/* Editorial Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark mb-1">
              {diamond.cert} Certified • {diamond.certNo}
            </p>
            <h3
              onClick={onViewDetails}
              className="font-serif text-lg font-medium text-ink leading-snug cursor-pointer hover:text-gold-dark transition-colors"
            >
              {diamond.carat.toFixed(2)} ct {diamond.shape} Brilliant
            </h3>
          </div>

          {/* Minimalist Hairline Spec Strip */}
          <div className="grid grid-cols-4 divide-x divide-line border border-line/80 rounded-xl bg-bg/60 py-2 text-center">
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-muted">Color</span>
              <span className="text-xs font-semibold text-ink">{diamond.color}</span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-muted">Clarity</span>
              <span className="text-xs font-semibold text-ink">{diamond.clarity}</span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-muted">Cut</span>
              <span className="text-xs font-semibold text-ink truncate px-1">{diamond.cut}</span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-muted">Ratio</span>
              <span className="text-xs font-semibold text-ink">{diamond.lwRatio.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-line/80">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-xl font-medium text-ink">
                {formatPrice(diamond.price, currency)}
              </span>
              {diamond.compareAt > diamond.price && (
                <span className="text-xs text-muted line-through">
                  {formatPrice(diamond.compareAt, currency)}
                </span>
              )}
            </div>
            {savingsPct > 0 && (
              <span className="text-[10px] font-semibold text-theme-accent-text bg-theme-elevated px-2.5 py-0.5 rounded-full">
                Save {savingsPct}%
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full py-2.5 whitespace-nowrap rounded-xl"
              onClick={onViewDetails}
            >
              Details
            </Button>
            <Button
              variant="primary"
              size="sm"
              className={cn(
                "w-full py-2.5 whitespace-nowrap rounded-xl",
                isSelected && "bg-gold hover:bg-gold-dark"
              )}
              onClick={onSelect}
              disabled={isSelected}
            >
              {isSelected ? "Selected ✓" : "Select Stone"}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
