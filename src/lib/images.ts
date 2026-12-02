import { DIAMOND_SHAPES, findCanonicalShape } from "./shapes";

export const BRAND_PLACEHOLDER_IMAGE = "/images/placeholders/aurea-studio-placeholder.webp";

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  Engagement: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
  "Women's Wedding": "https://images.unsplash.com/photo-1607703829739-c05b7beddf60?auto=format&fit=crop&w=800&q=85",
  "Men's Wedding": "https://images.unsplash.com/photo-1584115838497-f317f7455abe?auto=format&fit=crop&w=800&q=85",
  Wedding: "https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?auto=format&fit=crop&w=800&q=85",
  Rings: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=85",
  Earrings: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
  Necklaces: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
  Bracelets: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
  Gemstone: "/images/shapes/shape-emerald.webp",
};

export interface ImageResolvableItem {
  id?: string;
  title?: string;
  name?: string;
  image?: string | null;
  shape?: string | null;
  category?: string | null;
  alt?: string | null;
  imagePending?: boolean;
  published?: boolean;
}

export interface ResolvedImage {
  src: string;
  alt: string;
  source: "item" | "shape" | "category" | "placeholder";
}

function belongsToDifferentShape(imageUrl: string, targetShapeSlug: string): boolean {
  const lower = imageUrl.toLowerCase();
  const shapeFileMatch = lower.match(/shape-([a-z]+)\.webp/);
  if (shapeFileMatch && shapeFileMatch[1] !== targetShapeSlug) {
    return true;
  }
  return false;
}

/**
 * Single image resolver for every card and tile across AUREA:
 * 1) Item's own verified photo (unless imagePending or cross-shape mismatch)
 * 2) Shape's registry image (never another shape's photo)
 * 3) Category image
 * 4) Branded neutral placeholder
 */
export function getImage(item: ImageResolvableItem): ResolvedImage {
  const label = item.title || item.name || item.category || item.shape || "AUREA Fine Jewellery";
  const matchedShape = findCanonicalShape(item.shape);

  if (item.imagePending !== true && typeof item.image === "string") {
    const trimmed = item.image.trim();
    if (
      trimmed.length > 0 &&
      trimmed !== BRAND_PLACEHOLDER_IMAGE &&
      (!matchedShape || !belongsToDifferentShape(trimmed, matchedShape.slug))
    ) {
      return {
        src: trimmed,
        alt: (item.alt && item.alt.trim()) || (matchedShape ? matchedShape.alt : `${label}`),
        source: "item",
      };
    }
  }

  if (matchedShape) {
    return {
      src: matchedShape.localImage,
      alt: (item.alt && item.alt.trim()) || matchedShape.alt,
      source: "shape",
    };
  }

  if (item.category && CATEGORY_IMAGE_MAP[item.category]) {
    return {
      src: CATEGORY_IMAGE_MAP[item.category],
      alt: (item.alt && item.alt.trim()) || `${label} (${item.category})`,
      source: "category",
    };
  }

  return {
    src: BRAND_PLACEHOLDER_IMAGE,
    alt: (item.alt && item.alt.trim()) || `${label} — image preview pending`,
    source: "placeholder",
  };
}

/**
 * Admin rule: products cannot be published without a real verified non-placeholder image.
 */
export function canPublishAdminProduct(item: ImageResolvableItem): {
  ok: boolean;
  reason?: string;
} {
  if (item.imagePending) {
    return { ok: false, reason: "Cannot publish while supplier image is flagged pending." };
  }
  const trimmed = (item.image || "").trim();
  if (!trimmed || trimmed === BRAND_PLACEHOLDER_IMAGE) {
    return { ok: false, reason: "A product image is required before publishing." };
  }
  const matchedShape = findCanonicalShape(item.shape);
  if (matchedShape && belongsToDifferentShape(trimmed, matchedShape.slug)) {
    return {
      ok: false,
      reason: `Product image does not match assigned shape (${matchedShape.id}).`,
    };
  }
  return { ok: true };
}

/**
 * Supplier sync helper: flags items lacking a verified image as imagePending: true.
 */
export function normalizeSupplierProduct<T extends ImageResolvableItem>(
  raw: T
): T & { imagePending: boolean } {
  const hasRealImage =
    typeof raw.image === "string" &&
    raw.image.trim().length > 0 &&
    raw.image.trim() !== BRAND_PLACEHOLDER_IMAGE;
  return {
    ...raw,
    imagePending: Boolean(raw.imagePending) || !hasRealImage,
  };
}

/**
 * Keeps image-pending supplier items out of homepage & curated collections.
 */
export function isEligibleForHomepage(item: ImageResolvableItem): boolean {
  if (item.imagePending) return false;
  if (item.published === false) return false;
  const resolved = getImage(item);
  return resolved.source !== "placeholder";
}

export function getAllShapeImageEntries() {
  return DIAMOND_SHAPES.map((s) => ({
    shape: s.id,
    slug: s.slug,
    resolved: getImage({ shape: s.id, title: s.label }),
    meta: s,
  }));
}
