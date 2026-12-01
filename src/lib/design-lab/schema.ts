import {
  BAND_STYLES,
  BAND_WIDTHS,
  BandStyle,
  BandWidthMm,
  CARAT_STEPS,
  DIAMOND_COLORS,
  DiamondColor,
  GEM_SHAPES,
  GemShape,
  HEAD_STYLES,
  HeadStyle,
  METAL_COLORS,
  METAL_GRADES,
  MetalColor,
  MetalGrade,
  SIDE_DIAMOND_TYPES,
  SideDiamondType,
  US_RING_SIZES,
  USRingSize,
} from "./catalog";
import {
  checkBandWidthCompatibility,
  checkHeadShapeCompatibility,
  checkMetalColorCompatibility,
} from "./compatibility";

export interface RingDesignConfig {
  diamond: {
    shape: GemShape;
    carat: number;
    color: DiamondColor;
    stockId?: string;
  };
  head: {
    style: HeadStyle;
    metal: MetalGrade;
    metalColor: MetalColor | null;
    sideType: SideDiamondType;
    sideColor: DiamondColor;
  };
  band: {
    style: BandStyle;
    widthMm: BandWidthMm;
    metal: MetalGrade;
    metalColor: MetalColor | null;
    type: SideDiamondType;
    color: DiamondColor;
  };
  ringSize: USRingSize;
}

export const DEFAULT_DESIGN_CONFIG: RingDesignConfig = {
  diamond: {
    shape: "Round",
    carat: 1.5,
    color: "White",
    stockId: "D001",
  },
  head: {
    style: "Hidden Halo",
    metal: "18K",
    metalColor: "Yellow",
    sideType: "Lab",
    sideColor: "White",
  },
  band: {
    style: "Solitaire",
    widthMm: 2,
    metal: "18K",
    metalColor: "Yellow",
    type: "Lab",
    color: "White",
  },
  ringSize: "6",
};

function isOneOf<T extends string>(val: unknown, list: readonly T[]): val is T {
  return typeof val === "string" && (list as readonly string[]).includes(val);
}

/**
 * Runtime schema validator & sanitizer (strictly validates all enum bounds & compatibility rules).
 */
