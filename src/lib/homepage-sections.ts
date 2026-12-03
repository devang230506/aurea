import {
  CATEGORY_PHOTO_TILES,
  ENGAGEMENT_RING_STYLES,
  GIFTING_CATEGORIES,
  MISSION_SLIDES,
  TRUST_PILLARS,
} from "./emerald-content";
import { POPULAR_STYLES } from "./home-data";
import { DIAMOND_SHAPES } from "./shapes";
import { SOCIAL_PROOF } from "./social-proof";

export type HomepageSectionId =
  | "curated-silhouettes"
  | "loose-shapes"
  | "atelier-edit"
  | "ring-styles"
  | "milestone-jewellery"
  | "design-lab-teaser"
  | "showroom"
  | "trust-pillars"
  | "brand-mission"
  | "social-proof";

export interface SilhouetteItem {
  id: string;
  title: string;
  href: string;
  image: string;
  category?: string;
  shape?: string;
  alt: string;
}

export interface MilestoneItem {
  id: string;
  occasion: "engagement" | "anniversary" | "birth" | "wedding";
  title: string;
  desc: string;
  href: string;
  image: string;
  category?: string;
  alt: string;
}

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  domId: string;
  eyebrow: string;
  title: string;
  dataSource: string;
  minItems: number;
  fallbackBehavior: "curated-shapes" | "curated-milestones" | "hide";
  linkTarget: string;
  getPrimaryCount: () => number;
  getFallbackCount: () => number;
}

/**
 * Curated Shapes fallback when primary Category Silhouettes fail minItems check.
 */
export const CURATED_SILHOUETTES_FALLBACK: SilhouetteItem[] = DIAMOND_SHAPES.slice(0, 8).map(
  (s) => ({
    id: `fallback-shape-${s.id.toLowerCase()}`,
    title: `${s.label} Cut`,
    href: `/diamonds?shape=${encodeURIComponent(s.queryShape)}`,
    image: s.localImage,
    shape: s.id,
    alt: s.alt,
  })
);

/**
 * Curated Milestone Occasions fallback — all links target real filtered views on /diamonds.
 */
export const MILESTONE_OCCASIONS_FALLBACK: MilestoneItem[] = [
  {
    id: "milestone-engagement",
    occasion: "engagement",
    title: "Engagement Solitaires",
    desc: "GIA & IGI center diamonds ready for bespoke setting",
    href: "/diamonds?occasion=engagement",
    image: GIFTING_CATEGORIES[0]?.image ?? "",
    category: "Engagement",
    alt: "Engagement solitaire diamond ring milestone gift",
  },
  {
    id: "milestone-anniversary",
    occasion: "anniversary",
    title: "Anniversary Editions",
    desc: "Eternity pavé and high-clarity natural & lab heirlooms",
    href: "/diamonds?occasion=anniversary",
    image: GIFTING_CATEGORIES[1]?.image ?? "",
    category: "Earrings",
    alt: "Diamond anniversary fine jewellery gift",
  },
  {
    id: "milestone-birth",
    occasion: "birth",
    title: "Birth & Push Presents",
    desc: "Memorable solitaire drops and radiant cuts crafted in gold",
    href: "/diamonds?occasion=birth",
    image: GIFTING_CATEGORIES[2]?.image ?? "",
    category: "Bracelets",
    alt: "Diamond bracelet milestone celebration gift",
  },
  {
    id: "milestone-wedding",
    occasion: "wedding",
    title: "Wedding Day Signatures",
    desc: "Classic matched diamond accents for the ceremony",
    href: "/diamonds?occasion=wedding",
    image: GIFTING_CATEGORIES[3]?.image ?? "",
    category: "Necklaces",
    alt: "Diamond pendant wedding day signature",
  },
];

