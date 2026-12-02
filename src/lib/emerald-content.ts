// CMS-ready typed content config for the AUREA Emerald & Ivory storefront.
// All copy, offers, categories, tiles, and editorial collections are driven from here.

export interface MegaMenuColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface MegaMenuItem {
  id: string;
  label: string;
  href: string;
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
  urgencyCutoff: "Order within 4h 20m for dispatch this week",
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

const STANDARD_COLUMNS = (baseHref: string): MegaMenuColumn[] => [
  {
    heading: "Design Your Own",
    links: [
      { label: "Start With a Diamond", href: "/diamonds" },
      { label: "Start With a Setting", href: "/design-lab" },
      { label: "3D Ring Design Lab", href: "/design-lab" },
    ],
  },
  {
    heading: "Shop by Shape",
    links: [
      { label: "Oval & Round", href: "/diamonds?shape=Oval" },
      { label: "Emerald & Asscher", href: "/diamonds?shape=Emerald" },
      { label: "Cushion & Pear", href: "/diamonds?shape=Cushion" },
    ],
  },
  {
    heading: "Styles",
    links: [
      { label: "Solitaire & Hidden Halo", href: baseHref },
      { label: "Nature-Inspired & Vintage", href: baseHref },
      { label: "Three Stone & Bezel", href: baseHref },
    ],
  },
  {
    heading: "Guides",
    links: [
      { label: "Ring Size Guide", href: "/design-lab" },
      { label: "4Cs & GIA Grading", href: "/diamonds" },
      { label: "Natural vs. Lab-Grown", href: "/#diamond-types" },
    ],
  },
  {
    heading: "Featured",
    links: [
      { label: "Signature Atelier", href: "/#editorial-carousel" },
      { label: "Ready to Ship", href: "/diamonds" },
      { label: "Top Rated Pieces", href: "/#editorial-carousel" },
    ],
  },
];

export const MEGA_MENU_ITEMS: MegaMenuItem[] = [
  {
    id: "engagement-rings",
    label: "Engagement Rings",
    href: "/design-lab",
    columns: STANDARD_COLUMNS("/design-lab"),
    promo: { title: "Bespoke 3D Design Lab", subtitle: "Craft your setting in real time", image: PROMO_IMAGES.ring, href: "/design-lab" },
  },
  {
    id: "wedding-rings",
    label: "Wedding Rings",
    href: "/design-lab",
    columns: STANDARD_COLUMNS("/design-lab"),
    promo: { title: "Eternity & Pavé Bands", subtitle: "Matched in 18K gold & platinum", image: PROMO_IMAGES.pave, href: "/design-lab" },
  },
  {
    id: "diamonds",
    label: "Diamonds",
    href: "/diamonds",
    columns: STANDARD_COLUMNS("/diamonds"),
    promo: { title: "50,000+ Certified Stones", subtitle: "GIA, IGI & GCAL verified", image: PROMO_IMAGES.gemstone, href: "/diamonds" },
  },
  {
    id: "jewelry",
    label: "Jewelry",
    href: "/#shop-by-category",
    columns: STANDARD_COLUMNS("/#editorial-carousel"),
    promo: { title: "Fine Everyday Silhouettes", subtitle: "Studs, tennis bracelets & drops", image: PROMO_IMAGES.earrings, href: "/#shop-by-category" },
  },
  {
    id: "gemstones",
    label: "Gemstones",
    href: "/diamonds?shape=Emerald",
    columns: STANDARD_COLUMNS("/diamonds"),
    promo: { title: "Colombian Emerald & Sapphire", subtitle: "Ethically sourced center stones", image: PROMO_IMAGES.gemstone, href: "/diamonds" },
  },
  {
    id: "gifts",
    label: "Gifts",
    href: "/#gifting",
    columns: STANDARD_COLUMNS("/#gifting"),
    promo: { title: "Curated Milestone Gifts", subtitle: "Under $250, $500 & $1,000", image: PROMO_IMAGES.necklace, href: "/#gifting" },
  },
  {
    id: "about",
    label: "About",
    href: "/#brand-mission",
    columns: STANDARD_COLUMNS("/#brand-mission"),
    promo: { title: "Beyond Conflict-Free", subtitle: "100% recycled precious metals", image: PROMO_IMAGES.halo, href: "/#brand-mission" },
  },
  {
    id: "stores",
    label: "Stores",
    href: "/#showroom",
    columns: STANDARD_COLUMNS("/#showroom"),
    promo: { title: "Visit Our Showrooms", subtitle: "Private gemologist appointments", image: PROMO_IMAGES.showroom, href: "/#showroom" },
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

export const CATEGORY_PHOTO_TILES = [
  { title: "Engagement", href: "/design-lab", image: PROMO_IMAGES.ring },
  { title: "Women's Wedding", href: "/design-lab", image: PROMO_IMAGES.pave },
  { title: "Men's Wedding", href: "/design-lab", image: "https://images.unsplash.com/photo-1584115838497-f317f7455abe?auto=format&fit=crop&w=800&q=85" },
  { title: "Gemstone", href: "/diamonds?shape=Emerald", image: PROMO_IMAGES.gemstone },
  { title: "Earrings", href: "/#editorial-carousel", image: PROMO_IMAGES.earrings },
  { title: "Necklaces", href: "/#editorial-carousel", image: PROMO_IMAGES.necklace },
  { title: "Bracelets", href: "/#editorial-carousel", image: PROMO_IMAGES.bracelet },
  { title: "Rings", href: "/#ring-styles", image: PROMO_IMAGES.halo },
] as const;

export const LOOSE_STONE_SHAPES = [
  { id: "Round", label: "Round", facetNote: "58 Facets · Maximum Fire", queryShape: "Round" },
  { id: "Oval", label: "Oval", facetNote: "Brilliant · Finger-Flattering", queryShape: "Oval" },
  { id: "Emerald", label: "Emerald", facetNote: "Step Cut · Hall of Mirrors", queryShape: "Emerald" },
  { id: "Cushion", label: "Cushion", facetNote: "Pillow · Vintage Romance", queryShape: "Cushion" },
  { id: "Princess", label: "Princess", facetNote: "Square · Architectural", queryShape: "Princess" },
  { id: "Pear", label: "Pear", facetNote: "Teardrop · Graceful Taper", queryShape: "Pear" },
  { id: "Radiant", label: "Radiant", facetNote: "70 Facets · Crushed Ice", queryShape: "Radiant" },
  { id: "Marquise", label: "Marquise", facetNote: "Navette · Regal Silhouette", queryShape: "Marquise" },
  { id: "Asscher", label: "Asscher", facetNote: "Octagonal · Art Deco", queryShape: "Asscher" },
  { id: "Heart", label: "Heart", facetNote: "Symmetrical · Bespoke Symbol", queryShape: "Heart" },
] as const;

export const SEASONAL_OFFER_BANNER = {
  eyebrow: "Seasonal Atelier Event",
  headline: "Complimentary 0.50 CT Lab Diamond Studs",
  description: "Receive a matched pair of certified diamond studs in 14K gold with any setting + diamond order over $1,500.",
  ctaLabel: "Shop Qualifying Diamonds",
  ctaHref: "/diamonds",
  code: "EMERALD",
};

export const ENGAGEMENT_RING_STYLES = [
  { title: "Nature-Inspired", desc: "Botanical gallery vines & leaf prongs", href: "/design-lab?bs=Marquise+Floral", image: "https://images.unsplash.com/photo-1512163143273-bde0e3cc7407?auto=format&fit=crop&w=800&q=85" },
  { title: "Vintage", desc: "Art Deco milgrain & heirloom filigree", href: "/design-lab?bs=Harmony", image: "https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?auto=format&fit=crop&w=800&q=85" },
  { title: "Three Stone", desc: "Tapered baguettes & side brilliants", href: "/design-lab?hs=Prongs+with+Diamonds", image: "https://images.unsplash.com/photo-1613945407943-59cd755fd69e?auto=format&fit=crop&w=800&q=85" },
  { title: "Solitaire", desc: "Architectural purity in gold or platinum", href: "/design-lab?bs=Solitaire", image: PROMO_IMAGES.ring },
  { title: "Bridal Sets", desc: "Flush-fit contoured engagement & wedding pairs", href: "/design-lab?bs=Halfway+Pave", image: PROMO_IMAGES.pave },
  { title: "Bezel", desc: "Sleek protective collar with modern lines", href: "/design-lab?hs=Bezel", image: "https://images.unsplash.com/photo-1598560917807-1bae44bd2be8?auto=format&fit=crop&w=800&q=85" },
] as const;

export const GIFTING_CATEGORIES = [
  { title: "Anniversary Bands", desc: "Stackable pavé & eternity silhouettes", href: "/design-lab", image: PROMO_IMAGES.pave },
  { title: "Everyday Studs & Hoops", desc: "Luminous 14K & 18K essentials", href: "/#editorial-carousel", image: PROMO_IMAGES.earrings },
  { title: "Tennis Bracelets", desc: "Fluid bezel & four-prong brilliance", href: "/#editorial-carousel", image: PROMO_IMAGES.bracelet },
  { title: "Pendant Necklaces", desc: "Solitaire drops & heirloom lockets", href: "/#editorial-carousel", image: PROMO_IMAGES.necklace },
] as const;

export const GIFTING_PRICE_PILLS = [
  { label: "Under $250", href: "/diamonds" },
  { label: "Under $500", href: "/diamonds" },
  { label: "Under $1,000", href: "/diamonds" },
] as const;

export const SHOWROOM_CONTENT = {
  eyebrow: "Private Showrooms",
  headline: "Experience AUREA in person or online",
  description:
    "Meet one-on-one with a GIA-trained gemologist to compare loose stones under studio magnification and try on signature settings.",
  image: PROMO_IMAGES.showroom,
  primaryCta: { label: "Book Appointment", href: "/design-lab" },
  secondaryCta: { label: "Virtual Consultation", href: "/diamonds" },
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

export const SOCIAL_REVIEWS = [
  { author: "Elena V.", location: "New York", rating: 5, text: "The emerald-cut stone matched its exact 3D Design Lab dimensions down to the millimeter." },
  { author: "Arjun M.", location: "San Francisco", rating: 5, text: "Booked a virtual gemologist session and saved over $3,200 compared to traditional jewelers." },
  { author: "Claire D.", location: "Chicago", rating: 5, text: "The recycled 18K yellow gold tulip setting arrived ahead of the ship-by date. Unmatched craft." },
] as const;

export const INSTAGRAM_GALLERY = [
  { alt: "Solitaire emerald ring on linen", image: PROMO_IMAGES.ring },
  { alt: "Diamond pavé band detail", image: PROMO_IMAGES.pave },
  { alt: "Colombian emerald pendant", image: PROMO_IMAGES.gemstone },
  { alt: "Diamond tennis bracelet", image: PROMO_IMAGES.bracelet },
] as const;
