export const GEM_SHAPES = [
  "Round",
  "Oval",
  "Cushion",
  "Princess",
  "Emerald",
  "Pear",
  "Radiant",
  "Marquise",
  "Heart",
  "Asscher",
] as const;
export type GemShape = (typeof GEM_SHAPES)[number];

export const CARAT_STEPS = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0] as const;

export const DIAMOND_COLORS = [
  { id: "White", label: "White", hex: "#F8FAFC", attenuation: "#FFFFFF" },
  { id: "Blue", label: "Blue", hex: "#93C5FD", attenuation: "#3B82F6" },
  { id: "Pink", label: "Pink", hex: "#F9A8D4", attenuation: "#EC4899" },
  { id: "Yellow", label: "Yellow", hex: "#FDE047", attenuation: "#EAB308" },
  { id: "Brown", label: "Brown", hex: "#B45309", attenuation: "#92400E" },
  { id: "Green", label: "Green", hex: "#86EFAC", attenuation: "#10B981" },
  { id: "Grey", label: "Grey", hex: "#9CA3AF", attenuation: "#6B7280" },
  { id: "Orange", label: "Orange", hex: "#FDBA74", attenuation: "#F97316" },
  { id: "Black", label: "Black", hex: "#1F2937", attenuation: "#111827" },
] as const;
export type DiamondColor = (typeof DIAMOND_COLORS)[number]["id"];

export const HEAD_STYLES = [
  { id: "Standard Prongs", label: "Standard Prongs", hasSideStones: false, baseWeightGrams: 1.4, labour: 180 },
  { id: "6 Prongs", label: "6 Prongs", hasSideStones: false, baseWeightGrams: 1.6, labour: 210 },
  { id: "Claw Prongs", label: "Claw Prongs", hasSideStones: false, baseWeightGrams: 1.45, labour: 220 },
  { id: "6 Claw Prongs", label: "6 Claw Prongs", hasSideStones: false, baseWeightGrams: 1.65, labour: 250 },
  { id: "Halo", label: "Halo", hasSideStones: true, baseWeightGrams: 2.1, labour: 360 },
  { id: "Hidden Halo", label: "Hidden Halo", hasSideStones: true, baseWeightGrams: 1.85, labour: 310 },
  { id: "Prongs with Diamonds", label: "Prongs with Diamonds", hasSideStones: true, baseWeightGrams: 1.75, labour: 290 },
  { id: "Bezel", label: "Bezel", hasSideStones: false, baseWeightGrams: 2.2, labour: 270 },
  { id: "Tulip", label: "Tulip", hasSideStones: false, baseWeightGrams: 1.7, labour: 260 },
] as const;
export type HeadStyle = (typeof HEAD_STYLES)[number]["id"];

export const BAND_STYLES = [
  { id: "Solitaire", label: "Solitaire", paveCount: 0, baseWeightGrams: 2.8, labour: 220 },
  { id: "Halfway Pave", label: "Halfway Pavé", paveCount: 16, baseWeightGrams: 3.1, labour: 360 },
  { id: "Pave Eternity", label: "Pavé Eternity", paveCount: 30, baseWeightGrams: 3.3, labour: 480 },
  { id: "3 Way Pave", label: "3 Way Pavé", paveCount: 44, baseWeightGrams: 3.5, labour: 620 },
  { id: "Butterfly Wing", label: "Butterfly Wing", paveCount: 14, baseWeightGrams: 3.2, labour: 410 },
  { id: "Crossover Pave", label: "Crossover Pavé", paveCount: 24, baseWeightGrams: 3.6, labour: 490 },
  { id: "Half Crossover Pave", label: "Half Crossover Pavé", paveCount: 14, baseWeightGrams: 3.3, labour: 420 },
  { id: "Marquise Floral", label: "Marquise Floral", paveCount: 12, baseWeightGrams: 3.1, labour: 440 },
  { id: "Harmony", label: "Harmony", paveCount: 18, baseWeightGrams: 3.2, labour: 390 },
  { id: "Round Cluster", label: "Round Cluster", paveCount: 14, baseWeightGrams: 3.4, labour: 450 },
  { id: "Split", label: "Split", paveCount: 20, baseWeightGrams: 3.7, labour: 460 },
  { id: "Euro Shank", label: "Euro Shank", paveCount: 0, baseWeightGrams: 3.6, labour: 280 },
  { id: "Full-Channel Pave", label: "Full-Channel Pavé", paveCount: 28, baseWeightGrams: 3.8, labour: 540 },
  { id: "Half-Channel Pave", label: "Half-Channel Pavé", paveCount: 14, baseWeightGrams: 3.4, labour: 410 },
  { id: "Marquise Round Accent", label: "Marquise Round Accent", paveCount: 16, baseWeightGrams: 3.2, labour: 470 },
  { id: "Twisted Row Pave", label: "Twisted Row Pavé", paveCount: 22, baseWeightGrams: 3.5, labour: 480 },
  { id: "Floral Radiance", label: "Floral Radiance", paveCount: 18, baseWeightGrams: 3.3, labour: 460 },
  { id: "Twisted", label: "Twisted", paveCount: 0, baseWeightGrams: 3.1, labour: 290 },
  { id: "Twisted Pave", label: "Twisted Pavé", paveCount: 20, baseWeightGrams: 3.4, labour: 450 },
] as const;
export type BandStyle = (typeof BAND_STYLES)[number]["id"];

export const BAND_WIDTHS = [2, 3, 4, 5] as const;
export type BandWidthMm = (typeof BAND_WIDTHS)[number];

export const METAL_GRADES = ["Silver", "10K", "14K", "18K", "Platinum"] as const;
export type MetalGrade = (typeof METAL_GRADES)[number];

export const METAL_COLORS = ["White", "Yellow", "Rose"] as const;
export type MetalColor = (typeof METAL_COLORS)[number];

export const SIDE_DIAMOND_TYPES = ["Lab", "Natural"] as const;
export type SideDiamondType = (typeof SIDE_DIAMOND_TYPES)[number];

export const US_RING_SIZES = [
  "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5",
  "9", "9.5", "10", "10.5", "11", "11.5", "12", "12.5", "13",
] as const;
export type USRingSize = (typeof US_RING_SIZES)[number];

export function resolveMetalHex(grade: MetalGrade, color: MetalColor | null): string {
  if (grade === "Silver") return "#D4D7DD";
  if (grade === "Platinum") return "#E6E8EC";
  if (color === "Yellow") {
    if (grade === "18K") return "#E4BE5A";
    if (grade === "14K") return "#DFB95E";
    return "#D6B56E";
  }
  if (color === "Rose") {
    if (grade === "18K") return "#E2A690";
    if (grade === "14K") return "#E8B19B";
    return "#DFB3A2";
  }
  // White gold shifts slightly warmer at lower karat
  if (grade === "18K") return "#ECEEF2";
  if (grade === "14K") return "#E7E9ED";
  return "#E2E3E5";
}
