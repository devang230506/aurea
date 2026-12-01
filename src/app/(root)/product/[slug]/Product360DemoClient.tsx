"use client";
import { useMemo } from "react";
import Link from "next/link";
import { Product360Viewer } from "@/components/product-360/Product360Viewer";
import { Product360Config } from "@/components/product-360/types";
import { Button } from "@/components/ui/Button";
import { ChevronLeft } from "lucide-react";

interface Product360DemoClientProps {
  slug: string;
  title: string;
  subtitle: string;
}

export function Product360DemoClient({ slug, title, subtitle }: Product360DemoClientProps) {
  const config: Product360Config = useMemo(() => {
    const frames = Array.from(
      { length: 36 },
      (_, i) => `https://picsum.photos/seed/${slug}-${String(i + 1).padStart(2, "0")}/1600/1200.webp`
    );
    const lqipFrames = Array.from(
      { length: 36 },
      (_, i) => `https://picsum.photos/seed/${slug}-${String(i + 1).padStart(2, "0")}/200/150.webp`
    );

    return {
      src: { type: "sequence", frames, lqipFrames },
      poster: frames[0],
      height: 520,
      autoRotate: true,
      autoRotateSpeed: 0.3,
      enableZoom: true,
      enablePan: true,
      hotspots: [
        { id: "crown", label: "6-Prong Platinum Crown", frame: 4, x: 50, y: 38 },
        { id: "band", label: "Hand-Polished Comfort Band", frame: 18, x: 48, y: 64 },
      ],
    };
  }, [slug]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <Link href="/diamonds" className="inline-flex items-center text-xs text-gold-dark hover:underline mb-2">
            <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back to Diamonds
          </Link>
          <h1 className="font-serif text-3xl font-medium text-ink">{title}</h1>
          <p className="text-sm text-ink-soft mt-1">{subtitle}</p>
        </div>
        <Link href="/design-lab">
          <Button>Customize in Design Lab</Button>
        </Link>
      </div>

      <Product360Viewer config={config} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-ink-soft bg-card border border-line rounded-2xl p-5">
        <div>
          <span className="font-semibold text-ink block mb-1">Rotate</span>
          Drag horizontally or use Arrow Left / Arrow Right keys.
        </div>
        <div>
          <span className="font-semibold text-ink block mb-1">Optical Zoom</span>
          Scroll wheel, pinch, or press + / - keys (1.0x to 4.0x).
        </div>
        <div>
          <span className="font-semibold text-ink block mb-1">Pan &amp; Reset</span>
          Right-drag / Shift+drag when zoomed, or press R / 0 to reset.
        </div>
      </div>
    </div>
  );
}
