"use client";
import { useState, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Diamond, RingModel, Metal, RING_MODELS, METALS, RING_SIZES } from "@/lib/data";
import { RingPreview } from "./RingPreview";
import { OptionGrid } from "./OptionGrid";
import { Stepper } from "./Stepper";
import { Button } from "@/components/ui/Button";
import { formatPrice, calculateRingPrice, cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/lib/contexts/CartContext";

const STEPS = [
  { id: 1, label: "Diamond", title: "Diamond", subtitle: "Your selected center stone" },
  { id: 2, label: "Size", title: "Ring Size", subtitle: "Find your perfect fit" },
  { id: 3, label: "Model", title: "Ring Model", subtitle: "Choose your setting style" },
  { id: 4, label: "Variant", title: "Ring Variant", subtitle: "Refine the design details" },
  { id: 5, label: "Metal", title: "Metal & Color", subtitle: "Select your precious metal" },
  { id: 6, label: "Review", title: "Final Summary", subtitle: "Review your complete design" },
];

export function DesignLab({ initialDiamond }: { initialDiamond: Diamond | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { add } = useCart();

  const [diamond] = useState<Diamond | null>(initialDiamond);
  const [step, setStep] = useState<number>(() => Number(searchParams.get("step")) || (initialDiamond ? 2 : 1));
  const [ringSize, setRingSize] = useState<string | null>(() => searchParams.get("size"));
  const [ringModelId, setRingModelId] = useState<string | null>(() => searchParams.get("model"));
  const [ringVariantId, setRingVariantId] = useState<string | null>(() => searchParams.get("variant"));
  const [metalId, setMetalId] = useState<string | null>(() => searchParams.get("metal"));

  const updateUrl = (params: Record<string, string | null>) => {
    const sp = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    router.push(`/design-lab?${sp.toString()}`, { scroll: false });
  };

  const handleNext = (nextStep: number) => {
    if (nextStep === 3 && !ringSize) return;
    if (nextStep === 4 && !ringModelId) return;
    if (nextStep === 5 && !ringVariantId) return;
    if (nextStep === 6 && !metalId) return;
    setStep(nextStep);
    updateUrl({ step: String(nextStep) });
  };

  const handleBack = (prevStep: number) => {
    setStep(prevStep);
    updateUrl({ step: String(prevStep) });
  };

  const selectModel = (id: string) => {
    setRingModelId(id);
    setRingVariantId(null);
    setStep(4);
    updateUrl({ model: id, variant: null, step: "4" });
  };

  const selectVariant = (id: string) => {
    setRingVariantId(id);
    setStep(5);
    updateUrl({ variant: id, step: "5" });
  };

  const selectMetal = (id: string) => {
    setMetalId(id);
    setStep(6);
    updateUrl({ metal: id, step: "6" });
  };

  const completeDesign = () => {
    setStep(6);
    updateUrl({ step: "6" });
  };

  const changeDiamond = () => {
    router.push("/diamonds", { scroll: false });
  };

  const model = useMemo(() => RING_MODELS.find((m) => m.id === ringModelId) || null, [ringModelId]);
  const variant = useMemo(() => model?.variants.find((v) => v.id === ringVariantId) || null, [model, ringVariantId]);
  const metal = useMemo(() => METALS.find((m) => m.id === metalId) || null, [metalId]);
  const ringPrice = calculateRingPrice(model, ringVariantId, metal);
  const totalPrice = (diamond?.price || 0) + ringPrice;

  const renderModel = (m: RingModel) => (
    <img src={m.image} alt={m.name} loading="lazy" className="w-full h-full object-cover" />
  );

  const renderVariant = (v: { id: string; name: string; price: number }) => (
    <svg width="50" height="50" viewBox="0 0 100 100" fill="none" className="text-ink-soft">
      <circle cx="50" cy="70" r="20" stroke="currentColor" strokeWidth="3" fill="none" />
      <circle cx="50" cy="30" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
      {v.id.includes("4") && (
        <path d="M50 16 L50 22 M36 30 L42 30 M64 30 L58 30 M50 44 L50 38" stroke="currentColor" strokeWidth="2" />
      )}
    </svg>
  );

  const renderMetal = (m: Metal) => <div className={cn("w-full h-full rounded-lg", m.cls)} />;

  const renderStepContent = () => {
    const s = STEPS[step - 1];
    if (!s) return null;

    return (
      <div className="animate-slide-up space-y-6">
        <Stepper steps={STEPS} currentStep={step} onStepClick={(target) => handleBack(target)} />
        <div>
          <h2 className="font-serif text-2xl font-medium text-ink">{s.title}</h2>
          <p className="text-ink-soft mt-1">
            {s.subtitle}
            {model && step === 4 && ` • ${model.name}`}
          </p>
        </div>

        {step === 1 && (
          <div>
            {diamond ? (
              <div className="p-4 bg-bg-alt rounded-xl border border-line">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg bg-bg-alt bg-diamond-placeholder overflow-hidden flex-shrink-0 border border-line/60">
                    <img src={diamond.image} alt={diamond.shape} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-lg font-medium text-ink">
                      {diamond.carat.toFixed(2)} ct {diamond.shape} {diamond.type === "Lab-Grown" ? "Lab" : ""} Diamond
                    </h3>
                    <p className="text-sm text-ink-soft mt-1">
                      {diamond.color} Color • {diamond.clarity} Clarity • {diamond.cut} Cut • {diamond.cert} Certified
                    </p>
                    <p className="font-serif text-lg font-medium text-ink mt-2">{formatPrice(diamond.price)}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="mt-3" onClick={changeDiamond}>
                  Change Diamond
                </Button>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-ink-soft mb-4">No diamond selected</p>
                <Button onClick={changeDiamond} variant="outline">
                  Select Diamond
                </Button>
              </div>
            )}
            {diamond && (
              <Button className="w-full mt-6" onClick={() => handleNext(2)}>
                Continue <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex flex-wrap gap-2" role="radiogroup">
              {RING_SIZES.map((sz) => (
                <Button
                  key={sz}
                  variant={ringSize === sz ? "primary" : "outline"}
                  size="sm"
                  className="h-10 px-3"
                  onClick={() => {
                    setRingSize(sz);
                    updateUrl({ size: sz });
                  }}
                >
                  {sz}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted pt-2 border-t border-line mt-4">
              <span className="text-ink-soft">Free Resizing Within 30 Days</span>
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => handleBack(1)}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              {ringSize && (
                <Button className="flex-1" onClick={() => handleNext(3)}>
                  Continue <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <OptionGrid
              options={RING_MODELS.map((m) => ({ ...m, price: m.basePrice }))}
              selectedId={ringModelId}
              onSelect={selectModel}
              renderOption={renderModel}
            />
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => handleBack(2)}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              {model && (
                <Button className="flex-1" onClick={() => handleNext(4)}>
                  Continue <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 4 && model && (
          <div>
            <OptionGrid
              options={model.variants}
              selectedId={ringVariantId}
              onSelect={selectVariant}
              renderOption={renderVariant}
            />
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => handleBack(3)}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              {variant && (
                <Button className="flex-1" onClick={() => handleNext(5)}>
                  Continue <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <OptionGrid options={METALS} selectedId={metalId} onSelect={selectMetal} renderOption={renderMetal} />
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => handleBack(4)}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              {metal && (
                <Button className="flex-1" onClick={completeDesign}>
                  Complete Design
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 6 && diamond && model && variant && metal && (
          <div>
            <div className="bg-bg-alt rounded-2xl p-6 border border-line">
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="w-full md:w-48 h-48 rounded-xl bg-ring-placeholder overflow-hidden flex-shrink-0 relative border border-line/60">
                  <img src={model.image} alt={model.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 right-2 text-xs text-white text-center bg-black/50 backdrop-blur-sm px-2 py-1 rounded">
                    Size {ringSize} • {metal.code}
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted block">Diamond</span>
                      <span className="font-medium text-ink">
                        {diamond.carat.toFixed(2)} ct {diamond.shape}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">Color | Clarity | Cut</span>
                      <span className="font-medium text-ink">
                        {diamond.color} | {diamond.clarity} | {diamond.cut}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">Certificate</span>
                      <span className="font-medium text-ink">
                        {diamond.cert} {diamond.certNo}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">Ring Model</span>
                      <span className="font-medium text-ink">{model.name}</span>
                    </div>
                    <div>
                      <span className="text-muted block">Variant</span>
                      <span className="font-medium text-ink">{variant.name}</span>
                    </div>
                    <div>
                      <span className="text-muted block">Metal</span>
                      <span className="font-medium text-ink">{metal.name}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-line space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-soft">Diamond</span>
                  <span className="font-medium text-ink">{formatPrice(diamond.price)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-soft">
                    Ring ({model.name} • {variant.name} • {metal.name})
                  </span>
                  <span className="font-medium text-ink">{formatPrice(ringPrice)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-line font-serif text-lg font-medium text-ink">
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button
                className="flex-1"
                onClick={() => {
                  add({
                    id: `${diamond.id}-${model.id}-${variant.id}-${metal.id}`,
                    diamond,
                    ring: { model, variant, metal, ringSize, ringPrice },
                  });
                  router.push(`/checkout?${searchParams.toString()}`, { scroll: false });
                }}
              >
                Add to Cart &amp; Checkout
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => handleBack(5)}>
                Edit Design
              </Button>
            </div>
            <p className="text-xs text-muted text-center mt-4">
              Lifetime Warranty • Free Shipping • 30-Day Returns • Made to Order
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      <div className="w-full lg:w-1/2 flex-shrink-0">
        <RingPreview diamond={diamond} model={model} variantId={ringVariantId} metal={metal} ringSize={ringSize} />
      </div>
      <div className="w-full lg:w-1/2">{renderStepContent()}</div>
    </div>
  );
}
