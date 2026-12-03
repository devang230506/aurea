import type { ProductViewerManifestEntry } from "@/components/product-viewer-3d/types";
import { RING_MODELS } from "@/lib/data";

const RING_FRAMES = RING_MODELS.map((m) => m.image);

export const VIEWER_PRODUCT_MANIFEST: Record<string, ProductViewerManifestEntry> = {
  "solitaire-ring": {
    slug: "solitaire-ring",
    name: "Cathedral Solitaire Ring",
    altText: "1.5 CT round diamond solitaire ring, 18K yellow gold",
    modelUrl: "/models/design-lab/bands/solitaire.glb",
    poster: RING_FRAMES[0],
    frames: RING_FRAMES,
    hotspots: [
      { id: "crown", label: "Signature Claw Prongs", position: [0, 0.88, 0.28] },
      { id: "gallery", label: "Cathedral Hidden Halo", position: [0.24, 0.56, 0.16] },
      { id: "shank", label: "Recycled 18K Comfort Band", position: [0.46, -0.35, 0] },
    ],
  },
  "oval-cathedral": {
    slug: "oval-cathedral",
    name: "Oval Cathedral Hidden Halo",
    altText: "1.8 CT oval diamond solitaire ring, platinum 950",
    modelUrl: "/models/design-lab/bands/halfway-pave.glb",
    poster: RING_FRAMES[1] ?? RING_FRAMES[0],
    frames: RING_FRAMES,
    hotspots: [
      { id: "stone", label: "Ideal-Cut Oval Center", position: [0, 0.92, 0.24] },
      { id: "pave", label: "Micro-Pavé Gallery", position: [0.75, 0.12, 0.2] },
    ],
  },
  "emerald-halo": {
    slug: "emerald-halo",
    name: "Emerald Bezel Solitaire",
    altText: "2.0 CT emerald-cut diamond ring, 18K rose gold",
    modelUrl: "/models/design-lab/bands/euro-shank.glb",
    poster: RING_FRAMES[2] ?? RING_FRAMES[0],
    frames: RING_FRAMES,
    hotspots: [
      { id: "bezel", label: "Low-Profile Bezel Collar", position: [0, 0.85, 0.25] },
      { id: "euro", label: "Anti-Spin Euro Shank", position: [0, -0.95, 0.1] },
    ],
  },
};

export function resolveProductManifestEntry(slug: string | undefined, fallbackName: string, fallbackPoster: string): ProductViewerManifestEntry {
  if (slug && Object.prototype.hasOwnProperty.call(VIEWER_PRODUCT_MANIFEST, slug)) {
    return VIEWER_PRODUCT_MANIFEST[slug];
  }
  return {
    slug: slug ?? "bespoke-ring",
    name: fallbackName,
    altText: `${fallbackName} interactive 3D jewelry model`,
    modelUrl: "/models/design-lab/bands/solitaire.glb",
    poster: fallbackPoster,
    frames: RING_FRAMES,
    hotspots: [
      { id: "center-stone", label: "Certified Center Diamond", position: [0, 0.9, 0.26] },
      { id: "band", label: "Recycled Precious Metal", position: [0.88, -0.25, 0] },
    ],
  };
}
