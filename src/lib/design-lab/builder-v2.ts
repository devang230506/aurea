import { DIAMONDS, type Diamond } from "../data";
import { CurrencyCode } from "../utils";
import {
  BAND_STYLES,
  CARAT_STEPS,
  DIAMOND_COLORS,
  GEM_SHAPES,
  HEAD_STYLES,
  resolveMetalHex,
  type BandStyle,
  type BandWidthMm,
  type DiamondColor,
  type GemShape,
  type HeadStyle,
  type MetalColor,
  type MetalGrade,
  type SideDiamondType,
  type USRingSize,
} from "./catalog";
import {
  checkHeadShapeCompatibility,
  checkMetalColorCompatibility,
} from "./compatibility";
import { calculateDesignPricing } from "./pricing";
import { validateDesignConfig, type RingDesignConfig } from "./schema";

export type BuilderStep = 1 | 2 | 3;

export type HeadFamilyId = "classic-prongs" | "halo" | "bezel" | "tulip";

export interface HeadOptionMeta {
  slug: string;
  id: HeadStyle;
  family: HeadFamilyId;
  familyLabel: string;
  description: string;
  tag?: "Most secure" | "Most sparkle" | "Easy to clean" | "Low profile";
  glossaryTerm?: string;
}

export const HEAD_FAMILIES: { id: HeadFamilyId; label: string; summary: string }[] = [
  { id: "classic-prongs", label: "Classic Prongs", summary: "Open light-entry prongs that showcase the diamond silhouette" },
  { id: "halo", label: "Halo & Pavé Crowns", summary: "Micro-diamond frames that amplify sparkle and perceived size" },
  { id: "bezel", label: "Bezel", summary: "Full protective precious-metal collar with snag-free edges" },
  { id: "tulip", label: "Tulip", summary: "Botanical cathedral basket supporting the gem from underneath" },
];

export const HEAD_OPTIONS: HeadOptionMeta[] = [
  {
    slug: "standard-prongs",
    id: "Standard Prongs",
    family: "classic-prongs",
    familyLabel: "Classic Prongs",
    description: "Four timeless rounded prongs offering open brilliance and easy cleaning.",
    tag: "Easy to clean",
  },
  {
    slug: "6-prongs",
    id: "6 Prongs",
    family: "classic-prongs",
    familyLabel: "Classic Prongs",
    description: "Six balanced prongs cradling round silhouettes with extra stone security.",
    tag: "Most secure",
  },
  {
    slug: "claw-prongs",
    id: "Claw Prongs",
    family: "classic-prongs",
    familyLabel: "Classic Prongs",
    description: "Tapered talon-style tips that disappear visually into the diamond facets.",
    glossaryTerm: "Claw prongs taper to a delicate needle point so less metal covers the diamond crown.",
  },
  {
    slug: "6-claw-prongs",
    id: "6 Claw Prongs",
    family: "classic-prongs",
    familyLabel: "Classic Prongs",
    description: "Six sculpted claw tips blending maximum round symmetry with minimal metal weight.",
  },
  {
    slug: "hidden-halo",
    id: "Hidden Halo",
    family: "halo",
    familyLabel: "Halo & Pavé Crowns",
    description: "Subtle diamond collar beneath the stone — sparkling from every side angle.",
    tag: "Most sparkle",
    glossaryTerm: "A hidden halo sits underneath the main stone gallery rather than around the top rim.",
  },
  {
    slug: "halo",
    id: "Halo",
    family: "halo",
    familyLabel: "Halo & Pavé Crowns",
    description: "Bright pavé diamond circle framing the center cut to boost visual diameter.",
    tag: "Most sparkle",
  },
  {
    slug: "prongs-with-diamonds",
    id: "Prongs with Diamonds",
    family: "halo",
    familyLabel: "Halo & Pavé Crowns",
    description: "Pavé diamond accents set along the vertical prongs for continuous profile glitter.",
  },
  {
    slug: "bezel",
    id: "Bezel",
    family: "bezel",
    familyLabel: "Bezel",
    description: "Smooth 360° metal rim protecting the stone girdle for active everyday wear.",
    tag: "Most secure",
  },
  {
    slug: "tulip",
    id: "Tulip",
    family: "tulip",
    familyLabel: "Tulip",
    description: "Curved petal basket lifting the stone gracefully above the shank.",
    tag: "Low profile",
    glossaryTerm: "A tulip gallery shapes the basket walls like layered petals cupping the pavilion.",
  },
];

