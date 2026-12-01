import { GemShape } from "./catalog";

// Approximate Round diameter (mm) by carat weight per spec
const ROUND_CARAT_DIAMETER_MM: Array<[number, number]> = [
  [0.5, 5.1],
  [1.0, 6.5],
  [1.5, 7.4],
  [2.0, 8.2],
  [2.5, 8.8],
  [3.0, 9.4],
  [4.0, 10.3],
  [5.0, 11.1],
];

// Typical length-to-width ratio & depth-to-width ratio per shape
export const SHAPE_PROPORTIONS: Record<
  GemShape,
  { lwRatio: number; depthRatio: number; faceUpScale: number }
> = {
  Round: { lwRatio: 1.0, depthRatio: 0.61, faceUpScale: 1.0 },
  Oval: { lwRatio: 1.42, depthRatio: 0.62, faceUpScale: 1.04 },
  Cushion: { lwRatio: 1.05, depthRatio: 0.66, faceUpScale: 0.96 },
  Princess: { lwRatio: 1.02, depthRatio: 0.7, faceUpScale: 0.92 },
  Emerald: { lwRatio: 1.38, depthRatio: 0.65, faceUpScale: 0.98 },
  Pear: { lwRatio: 1.55, depthRatio: 0.61, faceUpScale: 1.05 },
  Radiant: { lwRatio: 1.25, depthRatio: 0.66, faceUpScale: 0.96 },
  Marquise: { lwRatio: 1.95, depthRatio: 0.61, faceUpScale: 1.12 },
  Heart: { lwRatio: 1.0, depthRatio: 0.6, faceUpScale: 0.95 },
  Asscher: { lwRatio: 1.0, depthRatio: 0.67, faceUpScale: 0.91 },
};

export interface GemDimensionsMm {
  lengthMm: number;
  widthMm: number;
  depthMm: number;
  lwRatio: number;
}

export function roundDiameterForCarat(carat: number): number {
  const clamped = Math.max(0.5, Math.min(5.0, carat));
  for (let i = 0; i < ROUND_CARAT_DIAMETER_MM.length - 1; i += 1) {
    const [c0, d0] = ROUND_CARAT_DIAMETER_MM[i];
    const [c1, d1] = ROUND_CARAT_DIAMETER_MM[i + 1];
    if (clamped >= c0 && clamped <= c1) {
      const t = (clamped - c0) / (c1 - c0);
      return Number((d0 + t * (d1 - d0)).toFixed(2));
    }
  }
  return 6.5;
}

/**
 * Converts carat + shape (or real stock diamond measurements string "L x W x D")
 * into millimeter dimensions. Stock measurements always override estimates.
 */
export function getGemDimensionsMm(
  shape: GemShape,
  carat: number,
  stockMeasurements?: string | null,
  stockLwRatio?: number | null
): GemDimensionsMm {
  if (stockMeasurements) {
    const parts = stockMeasurements
      .split("x")
      .map((p) => Number.parseFloat(p.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (parts.length === 3) {
      const [lengthMm, widthMm, depthMm] = parts;
      const lwRatio =
        stockLwRatio && stockLwRatio > 0
          ? Number(stockLwRatio.toFixed(2))
          : Number((lengthMm / widthMm).toFixed(2));
      return { lengthMm, widthMm, depthMm, lwRatio };
    }
  }

  const baseDiameter = roundDiameterForCarat(carat);
  const prop = SHAPE_PROPORTIONS[shape];
  // Conserve approximate face-up area: L * W ~= (D * faceUpScale)^2
  const effectiveSide = baseDiameter * prop.faceUpScale;
  const widthMm = Number((effectiveSide / Math.sqrt(prop.lwRatio)).toFixed(2));
  const lengthMm = Number((widthMm * prop.lwRatio).toFixed(2));
  const depthMm = Number((widthMm * prop.depthRatio).toFixed(2));

  return {
    lengthMm,
    widthMm,
    depthMm,
    lwRatio: prop.lwRatio,
  };
}

/**
 * Converts US Ring Size (3 to 13, half sizes) to standard inner diameter (mm).
 * Standard formula: diameter(mm) = 11.54 + 0.8128 * US_SIZE
 */
export function usRingSizeToDiameterMm(sizeStr: string): number {
  const num = Number.parseFloat(sizeStr);
  const clamped = Number.isFinite(num) ? Math.max(3, Math.min(13, num)) : 6;
  return Number((11.54 + 0.8128 * clamped).toFixed(2));
}
