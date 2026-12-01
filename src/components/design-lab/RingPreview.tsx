"use client";
import { useState } from "react";
import { Diamond, RingModel, Metal } from "@/lib/data";
import { cn } from "@/lib/utils";

interface RingPreviewProps {
  diamond: Diamond | null;
  model: RingModel | null;
  variantId: string | null;
  metal: Metal | null;
  ringSize: string | null;
}

const DEFAULT_RING_IMAGE =
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85";

export function RingPreview({ diamond, model, variantId, metal, ringSize }: RingPreviewProps) {
  const [angle, setAngle] = useState<"Front" | "Side" | "Top" | "360°">("Front");

  const previewImg = model?.image || diamond?.image || DEFAULT_RING_IMAGE;

  const transformClass =
    angle === "Side"
      ? "scale-105 -rotate-3"
      : angle === "Top"
      ? "scale-110 rotate-3"
      : angle === "360°"
      ? "scale-105"
      : "scale-100";

  return (
    <div className="lg:sticky lg:top-24 flex flex-col items-center justify-center p-6 bg-card border border-line rounded-3xl shadow-sm animate-slide-up">
      {diamond && (
        <div className="mb-5 px-4 py-2 bg-bg-alt rounded-full text-sm text-ink-soft border border-line w-fit">
          <span className="font-serif font-medium text-ink mr-2">
            {diamond.carat.toFixed(2)}ct {diamond.shape}
          </span>
          <span>|</span>
          <span className="ml-2">{diamond.color} Color</span>
          <span className="mx-2">|</span>
          <span>{diamond.clarity} Clarity</span>
        </div>
      )}

      <div className="relative w-full max-w-sm aspect-square bg-ring-placeholder rounded-2xl overflow-hidden mb-5 border border-line/60">
        <img
          src={previewImg}
          alt={model ? `${model.name} ring preview` : "Ring preview"}
          className={cn("w-full h-full object-cover transition-all duration-500", transformClass)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />

        <div className="absolute bottom-14 left-4 right-4 text-center text-white space-y-0.5 pointer-events-none">
          <p className="font-serif text-lg font-medium drop-shadow">{model?.name || "Select a Ring Model"}</p>
          {model && variantId && model.variants.find((v) => v.id === variantId) && (
            <p className="text-xs text-white/85">{model.variants.find((v) => v.id === variantId)!.name}</p>
          )}
          <div className="flex items-center justify-center gap-2 text-xs">
            {metal && <span className="text-gold-light font-medium">{metal.name}</span>}
            {ringSize && <span className="text-white/75">• Size {ringSize}</span>}
          </div>
        </div>

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow">
          {(["Front", "Side", "Top"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAngle(v)}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded",
                angle === v ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        {(["Front", "Side", "Top", "360°"] as const).map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => setAngle(view)}
            className={cn(
              "w-16 h-16 rounded-xl overflow-hidden relative border-2 transition-colors",
              angle === view ? "border-gold" : "border-transparent hover:border-line"
            )}
          >
            <img src={previewImg} alt={view} className="w-full h-full object-cover opacity-80" />
            <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-[11px] font-medium text-white">
              {view}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
