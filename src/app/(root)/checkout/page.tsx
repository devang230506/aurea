"use client";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { DIAMONDS, RING_MODELS, METALS } from "@/lib/data";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { calculateRingPrice } from "@/lib/utils";

function CheckoutContent() {
  const searchParams = useSearchParams();

  const diamondId = searchParams.get("diamond");
  const modelId = searchParams.get("model");
  const variantId = searchParams.get("variant");
  const metalId = searchParams.get("metal");
  const ringSize = searchParams.get("size");

  const diamond = useMemo(() => (diamondId ? DIAMONDS.find((d) => d.id === diamondId) || null : null), [diamondId]);
  const model = useMemo(() => (modelId ? RING_MODELS.find((m) => m.id === modelId) || null : null), [modelId]);
  const variant = useMemo(() => model?.variants.find((v) => v.id === variantId) || null, [model, variantId]);
  const metal = useMemo(() => (metalId ? METALS.find((m) => m.id === metalId) || null : null), [metalId]);

  const ringPrice = calculateRingPrice(model, variantId, metal);
  const total = (diamond?.price || 0) + ringPrice;

  return (
    <CheckoutSummary
      diamond={diamond}
      model={model}
      variant={variant}
      metal={metal}
      ringSize={ringSize}
      ringPrice={ringPrice}
      total={total}
    />
  );
}

export default function CheckoutPage() {
  return (
    <section className="max-w-3xl mx-auto px-6 py-8 pb-28">
      <h1 className="font-serif text-3xl font-medium text-ink mb-8">Order Summary</h1>
      <Suspense fallback={<div className="py-12 text-ink-soft">Loading summary...</div>}>
        <CheckoutContent />
      </Suspense>
    </section>
  );
}
