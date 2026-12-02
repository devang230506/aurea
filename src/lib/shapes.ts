export interface CanonicalShape {
  id: string;
  slug: string;
  label: string;
  queryShape: string;
  facetNote: string;
  localImage: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Single source of truth for all 10 canonical diamond shapes across:
 * - Home "Curated Shapes / Find your perfect cut" carousel
 * - Curated Silhouettes fallback
 * - /diamonds inventory & filters
 * - Design Lab catalog compatibility
 * - /dev/image-check QA inspector
 */
export const DIAMOND_SHAPES: readonly CanonicalShape[] = [
  {
    id: "Round",
    slug: "round",
    label: "Round",
    queryShape: "Round",
    facetNote: "58 Facets · Maximum Fire",
    localImage: "/images/shapes/shape-round.webp",
    width: 400,
    height: 400,
    alt: "Round brilliant-cut diamond with 58 symmetrical star and pavilion facets",
  },
  {
    id: "Princess",
    slug: "princess",
    label: "Princess",
    queryShape: "Princess",
    facetNote: "Square · Architectural",
    localImage: "/images/shapes/shape-princess.webp",
    width: 400,
    height: 400,
    alt: "Princess square-cut diamond with sharp chevron crown facets",
  },
  {
    id: "Emerald",
    slug: "emerald",
    label: "Emerald",
    queryShape: "Emerald",
    facetNote: "Step Cut · Hall of Mirrors",
    localImage: "/images/shapes/shape-emerald.webp",
    width: 400,
    height: 400,
    alt: "Emerald-cut diamond with elongated octagonal hall-of-mirrors step facets",
  },
  {
    id: "Oval",
    slug: "oval",
    label: "Oval",
    queryShape: "Oval",
    facetNote: "Brilliant · Finger-Flattering",
    localImage: "/images/shapes/shape-oval.webp",
    width: 400,
    height: 400,
    alt: "Oval brilliant-cut diamond with elongated elliptical symmetry",
  },
  {
    id: "Pear",
    slug: "pear",
    label: "Pear",
    queryShape: "Pear",
    facetNote: "Teardrop · Graceful Taper",
    localImage: "/images/shapes/shape-pear.webp",
    width: 400,
    height: 400,
    alt: "Pear teardrop-cut diamond with tapered apex and rounded base",
  },
  {
    id: "Cushion",
    slug: "cushion",
    label: "Cushion",
    queryShape: "Cushion",
    facetNote: "Pillow · Vintage Romance",
    localImage: "/images/shapes/shape-cushion.webp",
    width: 400,
    height: 400,
    alt: "Cushion modified brilliant diamond with soft rounded pillow corners",
  },
  {
    id: "Radiant",
    slug: "radiant",
    label: "Radiant",
    queryShape: "Radiant",
    facetNote: "70 Facets · Crushed Ice",
    localImage: "/images/shapes/shape-radiant.webp",
    width: 400,
    height: 400,
    alt: "Radiant rectangular-cut diamond with trimmed corners and brilliant crushed-ice facets",
  },
  {
    id: "Marquise",
    slug: "marquise",
    label: "Marquise",
    queryShape: "Marquise",
    facetNote: "Navette · Regal Silhouette",
    localImage: "/images/shapes/shape-marquise.webp",
    width: 400,
    height: 400,
    alt: "Marquise navette-cut diamond with elongated double-pointed ends",
  },
  {
    id: "Asscher",
    slug: "asscher",
    label: "Asscher",
    queryShape: "Asscher",
    facetNote: "Octagonal · Art Deco",
    localImage: "/images/shapes/shape-asscher.webp",
    width: 400,
    height: 400,
    alt: "Asscher octagonal square step-cut diamond with concentric Art Deco windmills",
  },
  {
    id: "Heart",
    slug: "heart",
    label: "Heart",
    queryShape: "Heart",
    facetNote: "Symmetrical · Bespoke",
    localImage: "/images/shapes/shape-heart.webp",
    width: 400,
    height: 400,
    alt: "Heart brilliant-cut diamond with defined cleft and curved lobes",
  },
] as const;

export const CANONICAL_SHAPE_IDS: string[] = DIAMOND_SHAPES.map((s) => s.id);

export function findCanonicalShape(shapeOrSlug: string | null | undefined) {
  if (!shapeOrSlug) return undefined;
  const norm = shapeOrSlug.trim().toLowerCase().replace(/-cut$/, "");
  return DIAMOND_SHAPES.find(
    (s) => s.id.toLowerCase() === norm || s.slug.toLowerCase() === norm
  );
}
