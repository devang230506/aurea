import { DIAMONDS } from "../data";
import { BAND_STYLES, HEAD_STYLES, MetalGrade } from "./catalog";
import { RingDesignConfig } from "./schema";

// Live metal base rates per gram (USD) & purity multipliers
const METAL_RATE_PER_GRAM: Record<MetalGrade, { baseRate: number; purity: number }> = {
  Silver: { baseRate: 2.2, purity: 0.925 },
  "10K": { baseRate: 84.0, purity: 0.417 },
  "14K": { baseRate: 84.0, purity: 0.585 },
  "18K": { baseRate: 84.0, purity: 0.75 },
  Platinum: { baseRate: 36.0, purity: 0.95 },
};

export interface DesignPriceBreakdown {
  settingPrice: number;
  diamondPrice: number;
  totalPrice: number;
  breakdown: {
    headMetalCost: number;
    bandMetalCost: number;
    labourCost: number;
    sideStoneCost: number;
    headWeightGrams: number;
    bandWeightGrams: number;
  };
  discount: "TBD";
  shipping: "TBD";
  tax: "TBD";
  shipByDate: string;
}

export function calculateDesignPricing(config: RingDesignConfig): DesignPriceBreakdown {
  const headSpec = HEAD_STYLES.find((h) => h.id === config.head.style) ?? HEAD_STYLES[0];
  const bandSpec = BAND_STYLES.find((b) => b.id === config.band.style) ?? BAND_STYLES[0];

  const widthFactor = 1 + (config.band.widthMm - 2) * 0.28;
  const sizeNum = Number.parseFloat(config.ringSize) || 6;
  const sizeFactor = 1 + (sizeNum - 6) * 0.035;
  const caratFactor = 1 + (config.diamond.carat - 1) * 0.08;

  const headWeightGrams = Number((headSpec.baseWeightGrams * caratFactor).toFixed(2));
  const bandWeightGrams = Number((bandSpec.baseWeightGrams * widthFactor * sizeFactor).toFixed(2));

  const hRate = METAL_RATE_PER_GRAM[config.head.metal];
  const bRate = METAL_RATE_PER_GRAM[config.band.metal];

  const headMetalCost = Math.round(headWeightGrams * hRate.baseRate * hRate.purity);
  const bandMetalCost = Math.round(bandWeightGrams * bRate.baseRate * bRate.purity);
  const labourCost = headSpec.labour + bandSpec.labour;

  const headSideCost = headSpec.hasSideStones
    ? (config.head.sideType === "Natural" ? 380 : 190)
    : 0;
  const bandSideCost =
    bandSpec.paveCount * (config.band.type === "Natural" ? 34 : 16);
  const sideStoneCost = headSideCost + bandSideCost;

  const settingPrice = headMetalCost + bandMetalCost + labourCost + sideStoneCost;

  const stockDiamond = config.diamond.stockId
    ? DIAMONDS.find((d) => d.id === config.diamond.stockId)
    : undefined;
  const diamondPrice = stockDiamond ? stockDiamond.price : 0;

  const shipDate = new Date();
  shipDate.setDate(shipDate.getDate() + (bandSpec.paveCount > 20 ? 14 : 10));
  const shipByDate = shipDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return {
    settingPrice,
    diamondPrice,
    totalPrice: settingPrice + diamondPrice,
    breakdown: {
      headMetalCost,
      bandMetalCost,
      labourCost,
      sideStoneCost,
      headWeightGrams,
      bandWeightGrams,
    },
    discount: "TBD",
    shipping: "TBD",
    tax: "TBD",
    shipByDate,
  };
}
