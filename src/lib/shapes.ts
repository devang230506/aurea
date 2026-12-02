export interface CanonicalShape {
  id: string;
  label: string;
  queryShape: string;
  facetNote: string;
  localImage: string;
  stockImage: string;
  alt: string;
}

/**
 * Single source of truth for diamond cuts across:
 * - Home "Shop by Shape" carousel
 * - /diamonds inventory & filters
 * - Design Lab catalog compatibility
 */
export const DIAMOND_SHAPES: readonly CanonicalShape[] = [
  {
    id: "Round",
    label: "Round",
    queryShape: "Round",
    facetNote: "58 Facets · Maximum Fire",
    localImage: "/images/shapes/shape-round.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767324156-03168af8f8a5?auto=format&fit=crop&w=400&q=85",
    alt: "Round brilliant-cut diamond",
  },
  {
    id: "Oval",
    label: "Oval",
    queryShape: "Oval",
    facetNote: "Brilliant · Finger-Flattering",
    localImage: "/images/shapes/shape-oval.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767323886-164156e82e62?auto=format&fit=crop&w=400&q=85",
    alt: "Oval brilliant-cut diamond",
  },
  {
    id: "Emerald",
    label: "Emerald",
    queryShape: "Emerald",
    facetNote: "Step Cut · Hall of Mirrors",
    localImage: "/images/shapes/shape-emerald.webp",
    stockImage:
      "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=400&q=85",
    alt: "Emerald step-cut diamond",
  },
  {
    id: "Cushion",
    label: "Cushion",
    queryShape: "Cushion",
    facetNote: "Pillow · Vintage Romance",
    localImage: "/images/shapes/shape-cushion.webp",
    stockImage:
      "https://images.unsplash.com/photo-1645201233154-80125533a32c?auto=format&fit=crop&w=400&q=85",
    alt: "Cushion modified brilliant diamond",
  },
  {
    id: "Princess",
    label: "Princess",
    queryShape: "Princess",
    facetNote: "Square · Architectural",
    localImage: "/images/shapes/shape-princess.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767323908-b596494b8741?auto=format&fit=crop&w=400&q=85",
    alt: "Princess square-cut diamond",
  },
  {
    id: "Pear",
    label: "Pear",
    queryShape: "Pear",
    facetNote: "Teardrop · Graceful Taper",
    localImage: "/images/shapes/shape-pear.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767323956-a17f166fe46c?auto=format&fit=crop&w=400&q=85",
    alt: "Pear teardrop-cut diamond",
  },
  {
    id: "Radiant",
    label: "Radiant",
    queryShape: "Radiant",
    facetNote: "70 Facets · Crushed Ice",
    localImage: "/images/shapes/shape-radiant.webp",
    stockImage:
      "https://images.unsplash.com/photo-1748598603856-a60dcca806cf?auto=format&fit=crop&w=400&q=85",
    alt: "Radiant rectangular-cut diamond",
  },
  {
    id: "Marquise",
    label: "Marquise",
    queryShape: "Marquise",
    facetNote: "Navette · Regal Silhouette",
    localImage: "/images/shapes/shape-marquise.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767323968-a4214fd67511?auto=format&fit=crop&w=400&q=85",
    alt: "Marquise navette-cut diamond",
  },
  {
    id: "Asscher",
    label: "Asscher",
    queryShape: "Asscher",
    facetNote: "Octagonal · Art Deco",
    localImage: "/images/shapes/shape-asscher.webp",
    stockImage:
      "https://images.unsplash.com/photo-1750767323880-d41653e39552?auto=format&fit=crop&w=400&q=85",
    alt: "Asscher octagonal step-cut diamond",
  },
  {
    id: "Heart",
    label: "Heart",
    queryShape: "Heart",
    facetNote: "Symmetrical · Bespoke",
    localImage: "/images/shapes/shape-heart.webp",
    stockImage:
      "https://images.unsplash.com/photo-1721919850259-2a15f09caeb2?auto=format&fit=crop&w=400&q=85",
    alt: "Heart brilliant-cut diamond",
  },
] as const;

export const CANONICAL_SHAPE_IDS: string[] = DIAMOND_SHAPES.map((s) => s.id);
