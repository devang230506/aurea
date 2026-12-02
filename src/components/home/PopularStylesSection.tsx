"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Eye, Heart, ShoppingBag, Sparkles, X } from "lucide-react";
import { POPULAR_STYLES, PopularStyleItem } from "@/lib/home-data";
import { DIAMONDS } from "@/lib/data";
import { useCart } from "@/lib/contexts/CartContext";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ProductViewer3D } from "@/components/product-viewer-3d/ProductViewer3D";
import { resolveProductManifestEntry } from "@/lib/viewer-3d/manifest";

const CARD_METALS = [
  { id: "18K Yellow Gold", short: "18K YG", swatch: "#d4af37" },
  { id: "Platinum 950", short: "PT 950", swatch: "#e5e7eb" },
  { id: "18K Rose Gold", short: "18K RG", swatch: "#e8b49a" },
] as const;

function StyleCard({
  item,
  isSaved,
  isBursting,
  justAdded,
  onToggleWishlist,
  onQuickAdd,
  onQuickView,
}: {
  item: PopularStyleItem;
  isSaved: boolean;
  isBursting: boolean;
  justAdded: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (item: PopularStyleItem, metalLabel: string) => void;
  onQuickView: (item: PopularStyleItem) => void;
}) {
  const spotRef = useRef<HTMLDivElement>(null);
  const [selectedMetal, setSelectedMetal] = useState<string>(CARD_METALS[0].id);

  return (
    <TiltCard maxTilt={4} className="h-full rounded-card">
      <article
        onMouseMove={(e) => {
          const el = spotRef.current;
          if (!el) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          el.style.opacity = "0.35";
          el.style.background = `radial-gradient(circle 120px at ${x}% ${y}%, rgba(232,217,181,0.85), transparent 70%)`;
        }}
        onMouseLeave={() => {
          if (spotRef.current) spotRef.current.style.opacity = "0";
        }}
        className="card-luxury group relative flex flex-col h-full rounded-card border border-theme-border bg-theme-bg overflow-hidden hover:border-theme-accent shadow-emerald"
      >
        <div className="relative aspect-square overflow-hidden bg-theme-elevated">
          <Image
            src={item.image}
            alt={item.alt || item.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:opacity-0"
          />
          <Image
            src={item.hoverImage}
            alt={`${item.name} alternate studio view`}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 scale-100 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:scale-105"
          />

          <div
            ref={spotRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-10 mix-blend-screen"
          />

          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
            <span className="rounded-pill bg-theme-sale px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-theme-emerald-fg">
              {item.discountPercent}% OFF
            </span>
            <span className="rounded-pill bg-theme-emerald/85 backdrop-blur-sm border border-theme-accent/40 px-2.5 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.12em] text-theme-champagne-soft">
              Ready to ship
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleWishlist(item.id)}
            aria-label={isSaved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            aria-pressed={isSaved}
            className="absolute top-2.5 right-2.5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-theme-overlay backdrop-blur-sm border border-theme-border text-theme-text hover:border-theme-accent hover:text-theme-accent transition-colors"
          >
            {isBursting && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-theme-accent animate-ping"
              />
            )}
            <Heart className={cn("w-4 h-4 transition-transform", isSaved && "fill-theme-sale text-theme-sale scale-110")} />
          </button>

          {/* Slide-Up Quick Add & 360 Studio Actions */}
          <div className="absolute inset-x-3 bottom-3 z-20 flex gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
            <button
              type="button"
              onClick={() => onQuickAdd(item, selectedMetal)}
              className="btn-luxury-sheen flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-pill bg-theme-accent px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-theme-accent-fg shadow-emerald hover:bg-theme-champagne-soft transition-colors"
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Quick Add</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onQuickView(item)}
              aria-label={`Open 360 view for ${item.name}`}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-pill bg-theme-emerald/90 backdrop-blur-sm border border-theme-accent/40 text-theme-emerald-fg hover:text-theme-accent transition-colors"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
              {item.category}
            </span>
            <div className="flex items-center -mr-2" role="group" aria-label="Metal finishes">
              {CARD_METALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  title={m.id}
                  aria-label={`Select ${m.id}`}
                  aria-pressed={selectedMetal === m.id}
                  onClick={() => setSelectedMetal(m.id)}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full cursor-pointer focus-visible:ring-2 focus-visible:ring-theme-accent"
                >
                  <span
                    className={cn(
                      "block h-3.5 w-3.5 rounded-full border transition-transform",
                      selectedMetal === m.id
                        ? "border-theme-accent ring-1 ring-theme-accent scale-110"
                        : "border-theme-border opacity-75 hover:opacity-100"
                    )}
                    style={{ backgroundColor: m.swatch }}
                  />
                </button>
              ))}
            </div>
          </div>

          <Link href={item.href} className="mt-1.5">
            <h3 className="font-serif text-lg leading-snug text-theme-text line-clamp-2 group-hover:text-theme-accent-text transition-colors">
              {item.name}
            </h3>
          </Link>
          <p className="text-xs text-theme-muted mt-1">{item.specs}</p>

          <div className="mt-auto pt-3 flex items-baseline justify-between gap-2 border-t border-theme-border/60">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-medium text-theme-text tabular-nums">
                {formatPrice(item.salePrice)}
              </span>
              <span className="font-sans text-xs text-theme-muted line-through tabular-nums">
                {formatPrice(item.originalPrice)}
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-[0.1em] text-theme-muted">
              Free Resize
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