export interface UnifiedMetalOption {
  slug: string;
  grade: MetalGrade;
  color: MetalColor | null;
  label: string;
  shortLabel: string;
  note: string;
  hex: string;
  popular?: boolean;
}

/**
 * Valid-only merged Metal x Finish combinations.
 * Platinum and Silver appear only once (Natural White) — invalid combinations cannot be constructed.
 */
export const UNIFIED_METAL_OPTIONS: UnifiedMetalOption[] = [
  { slug: "18k-yellow", grade: "18K", color: "Yellow", label: "18K Yellow Gold", shortLabel: "18K YG", note: "Rich warm 75% pure gold", hex: resolveMetalHex("18K", "Yellow"), popular: true },
  { slug: "18k-white", grade: "18K", color: "White", label: "18K White Gold", shortLabel: "18K WG", note: "Rhodium bright 75% gold", hex: resolveMetalHex("18K", "White") },
  { slug: "18k-rose", grade: "18K", color: "Rose", label: "18K Rose Gold", shortLabel: "18K RG", note: "Warm romantic copper-gold", hex: resolveMetalHex("18K", "Rose") },
  { slug: "platinum", grade: "Platinum", color: "White", label: "Platinum 950", shortLabel: "PT 950", note: "Naturally white & hypoallergenic", hex: resolveMetalHex("Platinum", "White"), popular: true },
  { slug: "14k-yellow", grade: "14K", color: "Yellow", label: "14K Yellow Gold", shortLabel: "14K YG", note: "Durable everyday 58.5% gold", hex: resolveMetalHex("14K", "Yellow") },
  { slug: "14k-white", grade: "14K", color: "White", label: "14K White Gold", shortLabel: "14K WG", note: "Crisp cool everyday finish", hex: resolveMetalHex("14K", "White") },
  { slug: "14k-rose", grade: "14K", color: "Rose", label: "14K Rose Gold", shortLabel: "14K RG", note: "Soft blush 58.5% gold alloy", hex: resolveMetalHex("14K", "Rose") },
  { slug: "10k-yellow", grade: "10K", color: "Yellow", label: "10K Yellow Gold", shortLabel: "10K YG", note: "Accessible solid gold", hex: resolveMetalHex("10K", "Yellow") },
  { slug: "10k-white", grade: "10K", color: "White", label: "10K White Gold", shortLabel: "10K WG", note: "Entry solid white gold", hex: resolveMetalHex("10K", "White") },
  { slug: "10k-rose", grade: "10K", color: "Rose", label: "10K Rose Gold", shortLabel: "10K RG", note: "Entry blush gold", hex: resolveMetalHex("10K", "Rose") },
  { slug: "silver", grade: "Silver", color: null, label: "Sterling Silver 925", shortLabel: "AG 925", note: "Natural bright sterling finish", hex: resolveMetalHex("Silver", null) },
];

export interface SideColorSwatch {
  id: DiamondColor;
  gradeLabel: string;
  plainLabel: string;
  hex: string;
}

export const SIDE_COLOR_SWATCHES: SideColorSwatch[] = [
  { id: "White", gradeLabel: "D–F", plainLabel: "Colorless Ice", hex: "#F8FAFC" },
  { id: "Yellow", gradeLabel: "Fancy", plainLabel: "Canary Warm", hex: "#FDE047" },
  { id: "Pink", gradeLabel: "Fancy", plainLabel: "Blush Rose", hex: "#F9A8D4" },
  { id: "Blue", gradeLabel: "Fancy", plainLabel: "Glacier Blue", hex: "#93C5FD" },
  { id: "Brown", gradeLabel: "K–M", plainLabel: "Cognac Warm", hex: "#B45309" },
];

