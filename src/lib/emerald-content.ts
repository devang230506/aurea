// CMS-ready typed content config for the AUREA Emerald & Ivory storefront.
// All copy, offers, categories, tiles, and editorial collections are driven from here.
import { DIAMOND_SHAPES } from "./shapes";
import { CATEGORY_CARD_TILES, STYLE_CARD_TILES } from "./card-content";

export interface MegaMenuColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface MegaMenuItem {
  id: string;
  label: string;
  href: string;
  hasMenu?: boolean;
  columns: MegaMenuColumn[];
  promo: {
    title: string;
    subtitle: string;
    image: string;
    href: string;
  };
}

export const ANNOUNCEMENT_CONFIG = {
  rotatingOffers: [
    "Complimentary 14K Diamond Studs on orders over $1,500 · Code: EMERALD",
    "Free Insured Express Shipping & 30-Day Returns on Every Order",
    "Book a Private Virtual Consultation with an AUREA Gemologist",
  ],
  urgencyCutoff: "Insured global delivery & complimentary first resize",
};

const PROMO_IMAGES = {
  ring: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
  pave: "https://images.unsplash.com/photo-1607703829739-c05b7beddf60?auto=format&fit=crop&w=800&q=85",
  halo: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=85",
  earrings: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
  bracelet: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
  necklace: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
  gemstone: "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=85",
  showroom: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
};