export function PopularStylesSection({ sectionNumber = "03" }: { sectionNumber?: string }) {
  const { add, openDrawer } = useCart();
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [quickViewItem, setQuickViewItem] = useState<PopularStyleItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [mobileStackIdx, setMobileStackIdx] = useState(0);

  const railRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const didDrag = useRef(false);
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

  const handleQuickAdd = (item: PopularStyleItem, metalLabel: string) => {
    const fallbackDiamond = DIAMONDS[0];
    add({
      id: `style-${item.id}-${metalLabel}`,
      sku: `AUREA-${item.id.toUpperCase()}`,
      type: "custom-ring",
      title: item.name,
      subtitle: `${metalLabel} · ${item.specs}`,
      image: item.image,
      unitPrice: item.salePrice,
      quantity: 1,
      diamond: fallbackDiamond,
      ring: {
        metal: metalLabel,
        price: item.salePrice,
        ringSize: "6",
      },
    });
    setAddedId(item.id);
    openDrawer();
    window.setTimeout(() => setAddedId(null), 1800);
  };

  const quickViewViewerData = useMemo(() => {
    if (!quickViewItem) return null;
    const manifestEntry = resolveProductManifestEntry(
      quickViewItem.id,
      quickViewItem.name,
      quickViewItem.image
    );
    return {
      poster: quickViewItem.image,
      fallbackFrames: [
        quickViewItem.image,
        quickViewItem.hoverImage,
        ...manifestEntry.frames.slice(0, 4),
      ],
      modelUrl: manifestEntry.modelUrl,
      hotspots: manifestEntry.hotspots,
    };
  }, [quickViewItem]);

  const currentMobileCard = visibleItems[mobileStackIdx % Math.max(1, visibleItems.length)];

  return (
    <section
      id="editorial-carousel"
      aria-labelledby="editorial-carousel-heading"
      className="py-section-y bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <Reveal variant="clip-wipe">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Atelier Edit"
            headingId="editorial-carousel-heading"
            title={
              <>
                Most-loved <em className="italic text-theme-accent-text">signatures</em>
              </>
            }
            subtitle="Ready-to-ship icons and fine diamond jewellery — select your metal or inspect 360° craft."
            action={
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
                      "min-h-[40px] rounded-pill border px-4 py-1.5 text-xs font-medium transition-colors",
                      activeFilter === filter
                        ? "bg-theme-emerald text-theme-emerald-fg border-theme-accent font-semibold shadow-emerald"
                        : "bg-theme-bg text-theme-soft border-theme-border hover:border-theme-accent hover:text-theme-text"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            }
          />
        </Reveal>

        {/* Mobile Card Stack */}
        {currentMobileCard && (
          <div className="md:hidden space-y-4">
            <StyleCard
              item={currentMobileCard}
              isSaved={Boolean(wishlist[currentMobileCard.id])}
              isBursting={burstId === currentMobileCard.id}
              justAdded={addedId === currentMobileCard.id}
              onToggleWishlist={toggleWishlist}
              onQuickAdd={handleQuickAdd}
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
                className="flex h-12 w-12 items-center justify-center rounded-full bg-theme-accent text-theme-accent-fg shadow-emerald"
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Desktop Draggable Carousel */}
        <div className="hidden md:block relative">
          <div className="flex justify-end gap-2 mb-5">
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
              didDrag.current = false;
              startX.current = e.pageX - el.offsetLeft;
              scrollStart.current = el.scrollLeft;
            }}
            onMouseMove={(e) => {
              const el = railRef.current;
              if (!dragging.current || !el) return;
              const dx = e.pageX - el.offsetLeft - startX.current;
              if (Math.abs(dx) > 6) didDrag.current = true;
              e.preventDefault();
              el.scrollLeft = scrollStart.current - dx * 1.3;
            }}
            onMouseUp={() => {
              dragging.current = false;
            }}
            onMouseLeave={() => {
              dragging.current = false;
            }}
            onClickCapture={(e) => {
              if (didDrag.current) {
                e.preventDefault();
                e.stopPropagation();
                didDrag.current = false;
              }
            }}
            className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 cursor-grab active:cursor-grabbing"
          >
            {visibleItems.map((item) => (
              <div key={item.id} className="w-[276px] lg:w-[296px] shrink-0 snap-start">
                <StyleCard
                  item={item}
                  isSaved={Boolean(wishlist[item.id])}
                  isBursting={burstId === item.id}
                  justAdded={addedId === item.id}
                  onToggleWishlist={toggleWishlist}
                  onQuickAdd={handleQuickAdd}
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
        {quickViewItem && quickViewViewerData && (
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <ProductViewer3D
              compact
              activation="intent"
              productName={quickViewItem.name}
              productSlug={quickViewItem.id}
              altText={`${quickViewItem.name} interactive 3D ring quick view`}
              poster={quickViewViewerData.poster}
              fallbackFrames={quickViewViewerData.fallbackFrames}
              modelUrl={quickViewViewerData.modelUrl}
              hotspots={quickViewViewerData.hotspots}
            />
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-theme-elevated border border-theme-accent/35 px-3 py-1 text-xs font-semibold text-theme-accent-text">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Save {quickViewItem.discountPercent}% vs. Traditional Retail
              </span>
              <p className="text-sm text-theme-soft">{quickViewItem.specs}</p>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-2xl font-medium text-theme-text tabular-nums">
                  {formatPrice(quickViewItem.salePrice)}
                </span>
                <span className="text-sm text-theme-muted line-through tabular-nums">
                  {formatPrice(quickViewItem.originalPrice)}
                </span>
              </div>
              <div className="flex flex-col gap-2.5 pt-2">
                <Link href={quickViewItem.href} onClick={() => setQuickViewItem(null)}>
                  <Button className="w-full rounded-pill">Customize in Design Lab</Button>
                </Link>
                <Link href="/diamonds" onClick={() => setQuickViewItem(null)}>
                  <Button variant="secondary" className="w-full rounded-pill">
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