export function validateDesignConfig(raw: unknown): RingDesignConfig {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = (input.diamond && typeof input.diamond === "object" ? input.diamond : {}) as Record<string, unknown>;
  const h = (input.head && typeof input.head === "object" ? input.head : {}) as Record<string, unknown>;
  const b = (input.band && typeof input.band === "object" ? input.band : {}) as Record<string, unknown>;

  const shape: GemShape = isOneOf(d.shape, GEM_SHAPES) ? d.shape : DEFAULT_DESIGN_CONFIG.diamond.shape;
  const rawCarat = typeof d.carat === "number" ? d.carat : Number(d.carat);
  const carat = CARAT_STEPS.includes(rawCarat as (typeof CARAT_STEPS)[number])
    ? rawCarat
    : DEFAULT_DESIGN_CONFIG.diamond.carat;
  const dColor: DiamondColor = isOneOf(d.color, DIAMOND_COLORS.map((c) => c.id))
    ? d.color
    : DEFAULT_DESIGN_CONFIG.diamond.color;
  const stockId = typeof d.stockId === "string" && d.stockId.trim() ? d.stockId.trim() : undefined;

  let headStyle: HeadStyle = isOneOf(h.style, HEAD_STYLES.map((s) => s.id))
    ? h.style
    : DEFAULT_DESIGN_CONFIG.head.style;
  if (!checkHeadShapeCompatibility(headStyle, shape).compatible) {
    headStyle = "Standard Prongs";
  }

  const headMetal: MetalGrade = isOneOf(h.metal, METAL_GRADES) ? h.metal : DEFAULT_DESIGN_CONFIG.head.metal;
  let headMetalColor: MetalColor | null = isOneOf(h.metalColor, METAL_COLORS) ? h.metalColor : "White";
  if (headMetal === "Silver") headMetalColor = null;
  if (!checkMetalColorCompatibility(headMetal, headMetalColor).compatible) {
    headMetalColor = headMetal === "Platinum" ? "White" : null;
  }

  const bandStyle: BandStyle = isOneOf(b.style, BAND_STYLES.map((s) => s.id))
    ? b.style
    : DEFAULT_DESIGN_CONFIG.band.style;
  let widthMm: BandWidthMm = BAND_WIDTHS.includes(Number(b.widthMm) as BandWidthMm)
    ? (Number(b.widthMm) as BandWidthMm)
    : DEFAULT_DESIGN_CONFIG.band.widthMm;
  if (!checkBandWidthCompatibility(bandStyle, widthMm).compatible) {
    widthMm = BAND_WIDTHS.find((w) => checkBandWidthCompatibility(bandStyle, w).compatible) ?? 3;
  }

  const bandMetal: MetalGrade = isOneOf(b.metal, METAL_GRADES) ? b.metal : DEFAULT_DESIGN_CONFIG.band.metal;
  let bandMetalColor: MetalColor | null = isOneOf(b.metalColor, METAL_COLORS) ? b.metalColor : "White";
  if (bandMetal === "Silver") bandMetalColor = null;
  if (!checkMetalColorCompatibility(bandMetal, bandMetalColor).compatible) {
    bandMetalColor = bandMetal === "Platinum" ? "White" : null;
  }

  const ringSize: USRingSize = isOneOf(input.ringSize, US_RING_SIZES)
    ? input.ringSize
    : DEFAULT_DESIGN_CONFIG.ringSize;

  return {
    diamond: { shape, carat, color: dColor, stockId },
    head: {
      style: headStyle,
      metal: headMetal,
      metalColor: headMetalColor,
      sideType: isOneOf(h.sideType, SIDE_DIAMOND_TYPES) ? h.sideType : "Lab",
      sideColor: isOneOf(h.sideColor, DIAMOND_COLORS.map((c) => c.id)) ? h.sideColor : "White",
    },
    band: {
      style: bandStyle,
      widthMm,
      metal: bandMetal,
      metalColor: bandMetalColor,
      type: isOneOf(b.type, SIDE_DIAMOND_TYPES) ? b.type : "Lab",
      color: isOneOf(b.color, DIAMOND_COLORS.map((c) => c.id)) ? b.color : "White",
    },
    ringSize,
  };
}

export function encodeConfigToParams(config: RingDesignConfig): URLSearchParams {
  const sp = new URLSearchParams();
  sp.set("sh", config.diamond.shape);
  sp.set("ct", String(config.diamond.carat));
  sp.set("dc", config.diamond.color);
  if (config.diamond.stockId) sp.set("diamond", config.diamond.stockId);
  sp.set("hs", config.head.style);
  sp.set("hm", config.head.metal);
  if (config.head.metalColor) sp.set("hc", config.head.metalColor);
  sp.set("hst", config.head.sideType);
  sp.set("hsc", config.head.sideColor);
  sp.set("bs", config.band.style);
  sp.set("bw", String(config.band.widthMm));
  sp.set("bm", config.band.metal);
  if (config.band.metalColor) sp.set("bc", config.band.metalColor);
  sp.set("bt", config.band.type);
  sp.set("bdc", config.band.color);
  sp.set("sz", config.ringSize);
  return sp;
}

export function decodeConfigFromParams(sp: URLSearchParams): RingDesignConfig {
  return validateDesignConfig({
    diamond: {
      shape: sp.get("sh") ?? undefined,
      carat: sp.get("ct") ? Number(sp.get("ct")) : undefined,
      color: sp.get("dc") ?? undefined,
      stockId: sp.get("diamond") ?? undefined,
    },
    head: {
      style: sp.get("hs") ?? undefined,
      metal: sp.get("hm") ?? undefined,
      metalColor: sp.get("hc") ?? undefined,
      sideType: sp.get("hst") ?? undefined,
      sideColor: sp.get("hsc") ?? undefined,
    },
    band: {
      style: sp.get("bs") ?? undefined,
      widthMm: sp.get("bw") ? Number(sp.get("bw")) : undefined,
      metal: sp.get("bm") ?? undefined,
      metalColor: sp.get("bc") ?? undefined,
      type: sp.get("bt") ?? undefined,
      color: sp.get("bdc") ?? undefined,
    },
    ringSize: sp.get("sz") ?? undefined,
  });
}