export const HOMEPAGE_SECTION_REGISTRY: readonly HomepageSectionConfig[] = [
  {
    id: "curated-silhouettes",
    domId: "shop-by-category",
    eyebrow: "Curated Silhouettes",
    title: "Shop by category",
    dataSource: "CATEGORY_PHOTO_TILES",
    minItems: 4,
    fallbackBehavior: "curated-shapes",
    linkTarget: "/diamonds",
    getPrimaryCount: () => CATEGORY_PHOTO_TILES.length,
    getFallbackCount: () => CURATED_SILHOUETTES_FALLBACK.length,
  },
  {
    id: "loose-shapes",
    domId: "diamond-shapes",
    eyebrow: "Certified Loose Stones",
    title: "Find your perfect cut",
    dataSource: "DIAMOND_SHAPES",
    minItems: 6,
    fallbackBehavior: "hide",
    linkTarget: "/diamonds",
    getPrimaryCount: () => DIAMOND_SHAPES.length,
    getFallbackCount: () => 0,
  },
  {
    id: "atelier-edit",
    domId: "editorial-carousel",
    eyebrow: "Atelier Edit",
    title: "Most-loved signatures",
    dataSource: "POPULAR_STYLES",
    minItems: 4,
    fallbackBehavior: "hide",
    linkTarget: "/design-lab",
    getPrimaryCount: () => POPULAR_STYLES.length,
    getFallbackCount: () => 0,
  },
  {
    id: "ring-styles",
    domId: "ring-styles",
    eyebrow: "Engagement Ring Settings",
    title: "Signature ring styles",
    dataSource: "ENGAGEMENT_RING_STYLES",
    minItems: 2,
    fallbackBehavior: "hide",
    linkTarget: "/design-lab",
    getPrimaryCount: () => ENGAGEMENT_RING_STYLES.length,
    getFallbackCount: () => 0,
  },
  {
    id: "milestone-jewellery",
    domId: "gifting",
    eyebrow: "Milestone Jewellery",
    title: "Designed to mark what endures",
    dataSource: "GIFTING_CATEGORIES",
    minItems: 3,
    fallbackBehavior: "curated-milestones",
    linkTarget: "/diamonds",
    getPrimaryCount: () => GIFTING_CATEGORIES.length,
    getFallbackCount: () => MILESTONE_OCCASIONS_FALLBACK.length,
  },
  {
    id: "design-lab-teaser",
    domId: "ring-configurator",
    eyebrow: "3D Atelier Studio",
    title: "Design your own bespoke solitaire",
    dataSource: "LIVE_CONFIGURATOR",
    minItems: 1,
    fallbackBehavior: "hide",
    linkTarget: "/design-lab",
    getPrimaryCount: () => 1,
    getFallbackCount: () => 1,
  },
  {
    id: "showroom",
    domId: "showroom",
    eyebrow: "Private Showrooms",
    title: "Experience AUREA in person or online",
    dataSource: "SHOWROOM_CONTENT",
    minItems: 1,
    fallbackBehavior: "hide",
    linkTarget: "/contact",
    getPrimaryCount: () => 1,
    getFallbackCount: () => 1,
  },
  {
    id: "trust-pillars",
    domId: "trust-pillars",
    eyebrow: "The AUREA Guarantee",
    title: "Built on transparent confidence",
    dataSource: "TRUST_PILLARS",
    minItems: 3,
    fallbackBehavior: "hide",
    linkTarget: "/faq",
    getPrimaryCount: () => TRUST_PILLARS.length,
    getFallbackCount: () => 0,
  },
  {
    id: "brand-mission",
    domId: "brand-mission",
    eyebrow: "Our Mission & Provenance",
    title: "Traceable provenance & recycled craft",
    dataSource: "MISSION_SLIDES",
    minItems: 1,
    fallbackBehavior: "hide",
    linkTarget: "/design-lab",
    getPrimaryCount: () => MISSION_SLIDES.length,
    getFallbackCount: () => 0,
  },
  {
    id: "social-proof",
    domId: "social-proof",
    eyebrow: "Client & Press Stories",
    title: "Stories from the atelier",
    dataSource: "SOCIAL_PROOF",
    minItems: 1,
    fallbackBehavior: "hide",
    linkTarget: "/diamonds",
    getPrimaryCount: () => SOCIAL_PROOF.filter((entry) => entry.type === "review").length,
    getFallbackCount: () => 0,
  },
];

export interface ResolvedHomepageSection {
  id: HomepageSectionId;
  sectionNumber: string;
  domId: string;
  usedFallback: boolean;
  config: HomepageSectionConfig;
}

/**
 * Resolves only visible sections with continuous sequential numbering (01, 02, 03...).
 * Sections failing minItems with no valid fallback are excluded completely so gaps never appear.
 */
export function resolveHomepageSections(
  configs: readonly HomepageSectionConfig[] = HOMEPAGE_SECTION_REGISTRY
): ResolvedHomepageSection[] {
  const active: Omit<ResolvedHomepageSection, "sectionNumber">[] = [];

  for (const cfg of configs) {
    const primaryCount = cfg.getPrimaryCount();
    if (primaryCount >= cfg.minItems) {
      active.push({ id: cfg.id, domId: cfg.domId, usedFallback: false, config: cfg });
      continue;
    }

    const fallbackCount = cfg.getFallbackCount();
    if (cfg.fallbackBehavior !== "hide" && fallbackCount >= cfg.minItems) {
      console.warn(
        `[HomepageSection] Section "${cfg.id}" fell back to curated list (${primaryCount} < min ${cfg.minItems}).`
      );
      active.push({ id: cfg.id, domId: cfg.domId, usedFallback: true, config: cfg });
      continue;
    }

    console.warn(
      `[HomepageSection] Section "${cfg.id}" omitted completely (${primaryCount} < min ${cfg.minItems}, no valid fallback).`
    );
  }

  return active.map((entry, idx) => ({
    ...entry,
    sectionNumber: String(idx + 1).padStart(2, "0"),
  }));
}
