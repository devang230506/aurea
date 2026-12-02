"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { DIAMONDS, RING_MODELS, METALS } from "@/lib/data";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { calculateRingPrice } from "@/lib/utils";
import { useCart } from "@/lib/contexts/CartContext";
import { decodeConfigFromParams } from "@/lib/design-lab/schema";
import { calculateDesignPricing } from "@/lib/design-lab/pricing";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { cart } = useCart();

  const diamondId = searchParams.get("diamond");
  const modelId = searchParams.get("model");
  const variantId = searchParams.get("variant");
  const metalId = searchParams.get("metal");
  const ringSize = searchParams.get("size") ?? searchParams.get("sz");
  const hasDesignLabParams = Boolean(searchParams.get("hs") || searchParams.get("bs"));

  const diamond = useMemo(() => (diamondId ? DIAMONDS.find((d) => d.id === diamondId) || null : null), [diamondId]);
  const model = useMemo(() => (modelId ? RING_MODELS.find((m) => m.id === modelId) || null : null), [modelId]);
  const variant = useMemo(() => model?.variants.find((v) => v.id === variantId) || null, [model, variantId]);
  const metal = useMemo(() => (metalId ? METALS.find((m) => m.id === metalId) || null : null), [metalId]);

  const designLabFallback = useMemo(() => {
    if (!hasDesignLabParams) return null;
    const cfg = decodeConfigFromParams(searchParams);
    const pricing = calculateDesignPricing(cfg);
    return { cfg, pricing };
  }, [hasDesignLabParams, searchParams]);

  const ringPrice = designLabFallback
    ? designLabFallback.pricing.settingPrice
    : calculateRingPrice(model, variantId, metal);
  const total = (diamond?.price || 0) + ringPrice;

  return (
    <CheckoutSummary
      cartItems={cart}
      diamond={diamond}
      model={model}
      variant={variant}
      metal={metal}
      ringSize={ringSize}
      ringPrice={ringPrice}
      total={total}
      designLabConfig={designLabFallback?.cfg ?? null}
    />
  );
}

export default function CheckoutPage() {
  return (
    <section className="max-w-3xl mx-auto px-6 py-8 pb-28">
      <Breadcrumbs items={[{ label: "Checkout & Bag" }]} />
      <h1 className="font-serif text-3xl font-medium text-ink mb-8">Order Summary</h1>
      <Suspense fallback={<div className="py-12 text-ink-soft">Loading summary...</div>}>
        <CheckoutContent />
      </Suspense>
    </section>
  );
}