export interface BandOptionMeta {
  slug: string;
  id: BandStyle;
  label: string;
  hasPave: boolean;
}

export const BAND_OPTIONS: BandOptionMeta[] = BAND_STYLES.map((b) => ({
  slug: b.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  id: b.id,
  label: b.label,
  hasPave: b.paveCount > 0,
}));

export interface BuilderV2State {
  step: BuilderStep;
  headSlug: string;
  metalSlug: string;
  bandSlug: string;
  bandWidthMm: BandWidthMm;
  sideType: SideDiamondType;
  sideColor: DiamondColor;
  shape: GemShape;
  carat: number;
  ringSize: USRingSize;
  diamondId: string | null;
}

/** Editorial smart default: Hidden Halo in 18K Yellow Gold on Solitaire 2mm, US 6, no stone pre-attached */
export const DEFAULT_BUILDER_V2_STATE: BuilderV2State = {
  step: 1,
  headSlug: "hidden-halo",
  metalSlug: "18k-yellow",
  bandSlug: "solitaire",
  bandWidthMm: 2,
  sideType: "Lab",
  sideColor: "White",
  shape: "Round",
  carat: 1.5,
  ringSize: "6",
  diamondId: null,
};

export function findHeadBySlug(slug: string | null | undefined): HeadOptionMeta {
  return HEAD_OPTIONS.find((h) => h.slug === slug) ?? HEAD_OPTIONS.find((h) => h.slug === "hidden-halo")!;
}

export function findMetalBySlug(slug: string | null | undefined): UnifiedMetalOption {
  return UNIFIED_METAL_OPTIONS.find((m) => m.slug === slug) ?? UNIFIED_METAL_OPTIONS[0];
}

export function findBandBySlug(slug: string | null | undefined): BandOptionMeta {
  return BAND_OPTIONS.find((b) => b.slug === slug) ?? BAND_OPTIONS[0];
}

/**
 * Validates and sanitizes BuilderV2State through strict compatibility rules.
 * Guarantees impossible combinations (e.g. Silver+Yellow, Platinum+Rose, 6-Prongs+Princess) never exist.
 */
export function sanitizeBuilderV2State(partial: Partial<BuilderV2State>): BuilderV2State {
  const shape: GemShape = (GEM_SHAPES as readonly string[]).includes(partial.shape ?? "")
    ? (partial.shape as GemShape)
    : DEFAULT_BUILDER_V2_STATE.shape;

  const metalOpt = findMetalBySlug(partial.metalSlug);
  const metalCheck = checkMetalColorCompatibility(metalOpt.grade, metalOpt.color);
  const safeMetal = metalCheck.compatible ? metalOpt : UNIFIED_METAL_OPTIONS[0];

  let headOpt = findHeadBySlug(partial.headSlug);
  if (!checkHeadShapeCompatibility(headOpt.id, shape).compatible) {
    headOpt = findHeadBySlug("standard-prongs");
  }

  const bandOpt = findBandBySlug(partial.bandSlug);
  const carat = CARAT_STEPS.includes(Number(partial.carat) as (typeof CARAT_STEPS)[number])
    ? Number(partial.carat)
    : DEFAULT_BUILDER_V2_STATE.carat;

  const sideType: SideDiamondType = partial.sideType === "Natural" ? "Natural" : "Lab";
  const sideColor: DiamondColor = DIAMOND_COLORS.some((c) => c.id === partial.sideColor)
    ? (partial.sideColor as DiamondColor)
    : "White";

  const widthRaw = Number(partial.bandWidthMm);
  const bandWidthMm: BandWidthMm =
    widthRaw === 2 || widthRaw === 3 || widthRaw === 4 || widthRaw === 5 ? (widthRaw as BandWidthMm) : 2;

  const stepRaw = Number(partial.step);
  const step: BuilderStep = stepRaw === 2 || stepRaw === 3 ? (stepRaw as BuilderStep) : 1;

  const diamondId =
    typeof partial.diamondId === "string" && DIAMONDS.some((d) => d.id === partial.diamondId)
      ? partial.diamondId
      : null;

  return {
    step,
    headSlug: headOpt.slug,
    metalSlug: safeMetal.slug,
    bandSlug: bandOpt.slug,
    bandWidthMm,
    sideType,
    sideColor,
    shape,
    carat,
    ringSize: partial.ringSize ?? DEFAULT_BUILDER_V2_STATE.ringSize,
    diamondId,
  };
}

