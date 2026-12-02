"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProductViewer3D } from "@/components/product-viewer-3d/ProductViewer3D";
import { resolveProductManifestEntry } from "@/lib/viewer-3d/manifest";
import { RING_MODELS } from "@/lib/data";

interface Product360DemoClientProps {
  slug: string;
  title: string;
  subtitle: string;
}

export function Product360DemoClient({ slug, title, subtitle }: Product360DemoClientProps) {
  const entry = useMemo(
    () => resolveProductManifestEntry(slug, title, RING_MODELS[0].image),
    [slug, title]
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border pb-5">
        <div>
          <Link href="/diamonds" className="inline-flex items-center text-xs text-theme-accent-text hover:underline mb-2">
            <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back to Diamonds
          </Link>
          <h1 className="font-serif text-3xl font-medium text-theme-text">{title}</h1>
          <p className="text-sm text-theme-soft mt-1">{subtitle}</p>
        </div>
        <Link href="/design-lab">
          <Button className="rounded-pill">Customize in Design Lab</Button>
        </Link>
      </div>

      <ProductViewer3D
        productName={entry.name || title}
        productSlug={slug}
        altText={entry.altText}
        poster={entry.poster}
        fallbackFrames={entry.frames}
        modelUrl={entry.modelUrl}
        hotspots={entry.hotspots}
        activation="view"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-theme-soft bg-theme-surface border border-theme-border rounded-2xl p-5">
        <div>
          <span className="font-semibold text-theme-text block mb-1">Adaptive 3D Engine</span>
          Poster-first LCP load, single WebGL slot enforcement, and automatic idle loop shutoff.
        </div>
        <div>
          <span className="font-semibold text-theme-text block mb-1">Inspect &amp; Gem Focus</span>
          Drag to orbit, double-click for diamond refraction zoom, or switch metals live.
        </div>
        <div>
          <span className="font-semibold text-theme-text block mb-1">Keyboard &amp; Fallback</span>
          Use Left/Right arrows, + / − to zoom, R to reset, PNG export, or 360° image fallback.
        </div>
      </div>
    </div>
  );
}
