import { GEM_SHAPES, type GemShape } from "../design-lab/catalog";
import { getGemDimensionsMm, type GemDimensionsMm } from "../design-lab/sizing";

export const VIEWER_CARAT_STOPS = [0.5, 1, 1.5, 2, 3, 4, 5] as const;
export type ViewerCaratMmRow = { carat: (typeof VIEWER_CARAT_STOPS)[number] } & GemDimensionsMm;

/**
 * Approximate face-up L × W × depth dimensions, generated from the existing
 * shape proportions. Real stock measurements remain authoritative when present.
 */
export const VIEWER_CARAT_TO_MM_TABLE: Record<GemShape, readonly ViewerCaratMmRow[]> =
  Object.fromEntries(GEM_SHAPES.map((shape) => [
    shape,
    VIEWER_CARAT_STOPS.map((carat) => ({ carat, ...getGemDimensionsMm(shape, carat) })),
  ])) as unknown as Record<GemShape, readonly ViewerCaratMmRow[]>;

export function getViewerGemDimensionsMm(shape: GemShape, carat: number): GemDimensionsMm {
  const table = VIEWER_CARAT_TO_MM_TABLE[shape];
  const safeCarat = Math.max(VIEWER_CARAT_STOPS[0], Math.min(VIEWER_CARAT_STOPS[VIEWER_CARAT_STOPS.length - 1], carat));
  const upperIndex = table.findIndex((row) => row.carat >= safeCarat);
  const upper = table[Math.max(0, upperIndex)];
  const lower = table[Math.max(0, upperIndex - 1)];
  const progress = upper.carat === lower.carat ? 0 : (safeCarat - lower.carat) / (upper.carat - lower.carat);
  return {
    lengthMm: Number((lower.lengthMm + (upper.lengthMm - lower.lengthMm) * progress).toFixed(2)),
    widthMm: Number((lower.widthMm + (upper.widthMm - lower.widthMm) * progress).toFixed(2)),
    depthMm: Number((lower.depthMm + (upper.depthMm - lower.depthMm) * progress).toFixed(2)),
    lwRatio: Number((lower.lwRatio + (upper.lwRatio - lower.lwRatio) * progress).toFixed(2)),
  };
}
