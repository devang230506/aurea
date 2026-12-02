"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Minus, Plus, Trash2 } from "lucide-react";
import { Diamond, RingModel, Metal } from "@/lib/data";
import { CartItem, getCartItemUnitPrice, useCart } from "@/lib/contexts/CartContext";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface CheckoutSummaryProps {
  cartItems: CartItem[];
  diamond: Diamond | null;
  model: RingModel | null;
  variant: { id: string; name: string; price: number } | null;
  metal: Metal | null;
  ringSize: string | null;
  ringPrice: number;
  total: number;
  designLabConfig?: RingDesignConfig | null;
}

const GEM_CONFETTI = [
  { x: "-52px", y: "-18px", size: "w-3 h-3" },
  { x: "56px", y: "-14px", size: "w-2.5 h-2.5" },
  { x: "-38px", y: "26px", size: "w-2 h-2" },
  { x: "44px", y: "24px", size: "w-3 h-3" },
  { x: "0px", y: "-46px", size: "w-2.5 h-2.5" },
];

export function CheckoutSummary({
  cartItems,
  diamond,
  model,
  variant,
  metal,
  ringSize,
  ringPrice,
  total,
  designLabConfig,
}: CheckoutSummaryProps) {
  const { subtotal, updateQuantity, remove, clear } = useCart();
  const [orderId, setOrderId] = useState<string | null>(null);

  if (orderId) {
    return (
      <div className="relative text-center py-16 px-6 bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg border border-theme-accent/45 rounded-card space-y-5 shadow-emerald-lg overflow-hidden">
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-theme-accent bg-theme-emerald-soft text-theme-accent shadow-gold-glow">
          <Check className="w-8 h-8" aria-hidden="true" />
          {GEM_CONFETTI.map((gem, idx) => (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              style={{ transform: `translate(${gem.x}, ${gem.y})` }}
              className={`absolute ${gem.size} text-theme-champagne-soft opacity-90 animate-pulse`}
            >
              <polygon points="8,0 16,8 8,16 0,8" />
            </svg>
          ))}
        </div>

        <span className="inline-block font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
          Commission Confirmed
        </span>
        <h2 className="font-serif text-fluid-h2 font-normal text-theme-emerald-fg">
          Thank you for entrusting <em className="italic text-theme-champagne-soft">AUREA</em>
        </h2>
        <p className="text-sm text-theme-emerald-fg/85 max-w-md mx-auto">
          Your bespoke order reference is{" "}
          <strong className="font-sans font-semibold text-theme-champagne-soft tabular-nums">{orderId}</strong>. Our concierge team has dispatched your digital dossier.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/diamonds">
            <Button variant="champagne" className="rounded-pill">Continue Exploring</Button>
          </Link>
          <Link href="/design-lab">
            <Button variant="outline" className="rounded-pill border-theme-accent/45 text-theme-emerald-fg hover:text-theme-champagne-soft">
              Return to Design Lab
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Primary Path: Render Full Shopping Bag (Custom Design Lab Rings + Diamonds)
  if (cartItems.length > 0) {
    return (
      <div className="space-y-6">
        <div className="bg-card border border-line rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-serif text-xl font-medium text-ink">
              Your Bag ({cartItems.reduce((s, i) => s + (i.quantity ?? 1), 0)} Items)
            </h2>
            <Link href="/design-lab" className="text-xs font-medium text-gold-dark hover:underline">
              + Design Another Ring
            </Link>
          </div>

          <ul className="divide-y divide-line">
            {cartItems.map((item) => {
              const title =
                item.title ??
                `${item.diamond.carat.toFixed(2)} CT ${item.diamond.shape} ${item.diamond.color} ${item.diamond.clarity} ${item.diamond.type}`;
              const metalLabel =
                typeof item.ring?.metal === "string"
                  ? item.ring.metal
                  : item.ring?.metal?.name;
              const subtitle =
                item.subtitle ??
                [
                  `${item.diamond.cert} ${item.diamond.certNo}`,
                  metalLabel,
                  item.ring?.ringSize ? `US ${item.ring.ringSize}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ");
              const imgSrc = item.image || item.diamond.image;
              const unitPrice = getCartItemUnitPrice(item);
              const qty = item.quantity ?? 1;

              return (
                <li key={item.id} className="py-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                  <div className="w-24 h-24 rounded-xl bg-bg-alt overflow-hidden shrink-0 border border-line/60 relative">
                    <Image
                      src={imgSrc}
                      alt={title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-lg font-medium text-ink">{title}</h3>
                    <p className="text-xs text-ink-soft mt-1">{subtitle}</p>
                    {item.sku && (
                      <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-muted mt-1">SKU: {item.sku}</p>
                    )}
                    {item.shipByDate && (
                      <p className="text-xs text-theme-accent mt-1">Ships by {item.shipByDate}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3">
                    <span className="font-serif text-xl font-medium text-ink tabular-nums">
                      {formatPrice(unitPrice * qty)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center border border-line rounded-md">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty - 1)}
                          aria-label={`Decrease quantity for ${title}`}
                          className="p-1.5 text-ink-soft hover:text-ink"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-sans tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty + 1)}
                          aria-label={`Increase quantity for ${title}`}
                          className="p-1.5 text-ink-soft hover:text-ink"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label={`Remove ${title}`}
                        className="p-2 text-muted hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-theme-emerald facet-pattern-emerald text-theme-emerald-fg border border-theme-accent/35 rounded-card p-6 sm:p-8 shadow-emerald">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-theme-emerald-fg/75">Subtotal</span>
              <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-theme-emerald-fg/75">Insured Express Shipping</span>
              <span className="font-medium text-theme-champagne-soft">Complimentary</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-theme-emerald-fg/75">Estimated Tax</span>
              <span className="text-theme-emerald-fg/75">Calculated at payment</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-theme-accent/25 font-serif text-2xl font-medium">
              <span>Order Total</span>
              <span className="tabular-nums text-theme-champagne-soft">{formatPrice(subtotal)}</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-theme-accent/25 flex flex-col sm:flex-row gap-3">
            <Button
              variant="champagne"
              className="flex-1 rounded-pill"
              onClick={() => {
                const ref = `AUR-${Date.now().toString(36).toUpperCase()}`;
                clear();
                setOrderId(ref);
              }}
            >
              Place Bespoke Order
            </Button>
            <Link href="/design-lab" className="flex-1">
              <Button variant="outline" className="w-full rounded-pill border-theme-accent/45 text-theme-emerald-fg hover:text-theme-champagne-soft">
                Modify in Design Lab
              </Button>
            </Link>
          </div>
          <p className="text-xs text-theme-emerald-fg/65 text-center mt-4">
            Free Shipping · 30-Day Returns · Lifetime Warranty · Made to Order (10–14 Days)
          </p>
        </div>
      </div>
    );
  }

  // Fallback Path: URL-shared Design Lab or legacy diamond/model checkout URL
  if (!diamond && !designLabConfig) {
    return (
      <div className="text-center py-16 bg-card border border-line rounded-2xl">
        <h3 className="font-serif text-xl font-medium text-ink mb-2">Your Bag Is Empty</h3>
        <p className="text-ink-soft mb-6">Select a certified diamond or configure a custom ring in the Design Lab.</p>
        <div className="flex justify-center gap-3">
          <Link href="/design-lab">
            <Button>Open Design Lab</Button>
          </Link>
          <Link href="/diamonds">
            <Button variant="secondary">Shop Diamonds</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {diamond && (
        <div className="bg-card border border-line rounded-2xl p-6">
          <h2 className="font-serif text-lg font-medium mb-4">Selected Diamond</h2>
          <div className="flex gap-4 items-center">
            <div className="w-24 h-24 rounded-xl bg-bg-alt overflow-hidden flex-shrink-0 border border-line/60 relative">
              <Image src={diamond.image} alt={diamond.shape} fill sizes="96px" className="object-cover" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif text-lg font-medium text-ink">
                {diamond.carat.toFixed(2)} CT {diamond.shape} {diamond.color} {diamond.clarity} {diamond.type}
              </h3>
              <p className="text-sm text-ink-soft mt-1">
                {diamond.cut} Cut · {diamond.cert} {diamond.certNo}
              </p>
              <p className="font-serif text-xl font-medium text-ink mt-2 tabular-nums">
                {formatPrice(diamond.price)}
              </p>
            </div>
          </div>
        </div>
      )}

      {designLabConfig ? (
        <div className="bg-card border border-line rounded-2xl p-6 space-y-2 text-sm">
          <h2 className="font-serif text-lg font-medium mb-2">Custom Setting</h2>
          <div className="flex justify-between"><span className="text-ink-soft">Head</span><span className="font-medium">{designLabConfig.head.style} ({designLabConfig.head.metal} {designLabConfig.head.metalColor ?? ""})</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Band</span><span className="font-medium">{designLabConfig.band.style} · {designLabConfig.band.widthMm}mm ({designLabConfig.band.metal} {designLabConfig.band.metalColor ?? ""})</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Ring Size</span><span className="font-medium">US {designLabConfig.ringSize}</span></div>
          <div className="flex justify-between pt-3 border-t border-line font-serif text-lg font-medium">
            <span>Setting Total</span>
            <span className="tabular-nums">{formatPrice(ringPrice)}</span>
          </div>
        </div>
      ) : (
        model &&
        metal && (
          <div className="bg-card border border-line rounded-2xl p-6">
            <h2 className="font-serif text-lg font-medium mb-4">Custom Ring</h2>
            <div className="flex justify-between text-sm">
              <span className="text-ink-soft">{model.name} · {variant?.name ?? "Standard"} · {metal.name} (Size {ringSize || "6"})</span>
              <span className="font-medium tabular-nums">{formatPrice(ringPrice)}</span>
            </div>
          </div>
        )
      )}

      <div className="bg-theme-emerald facet-pattern-emerald text-theme-emerald-fg border border-theme-accent/35 rounded-card p-6 flex items-center justify-between shadow-emerald">
        <span className="font-serif text-xl">Total</span>
        <span className="font-serif text-2xl text-theme-champagne-soft tabular-nums">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