export const MEGA_MENU_ITEMS: MegaMenuItem[] = [
  {
    id: "rings",
    label: "Rings",
    href: "/design-lab",
    hasMenu: true,
    columns: [
      { heading: "Engagement Rings", links: [{ label: "Engagement Rings", href: "/design-lab" }, { label: "Solitaire", href: "/design-lab?bs=Solitaire" }] },
      { heading: "Wedding Rings", links: [{ label: "Women's Wedding", href: "/diamonds?occasion=wedding" }, { label: "Men's Wedding", href: "/design-lab?metal=platinum&w=5" }] },
      { heading: "Shop by Style", links: [{ label: "Nature-Inspired", href: "/design-lab?bs=Marquise+Floral" }, { label: "Three Stone", href: "/design-lab?hs=Prongs+with+Diamonds" }, { label: "Bezel", href: "/design-lab?hs=Bezel" }] },
      { heading: "Shop by Shape", links: [{ label: "Oval", href: "/diamonds?shape=Oval" }, { label: "Emerald", href: "/diamonds?shape=Emerald" }, { label: "Cushion", href: "/diamonds?shape=Cushion" }] },
    ],
    promo: { title: "Bespoke 3D Design Lab", subtitle: "Explore a custom ring setting", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/design-lab" },
  },
  {
    id: "diamonds",
    label: "Diamonds",
    href: "/diamonds",
    columns: [], promo: { title: "Explore Diamonds", subtitle: "Browse the diamond collection", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/diamonds" },
  },
  {
    id: "jewelry",
    label: "Jewelry",
    href: "/#shop-by-category",
    columns: [], promo: { title: "Jewelry", subtitle: "Browse the jewelry collection", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/#shop-by-category" },
  },
  {
    id: "gemstones",
    label: "Gemstones",
    href: "/diamonds?shape=Emerald",
    columns: [], promo: { title: "Gemstones", subtitle: "Browse diamond shapes and stones", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/diamonds" },
  },
  {
    id: "gifts",
    label: "Gifts",
    href: "/#gifting",
    columns: [], promo: { title: "Gifts", subtitle: "Explore the gifting collection", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/#gifting" },
  },
  {
    id: "about",
    label: "About",
    href: "/#brand-mission",
    columns: [], promo: { title: "About AUREA", subtitle: "Learn about our atelier", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/#brand-mission" },
  },
  {
    id: "stores",
    label: "Stores",
    href: "/#showroom",
    columns: [], promo: { title: "Stores", subtitle: "Book an appointment", image: "/images/placeholders/aurea-studio-placeholder.webp", href: "/#showroom" },
  },
];

export const HERO_CAMPAIGN = {
  eyebrow: "Emerald Atelier Collection",
  headlinePrefix: "Ethical brilliance,",
  headlineItalic: "crafted",
  headlineSuffix: "in emerald & gold",
  offerLine: "Save up to 40% on certified diamonds with transparent AI quality scoring & complimentary resizing.",
  primaryCta: { label: "Design Your Ring", href: "/design-lab" },
  secondaryCta: { label: "Explore Diamonds", href: "/diamonds" },
  posterImage: PROMO_IMAGES.ring,
};

export const CATEGORY_PHOTO_TILES = CATEGORY_CARD_TILES;

export const LOOSE_STONE_SHAPES = DIAMOND_SHAPES;

export const SEASONAL_OFFER_BANNER = {
  eyebrow: "Seasonal Atelier Event",
  headline: "Complimentary 0.50 CT Lab Diamond Studs",
  description: "Receive a matched pair of certified diamond studs in 14K gold with any setting + diamond order over $1,500.",
  ctaLabel: "Shop Qualifying Diamonds",
  ctaHref: "/diamonds",
  code: "EMERALD",
};

export const ENGAGEMENT_RING_STYLES = STYLE_CARD_TILES;

export const GIFTING_CATEGORIES = [
  { title: "Engagement Milestones", desc: "GIA & IGI center stones ready for bespoke setting", href: "/diamonds?occasion=engagement", image: PROMO_IMAGES.ring },
  { title: "Anniversary Bands & Drops", desc: "Stackable pavé & radiant heirloom silhouettes", href: "/diamonds?occasion=anniversary", image: PROMO_IMAGES.pave },
  { title: "Birth & Push Presents", desc: "Pear drops & keepsake stones crafted in 18K gold", href: "/diamonds?occasion=birth", image: PROMO_IMAGES.necklace },
  { title: "Wedding Day Signatures", desc: "Classic matched diamond accents for the ceremony", href: "/diamonds?occasion=wedding", image: PROMO_IMAGES.earrings },
] as const;

export const GIFTING_PRICE_PILLS = [
  { label: "Under $500", href: "/diamonds?priceMax=500" },
  { label: "Under $1,000", href: "/diamonds?priceMax=1000" },
  { label: "Under $2,000", href: "/diamonds?priceMax=2000" },
] as const;

export const SHOWROOM_CONTENT = {
  eyebrow: "Private Showrooms",
  headline: "Experience AUREA in person or online",
  description:
    "Meet one-on-one with a GIA-trained gemologist to compare loose stones under studio magnification and try on signature settings.",
  image: PROMO_IMAGES.showroom,
  primaryCta: { label: "Book Appointment", href: "/contact?subject=Showroom+Appointment" },
  secondaryCta: { label: "Virtual Consultation", href: "/contact?subject=Virtual+Consultation" },
};

export const TRUST_PILLARS = [
  { id: "shipping", icon: "truck" as const, metric: 30, suffix: "-Day", title: "Free Shipping & Returns", desc: "Insured express delivery and complimentary 30-day returns." },
  { id: "warranty", icon: "shield" as const, metric: null, suffix: "", title: "Lifetime Warranty", desc: "Complimentary prong tightening, polishing, and rhodium care." },
  { id: "support", icon: "headphones" as const, metric: 24, suffix: "/7", title: "Gemologist Support", desc: "Direct access to non-commissioned GIA-trained specialists." },
  { id: "upgrade", icon: "trending-up" as const, metric: 100, suffix: "%", title: "Diamond Upgrade", desc: "Trade in your natural diamond anytime for 100% original value." },
  { id: "resizing", icon: "ruler" as const, metric: null, suffix: "", title: "Free Resizing", desc: "Complimentary ring resizing within your first year." },
] as const;

export const MISSION_SLIDES = [
  {
    id: "origins",
    eyebrow: "01 / Ethically Traceable",
    title: "100% Recycled Precious Metals",
    desc: "Every AUREA setting is cast in SCS-certified recycled gold and platinum with zero newly mined alloy.",
    image: PROMO_IMAGES.ring,
    href: "/design-lab",
  },
  {
    id: "grading",
    eyebrow: "02 / Institutional Rigor",
    title: "GIA, IGI & GCAL Certified",
    desc: "We screen out cloudy, off-cut stones and pair each diamond with an independent optical score.",
    image: PROMO_IMAGES.gemstone,
    href: "/diamonds",
  },
  {
    id: "craft",
    eyebrow: "03 / Hand-Set in Atelier",
    title: "Built to Order for Eternity",
    desc: "Each ring is sculpted to your exact millimeter diamond dimensions and inspected under 40× magnification.",
    image: PROMO_IMAGES.halo,
    href: "/design-lab",
  },
] as const;

// Ring and category tiles are maintained in card-content.ts as one typed image registry.

export const INSTAGRAM_GALLERY = [
  { alt: "Solitaire emerald ring on linen", image: PROMO_IMAGES.ring },
  { alt: "Diamond pavé band detail", image: PROMO_IMAGES.pave },
  { alt: "Colombian emerald pendant", image: PROMO_IMAGES.gemstone },
  { alt: "Diamond tennis bracelet", image: PROMO_IMAGES.bracelet },
] as const;