/**
 * Converts BuilderV2State into canonical RingDesignConfig for 3D viewer and /api/cart.
 */
export function toRingDesignConfig(state: BuilderV2State): RingDesignConfig {
  const headOpt = findHeadBySlug(state.headSlug);
  const metalOpt = findMetalBySlug(state.metalSlug);
  const bandOpt = findBandBySlug(state.bandSlug);

  return validateDesignConfig({
    diamond: {
      shape: state.shape,
      carat: state.carat,
      color: "White",
      ...(state.diamondId ? { stockId: state.diamondId } : {}),
    },
    head: {
      style: headOpt.id,
      metal: metalOpt.grade,
      metalColor: metalOpt.color,
      sideType: state.sideType,
      sideColor: state.sideColor,
    },
    band: {
      style: bandOpt.id,
      widthMm: state.bandWidthMm,
      metal: metalOpt.grade,
      metalColor: metalOpt.color,
      type: state.sideType,
      color: state.sideColor,
    },
    ringSize: state.ringSize,
  });
}

export function encodeBuilderV2Params(state: BuilderV2State): URLSearchParams {
  const sp = new URLSearchParams();
  sp.set("builder", "v2");
  sp.set("head", state.headSlug);
  sp.set("metal", state.metalSlug);
  sp.set("side", `${state.sideType.toLowerCase()}-${state.sideColor.toLowerCase()}`);
  if (state.bandSlug !== DEFAULT_BUILDER_V2_STATE.bandSlug) sp.set("band", state.bandSlug);
  if (state.bandWidthMm !== DEFAULT_BUILDER_V2_STATE.bandWidthMm) sp.set("w", String(state.bandWidthMm));
  if (state.shape !== DEFAULT_BUILDER_V2_STATE.shape) sp.set("shape", state.shape.toLowerCase());
  if (state.ringSize !== DEFAULT_BUILDER_V2_STATE.ringSize) sp.set("size", state.ringSize);
  if (state.diamondId) sp.set("diamond", state.diamondId);
  if (state.step !== 1) sp.set("step", String(state.step));
  return sp;
}

export function decodeBuilderV2Params(
  sp: URLSearchParams | Record<string, string | string[] | undefined>
): BuilderV2State {
  const get = (key: string): string | undefined => {
    if (sp instanceof URLSearchParams) return sp.get(key) ?? undefined;
    const raw = sp[key];
    return Array.isArray(raw) ? raw[0] : raw;
  };

  const sideRaw = (get("side") ?? "").toLowerCase();
  const sideParts = sideRaw.split("-");
  const sideType: SideDiamondType = sideParts[0] === "natural" ? "Natural" : "Lab";
  const colorMatch = DIAMOND_COLORS.find((c) => c.id.toLowerCase() === sideParts[1])?.id ?? "White";

  const shapeParam = (get("shape") ?? "").toLowerCase();
  const shapeMatch =
    GEM_SHAPES.find((g) => g.toLowerCase() === shapeParam) ?? DEFAULT_BUILDER_V2_STATE.shape;

  const diamondParam = get("diamond");
  const matchedDiamond = diamondParam ? DIAMONDS.find((d) => d.id === diamondParam) : undefined;

  return sanitizeBuilderV2State({
    headSlug: get("head") ?? DEFAULT_BUILDER_V2_STATE.headSlug,
    metalSlug: get("metal") ?? DEFAULT_BUILDER_V2_STATE.metalSlug,
    bandSlug: get("band") ?? DEFAULT_BUILDER_V2_STATE.bandSlug,
    bandWidthMm: get("w") ? (Number(get("w")) as BandWidthMm) : DEFAULT_BUILDER_V2_STATE.bandWidthMm,
    sideType,
    sideColor: colorMatch,
    shape: matchedDiamond ? (matchedDiamond.shape as GemShape) : shapeMatch,
    carat: matchedDiamond ? matchedDiamond.carat : DEFAULT_BUILDER_V2_STATE.carat,
    ringSize: (get("size") as USRingSize) ?? DEFAULT_BUILDER_V2_STATE.ringSize,
    diamondId: matchedDiamond ? matchedDiamond.id : null,
    step: get("step") ? (Number(get("step")) as BuilderStep) : 1,
  });
}

