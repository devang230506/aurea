import { BandStyle, BandWidthMm, GemShape, HeadStyle, MetalColor, MetalGrade } from "./catalog";

export interface CompatibilityResult {
  compatible: boolean;
  reason?: string;
}

const HEAD_SHAPE_INCOMPATIBLE: Partial<Record<HeadStyle, Partial<Record<GemShape, string>>>> = {
  "6 Prongs": {
    Princess: "6 Prongs cannot seat square Princess corners safely. Choose Standard Prongs or Bezel.",
    Asscher: "6 Prongs obstructs Asscher step-cut corners. Choose Standard Prongs or Claw Prongs.",
    Emerald: "6 Prongs clashes with Emerald corners. Use Standard or Claw 4-Prong.",
    Heart: "6 Prongs obscures Heart cleft geometry. Choose 3/4-Prong or Bezel.",
  },
  "6 Claw Prongs": {
    Princess: "6 Claw Prongs is engineered for curved silhouettes, not Princess corners.",
    Asscher: "6 Claw Prongs does not align with octagonal Asscher facets.",
    Heart: "6 Claw Prongs obscures the Heart V-tip.",
  },
  Tulip: {
    Marquise: "Tulip gallery walls restrict narrow Marquise tips.",
    Heart: "Tulip petals interfere with Heart lobe symmetry.",
  },
  Bezel: {
    Marquise: "Full Bezel mutes light return on sharp Marquise points; choose Claw Prongs.",
  },
};

const BAND_WIDTH_LIMITS: Partial<Record<BandStyle, { min?: BandWidthMm; max?: BandWidthMm; reason: string }>> = {
  "Pave Eternity": { max: 4, reason: "Pavé Eternity is capped at 4mm for finger comfort." },
  "3 Way Pave": { min: 3, max: 5, reason: "3 Way Pavé requires at least a 3mm shank to seat three diamond rows." },
  "Butterfly Wing": { max: 3, reason: "Butterfly Wing taper requires a 2mm or 3mm band." },
  "Marquise Floral": { max: 3, reason: "Marquise Floral stations scale up to 3mm maximum." },
  "Full-Channel Pave": { min: 3, reason: "Channel walls require at least 3mm width." },
  "Half-Channel Pave": { min: 3, reason: "Channel walls require at least 3mm width." },
  "Euro Shank": { min: 3, reason: "Euro Shank counter-balance profile requires 3mm+ width." },
  Split: { min: 3, reason: "Split shank bridges require at least 3mm total width." },
};

export function checkHeadShapeCompatibility(head: HeadStyle, shape: GemShape): CompatibilityResult {
  const reason = HEAD_SHAPE_INCOMPATIBLE[head]?.[shape];
  return reason ? { compatible: false, reason } : { compatible: true };
}

export function checkBandWidthCompatibility(band: BandStyle, widthMm: BandWidthMm): CompatibilityResult {
  const rule = BAND_WIDTH_LIMITS[band];
  if (!rule) return { compatible: true };
  if (rule.min && widthMm < rule.min) return { compatible: false, reason: rule.reason };
  if (rule.max && widthMm > rule.max) return { compatible: false, reason: rule.reason };
  return { compatible: true };
}

export function checkMetalColorCompatibility(grade: MetalGrade, color: MetalColor | null): CompatibilityResult {
  if (grade === "Silver" && color !== null) {
    return { compatible: false, reason: "Sterling Silver has its own natural finish and no alloy color option." };
  }
  if (grade === "Platinum" && color !== null && color !== "White") {
    return { compatible: false, reason: "Platinum 950 is naturally white; choose 14K or 18K Gold for Yellow or Rose." };
  }
  return { compatible: true };
}
