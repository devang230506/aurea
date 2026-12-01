"use client";
import Link from "next/link";
import { Diamond, RingModel, Metal } from "@/lib/data";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface CheckoutSummaryProps {
  diamond: Diamond | null;
  model: RingModel | null;
  variant: { id: string; name: string; price: number } | null;
  metal: Metal | null;
  ringSize: string | null;
  ringPrice: number;
  total: number;
}

export function CheckoutSummary({
  diamond,
  model,
  variant,
  metal,
  ringSize,
  ringPrice,
  total,
}: CheckoutSummaryProps) {
  if (!diamond) {
    return (
      <div className="text-center py-16 bg-card border border-line rounded-2xl">
        <h3 className="font-serif text-xl font-medium text-ink mb-2">No Order Started</h3>
        <p className="text-ink-soft mb-6">Select a diamond first to begin your order.</p>
        <Link href="/diamonds">
          <Button>Shop Diamonds</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-card border border-line rounded-2xl p-6">
        <h2 className="font-serif text-lg font-medium mb-4">Selected Diamond</h2>
        <div className="flex gap-4 items-center">
          <div className="w-24 h-24 rounded-xl bg-bg-alt bg-diamond-placeholder overflow-hidden flex-shrink-0 border border-line/60">
            <img src={diamond.image} alt={diamond.shape} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <h3 className="font-serif text-lg font-medium text-ink">
              {diamond.carat.toFixed(2)} ct {diamond.shape} {diamond.type === "Lab-Grown" ? "Lab" : ""} Diamond
            </h3>
            <p className="text-sm text-ink-soft mt-1">
              {diamond.color} Color • {diamond.clarity} Clarity • {diamond.cut} Cut • {diamond.cert} Certified
            </p>
            <p className="font-serif text-xl font-medium text-ink mt-2">{formatPrice(diamond.price)}</p>
          </div>
        </div>
      </div>

      {model && metal && (
        <div className="bg-card border border-line rounded-2xl p-6">
          <h2 className="font-serif text-lg font-medium mb-4">Custom Ring</h2>
          <div className="flex gap-4 items-center mb-4">
            <div className="w-20 h-20 rounded-xl bg-ring-placeholder overflow-hidden flex-shrink-0 border border-line/60">
              <img src={model.image} alt={model.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Model</span>
                <span className="font-medium text-ink">{model.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Variant</span>
                <span className="font-medium text-ink">{variant ? variant.name : "Standard"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Metal</span>
                <span className="font-medium text-ink">{metal.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Size</span>
                <span className="font-medium text-ink">{ringSize || "6"}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between pt-3 border-t border-line font-serif text-lg font-medium text-ink">
            <span>Ring Total</span>
            <span>{formatPrice(ringPrice)}</span>
          </div>
        </div>
      )}

      <div className="bg-ink text-white rounded-2xl p-6">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-white/70">Diamond</span>
            <span className="font-medium">{formatPrice(diamond.price)}</span>
          </div>
          {model && metal && (
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Ring</span>
              <span className="font-medium">{formatPrice(ringPrice)}</span>
            </div>
          )}
          <div className="flex justify-between pt-3 border-t border-white/10 font-serif text-2xl font-medium">
            <span>Order Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
          <Button
            className="flex-1 bg-white text-ink hover:bg-white/90"
            onClick={() => alert("Order confirmed! Thank you for choosing AUREA.")}
          >
            Proceed to Secure Checkout
          </Button>
          <Link href={`/design-lab?diamond=${diamond.id}`} className="flex-1">
            <Button variant="outline" className="w-full bg-transparent text-white border-white/30 hover:bg-white/10">
              Modify Design
            </Button>
          </Link>
        </div>
        <p className="text-xs text-white/50 text-center mt-4">
          Free Shipping • 30-Day Returns • Lifetime Warranty • Made to Order (10–14 Days)
        </p>
      </div>
    </div>
  );
}
