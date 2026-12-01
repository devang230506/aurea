"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Heart, Sparkles, X } from "lucide-react";
import { POPULAR_STYLES, PopularStyleItem } from "@/lib/home-data";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { Product360Config } from "@/components/product-360/types";

const Product360Viewer = dynamic(
  () => import("@/components/product-360/Product360Viewer").then((m) => m.Product360Viewer),
  { ssr: false }
);

function StyleCard({
  item,
  isSaved,
  isBursting,
  onToggleWishlist,
  onQuickView,
}: {
  item: PopularStyleItem;
  isSaved: boolean;
  isBursting: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickView: (item: PopularStyleItem) => void;
}) {
  const spotRef = useRef<HTMLDivElement>(null);

  return (
    <TiltCard maxTilt={4} className="h-full">
      <article
        onMouseMove={(e) => {
          const el = spotRef.current;
          if (!el) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          el.style.opacity = "0.35";
          el.style.background = `radial-gradient(circle 110px at ${x}% ${y}%, rgba(255,248,220,0.85), transparent 70%)`;
        }}
        onMouseLeave={() => {
          if (spotRef.current) spotRef.current.style.opacity = "0";
        }}
        className="group relative flex flex-col h-full rounded-card border border-theme-border bg-theme-surface overflow-hidden transition-all duration-300 hover:border-theme-accent hover:shadow-xl"
      >
        <div className="relative aspect-square overflow-hidden bg-theme-elevated">
          <Image
            src={item.image}
            alt={item.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
          />
          <Image
            src={item.hoverImage}
            alt={`${item.name} alternate angle`}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 scale-100 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
          />

          <div
            ref={spotRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-10 mix-blend-screen"
          />

          <span className="absolute top-2.5 left-2.5 z-10 rounded-chip bg-theme-sale px-2.5 py-0.5 font-sans text-fluid-label font-semibold uppercase tracking-[0.08em] text-white">
            {item.discountPercent}% OFF
          </span>

          <button
            type="button"
            onClick={() => onToggleWishlist(item.id)}
            aria-label={isSaved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            aria-pressed={isSaved}
            className="absolute top-2 right-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-theme-overlay backdrop-blur-sm border border-theme-border text-theme-text hover:text-theme-accent transition-colors"
          >
            {isBursting && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-theme-accent animate-ping"
              />
            )}
            <Heart className={cn("w-4 h-4 transition-transform", isSaved && "fill-red-500 text-red-500 scale-110")} />
          </button>

          <div className="absolute inset-x-3 bottom-3 z-20 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-200">
            <button
              type="button"
              onClick={() => onQuickView(item)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-btn bg-theme-accent px-3 py-2 text-xs font-semibold text-theme-accent-fg hover:opacity-90 transition-opacity"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick View</span>
            </button>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
            {item.category}
          </span>
          <Link href={item.href} className="mt-1">
            <h3 className="text-sm font-medium text-theme-text line-clamp-2 group-hover:text-theme-accent transition-colors">
              {item.name}
            </h3>
          </Link>
          <p className="text-xs text-theme-muted mt-1">{item.specs}</p>

          <div className="mt-auto pt-3 flex items-baseline gap-2">
            <span className="font-sans text-base font-semibold text-theme-text tabular-nums">
              {formatPrice(item.salePrice)}
            </span>
            <span className="font-sans text-xs text-theme-muted line-through tabular-nums">
              {formatPrice(item.originalPrice)}
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

export function PopularStylesSection() {
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [quickViewItem, setQuickViewItem] = useState<PopularStyleItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [mobileStackIdx, setMobileStackIdx] = useState(0);

  const railRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const startX = useRef(0);
  const scrollStart = useRef(0);

  const filters = ["All", "Engagement", "Wedding", "Earrings", "Bracelets", "Necklaces"];
  const visibleItems =
    activeFilter === "All"
      ? POPULAR_STYLES
      : POPULAR_STYLES.filter((item) => item.category === activeFilter);

  const toggleWishlist = (id: string) => {
    const next = !wishlist[id];
    setWishlist((prev) => ({ ...prev, [id]: next }));
    if (next) {
      setBurstId(id);
      setTimeout(() => setBurstId(null), 500);
    }
  };

  // Real product studio angle sequence
  const quickView360Config: Product360Config | null = useMemo(() => {
    if (!quickViewItem) return null;
    const baseFrames = [
      quickViewItem.image,
      quickViewItem.hoverImage,
      quickViewItem.image,
      quickViewItem.hoverImage,
      quickViewItem.image,
      quickViewItem.hoverImage,
      quickViewItem.image,
      quickViewItem.hoverImage,
    ];
    return {
      src: { type: "sequence", frames: baseFrames },
      poster: quickViewItem.image,
      height: 320,
      autoRotate: false,
      enableZoom: true,
      enablePan: false,
    };
  }, [quickViewItem]);

  const currentMobileCard = visibleItems[mobileStackIdx % Math.max(1, visibleItems.length)];

  return (
    <section
      id="popular-styles"
      aria-labelledby="popular-styles-heading"
      className="py-section-y bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <Reveal variant="slide-left">
            <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
              Curated Signatures
            </span>
            <h2 id="popular-styles-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
              Popular <em className="italic text-theme-accent">styles</em>
            </h2>
            <p className="text-sm text-theme-soft mt-2">
              24 bestselling settings and fine diamond pieces — drag to browse, or tap for 360° view.
            </p>
          </Reveal>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter popular styles">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => {
                  setActiveFilter(filter);
                  setMobileStackIdx(0);
                }}
                className={cn(
                  "min-h-[44px] rounded-chip border px-4 py-2 text-xs font-medium transition-colors",
                  activeFilter === filter
                    ? "bg-theme-accent text-theme-accent-fg border-theme-accent font-semibold"
                    : "bg-theme-bg text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Card Stack */}
        {currentMobileCard && (
          <div className="md:hidden space-y-4">
            <StyleCard
              item={currentMobileCard}
              isSaved={Boolean(wishlist[currentMobileCard.id])}
              isBursting={burstId === currentMobileCard.id}
              onToggleWishlist={toggleWishlist}
              onQuickView={setQuickViewItem}
            />
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Skip style"
                onClick={() => setMobileStackIdx((i) => (i + 1) % visibleItems.length)}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="font-sans text-xs text-theme-muted tabular-nums">
                {(mobileStackIdx % visibleItems.length) + 1} / {visibleItems.length}
              </span>
              <button
                type="button"
                aria-label="Save style and next"
                onClick={() => {
                  toggleWishlist(currentMobileCard.id);
                  setMobileStackIdx((i) => (i + 1) % visibleItems.length);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-theme-accent text-theme-accent-fg"
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Desktop Draggable Carousel */}
        <div className="hidden md:block relative">
          <div className="flex justify-end gap-2 mb-4">
            <button
              type="button"
              aria-label="Scroll styles left"
              onClick={() => railRef.current?.scrollBy({ left: -340, behavior: "smooth" })}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent hover:text-theme-accent transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Scroll styles right"
              onClick={() => railRef.current?.scrollBy({ left: 340, behavior: "smooth" })}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent hover:text-theme-accent transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={railRef}
            data-cursor="drag"
            onMouseDown={(e) => {
              const el = railRef.current;
              if (!el) return;
              dragging.current = true;
              startX.current = e.pageX - el.offsetLeft;
              scrollStart.current = el.scrollLeft;
            }}
            onMouseMove={(e) => {
              const el = railRef.current;
              if (!dragging.current || !el) return;
              e.preventDefault();
              el.scrollLeft = scrollStart.current - (e.pageX - el.offsetLeft - startX.current) * 1.3;
            }}
            onMouseUp={() => {
              dragging.current = false;
            }}
            onMouseLeave={() => {
              dragging.current = false;
            }}
            className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 cursor-grab active:cursor-grabbing"
          >
            {visibleItems.map((item) => (
              <div key={item.id} className="w-[270px] lg:w-[290px] shrink-0 snap-start">
                <StyleCard
                  item={item}
                  isSaved={Boolean(wishlist[item.id])}
                  isBursting={burstId === item.id}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={setQuickViewItem}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog
        open={Boolean(quickViewItem)}
        onClose={() => setQuickViewItem(null)}
        title={quickViewItem?.name ?? "360° Style Quick View"}
      >
        {quickViewItem && quickView360Config && (
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <Product360Viewer config={quickView360Config} />
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-chip bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-sale">
                <Sparkles className="w-3.5 h-3.5" />
                Save {quickViewItem.discountPercent}% vs. Retail
              </span>
              <p className="text-sm text-ink-soft">{quickViewItem.specs}</p>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-2xl font-medium text-ink tabular-nums">
                  {formatPrice(quickViewItem.salePrice)}
                </span>
                <span className="text-sm text-muted line-through tabular-nums">
                  {formatPrice(quickViewItem.originalPrice)}
                </span>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Link href={quickViewItem.href} onClick={() => setQuickViewItem(null)}>
                  <Button className="w-full">Customize in Design Lab</Button>
                </Link>
                <Link href="/diamonds" onClick={() => setQuickViewItem(null)}>
                  <Button variant="secondary" className="w-full">
                    Browse Matching Diamonds
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </section>
  );
}
