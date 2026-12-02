"use client";
import { useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { useMemo } from "react";
import { formatPrice, calculateRingPrice } from "@/lib/utils";
import { DIAMONDS, RING_MODELS, METALS } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { ChevronRight } from "lucide-react";

export function PriceBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedDiamondId = searchParams.get("diamond");
  const ringModelId = searchParams.get("model");
  const variantId = searchParams.get("variant");
  const metalId = searchParams.get("metal");

  const diamond = useMemo(() => DIAMONDS.find((d) => d.id === selectedDiamondId), [selectedDiamondId]);
  const model = useMemo(() => RING_MODELS.find((m) => m.id === ringModelId), [ringModelId]);
  const metal = useMemo(() => METALS.find((m) => m.id === metalId), [metalId]);

  const isVisibleRoute = pathname === "/checkout" || (pathname === "/diamonds" && !!diamond);
  if (!isVisibleRoute) return null;
  if (!diamond && pathname === "/checkout") return null;

  const diamondPrice = diamond?.price || 0;
  const ringPrice = calculateRingPrice(model, variantId, metal);
  const total = diamondPrice + ringPrice;
  const hasDiamond = !!diamond;

  const query = searchParams.toString();
  const targetHref =
    pathname === "/diamonds" && diamond
      ? `/design-lab?diamond=${diamond.id}&step=2`
      : query
      ? `/checkout?${query}`
      : "/checkout";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-theme-surface/95 text-theme-text backdrop-blur-sm border-t border-theme-border shadow-xl animate-slide-up">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 text-sm">
            {hasDiamond && (
              <div className="flex items-center gap-3">
                <span className="text-ink-soft">Diamond</span>
                <span className="font-serif text-lg font-medium text-ink">{formatPrice(diamondPrice)}</span>
              </div>
            )}
            {model && metal && (
              <div className="flex items-center gap-3">
                <span className="text-ink-soft">Ring</span>
                <span className="font-serif text-lg font-medium text-ink">{formatPrice(ringPrice)}</span>
              </div>
            )}
            {!hasDiamond && <span className="text-ink-soft">Select a diamond to begin</span>}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-3 flex-1 sm:flex-none">
              <span className="text-sm text-ink-soft">Total</span>
              <span className="font-serif text-2xl font-medium text-ink">{formatPrice(total)}</span>
            </div>
            <Link href={targetHref} className="w-full sm:w-auto">
              <Button size="lg" disabled={!hasDiamond} className="w-full sm:w-auto">
                {pathname === "/diamonds" && hasDiamond
                  ? "Customize Ring"
                  : hasDiamond
                  ? "Proceed to Checkout"
                  : "Select Diamond First"}
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