export interface BuilderV2Pricing {
  settingPrice: number;
  diamondPrice: number;
  totalPrice: number;
  hasDiamond: boolean;
  gstRatePct: number;
  gstAmountUsd: number;
  totalWithGstUsd: number;
  monthlyEmiUsd: number;
  shipByDate: string;
  leadTimeDays: number;
  breakdown: ReturnType<typeof calculateDesignPricing>["breakdown"];
  selectedDiamond: Diamond | null;
}

/**
 * Pure pricing function for Builder v2:
 * - Pre-diamond: totalPrice === settingPrice, hasDiamond === false
 * - Post-diamond: totalPrice === settingPrice + diamondPrice
 * - Includes INR 3% GST estimation when currency === "INR"
 */
export function calculateBuilderV2Pricing(
  state: BuilderV2State,
  currency: CurrencyCode = "USD"
): BuilderV2Pricing {
  const canonical = toRingDesignConfig(state);
  const core = calculateDesignPricing(canonical);
  const selectedDiamond = state.diamondId
    ? DIAMONDS.find((d) => d.id === state.diamondId) ?? null
    : null;
  const diamondPrice = selectedDiamond ? selectedDiamond.price : 0;
  const totalPrice = core.settingPrice + diamondPrice;
  const gstRatePct = currency === "INR" ? 3 : 0;
  const gstAmountUsd = gstRatePct > 0 ? Math.round((totalPrice * gstRatePct) / 100) : 0;
  const totalWithGstUsd = totalPrice + gstAmountUsd;
  const bandMeta = BAND_STYLES.find((b) => b.id === canonical.band.style);
  const leadTimeDays = (bandMeta?.paveCount ?? 0) > 20 ? 14 : 10;

  return {
    settingPrice: core.settingPrice,
    diamondPrice: state.diamondId ? diamondPrice : 0,
    totalPrice,
    hasDiamond: Boolean(selectedDiamond),
    gstRatePct,
    gstAmountUsd,
    totalWithGstUsd,
    monthlyEmiUsd: Math.round(totalWithGstUsd / 12),
    shipByDate: core.shipByDate,
    leadTimeDays,
    breakdown: core.breakdown,
    selectedDiamond,
  };
}

/**
 * Computes pure USD price delta when switching a single field (metalSlug, headSlug, sideType).
 */
export function computeOptionDeltaUsd(
  current: BuilderV2State,
  candidatePatch: Partial<BuilderV2State>
): number {
  const base = calculateBuilderV2Pricing(current, "USD").settingPrice;
  const next = calculateBuilderV2Pricing(sanitizeBuilderV2State({ ...current, ...candidatePatch }), "USD").settingPrice;
  return next - base;
}

export function trackBuilderEvent(
  eventName:
    | "builder_step_reached"
    | "builder_option_changed"
    | "builder_price_drawer_opened"
    | "builder_cta_clicked",
  payload: Record<string, string | number | boolean | null>
): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent("aurea-builder-analytics", {
        detail: { eventName, flag: "v2", ts: Date.now(), ...payload },
      })
    );
  } catch {
    // ignore analytics errors cleanly
  }
}
