"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { getCartItemUnitPrice, useCart } from "@/lib/contexts/CartContext";
import { formatPrice } from "@/lib/utils";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, subtotal, updateQuantity, remove } = useCart();

  return (
    <Sheet open={open} onClose={onClose} title={`Your Bag (${cart.reduce((s, i) => s + (i.quantity ?? 1), 0)})`} side="right">
      {cart.length === 0 ? (
        <div className="py-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bg-alt text-gold-dark">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="text-sm text-ink-soft">Your AUREA bag is currently empty.</p>
          <Link href="/diamonds" onClick={onClose} className="inline-block">
            <Button size="sm">Explore Certified Diamonds</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col h-full justify-between gap-6">
          <ul className="divide-y divide-line overflow-y-auto pr-1">
            {cart.map((item) => {
              const title =
                item.title ??
                `${item.diamond.carat.toFixed(2)} CT ${item.diamond.shape} ${item.diamond.color} ${item.diamond.clarity} ${item.diamond.type}`;
              const metalLabel =
                typeof item.ring?.metal === "string"
                  ? item.ring.metal
                  : item.ring?.metal?.name;
              const subtitle =
                item.subtitle ??
                [`${item.diamond.cert} ${item.diamond.certNo}`, metalLabel, item.ring?.ringSize ? `US ${item.ring.ringSize}` : null]
                  .filter(Boolean)
                  .join(" · ");
              const unitPrice = getCartItemUnitPrice(item);
              const qty = item.quantity ?? 1;

              return (
                <li key={item.id} className="py-4 flex items-start gap-3">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={title}
                      width={56}
                      height={56}
                      className="w-14 h-14 rounded-lg object-cover border border-line shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm font-medium text-ink truncate">{title}</p>
                    <p className="text-xs text-ink-soft mt-0.5 line-clamp-2">{subtitle}</p>
                    {item.sku && (
                      <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-muted mt-0.5">{item.sku}</p>
                    )}

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <div className="inline-flex items-center border border-line rounded-md">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty - 1)}
                          aria-label={`Decrease quantity for ${title}`}
                          className="p-1.5 text-ink-soft hover:text-ink"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-sans tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty + 1)}
                          aria-label={`Increase quantity for ${title}`}
                          className="p-1.5 text-ink-soft hover:text-ink"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="font-sans text-sm font-semibold text-ink tabular-nums">
                        {formatPrice(unitPrice * qty)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${title}`}
                    className="p-2 text-muted hover:text-red-600 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-soft">Insured Express Shipping</span>
              <span className="font-medium text-sale">Complimentary</span>
            </div>
            <div className="flex items-center justify-between font-serif text-lg font-medium text-ink">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={onClose} className="block pt-2">
              <Button className="w-full" size="lg">
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </div>
      )}
    </Sheet>
  );
}
