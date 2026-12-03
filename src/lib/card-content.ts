export type CardTileVariant = "category" | "style";

export interface CardTileData {
  id: string;
  title: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  source: string;
  license: string;
  missingImage: string;
}

const PLACEHOLDER = "/images/placeholders/aurea-studio-placeholder.webp";
const placeholder = (alt: string) => ({
  image: PLACEHOLDER,
  alt: `${alt} image pending; neutral AUREA studio placeholder shown.`,
  source: "AUREA-generated neutral placeholder",
  license: "Internal asset; no third-party license",
});

export const CATEGORY_CARD_TILES: readonly CardTileData[] = [
  { id: "engagement", title: "Engagement", description: "", href: "/design-lab?head=hidden-halo", missingImage: "category-engagement.webp", ...placeholder("Engagement ring") },
  { id: "womens-wedding", title: "Women's Wedding", description: "", href: "/diamonds?occasion=wedding", missingImage: "category-womens-wedding.webp", ...placeholder("Women's wedding band") },
  { id: "mens-wedding", title: "Men's Wedding", description: "", href: "/design-lab?metal=platinum&w=5", missingImage: "category-mens-wedding.webp", ...placeholder("Men's wedding band") },
  { id: "gemstone", title: "Gemstone", description: "", href: "/diamonds?category=gemstone", missingImage: "category-gemstone.webp", ...placeholder("Gemstone jewelry") },
  { id: "earrings", title: "Earrings", description: "", href: "/diamonds?category=earrings", missingImage: "category-earrings.webp", ...placeholder("Diamond earrings") },
  { id: "necklaces", title: "Necklaces", description: "", href: "/diamonds?category=necklaces", missingImage: "category-necklaces.webp", ...placeholder("Diamond necklace") },
  { id: "bracelets", title: "Bracelets", description: "", href: "/diamonds?category=bracelets", missingImage: "category-bracelets.webp", ...placeholder("Diamond bracelet") },
  { id: "rings", title: "Rings", description: "", href: "/diamonds?category=rings", missingImage: "category-rings.webp", ...placeholder("Fine jewelry ring") },
];

export const STYLE_CARD_TILES: readonly CardTileData[] = [
  { id: "nature-inspired", title: "Nature-Inspired", description: "Botanical gallery vines & leaf prongs", href: "/design-lab?bs=Marquise+Floral", missingImage: "style-nature-inspired.webp", ...placeholder("Nature-inspired ring setting") },
  { id: "vintage", title: "Vintage", description: "Art Deco milgrain & heirloom filigree", href: "/design-lab?bs=Harmony", missingImage: "style-vintage.webp", ...placeholder("Vintage ring setting") },
  { id: "three-stone", title: "Three Stone", description: "Tapered baguettes & side brilliants", href: "/design-lab?hs=Prongs+with+Diamonds", missingImage: "style-three-stone.webp", ...placeholder("Three-stone ring setting") },
  { id: "solitaire", title: "Solitaire", description: "Architectural purity in gold or platinum", href: "/design-lab?bs=Solitaire", missingImage: "style-solitaire.webp", ...placeholder("Solitaire ring setting") },
  { id: "bridal-sets", title: "Bridal Sets", description: "Flush-fit contoured engagement & wedding pairs", href: "/design-lab?bs=Halfway+Pave", missingImage: "style-bridal-sets.webp", ...placeholder("Bridal ring set") },
  { id: "bezel", title: "Bezel", description: "Sleek protective collar with modern lines", href: "/design-lab?hs=Bezel", missingImage: "style-bezel.webp", ...placeholder("Bezel-set ring") },
];
