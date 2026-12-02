export const HERO_QUICK_CHIPS = [
  { label: "Engagement rings", href: "/design-lab" },
  { label: "Tennis bracelets", href: "/diamonds?shape=Round" },
  { label: "Earrings", href: "/diamonds" },
  { label: "Eternity bands", href: "/design-lab" },
  { label: "Wedding rings", href: "/design-lab" },
  { label: "Lab diamonds", href: "/diamonds?type=Lab-Grown" },
  { label: "Necklaces", href: "/diamonds" },
  { label: "Men's bands", href: "/design-lab" },
  { label: "1 carat diamonds", href: "/diamonds" },
  { label: "Oval diamonds", href: "/diamonds?shape=Oval" },
  { label: "Three stone", href: "/design-lab" },
  { label: "Pavé", href: "/design-lab" },
  { label: "Solitaire", href: "/design-lab" },
  { label: "Hidden Halo", href: "/design-lab" },
  { label: "Hoops", href: "/diamonds" },
  { label: "Stackable rings", href: "/design-lab" },
  { label: "Personalized jewelry", href: "/design-lab" },
  { label: "Pearl jewelry", href: "/diamonds" },
  { label: "Silver jewelry", href: "/diamonds" },
] as const;

export const SOCIAL_PROOF_ITEMS = [
  { source: "Forbes", quote: "Transparent AI diamond scoring that saves buyers thousands." },
  { source: "The New York Times", quote: "A rigorous, data-first approach to buying certified stones." },
  { source: "Vogue", quote: "Bespoke settings crafted with architectural precision." },
  { source: "Wall Street Journal", quote: "Brings institutional price clarity to fine jewelry." },
  { source: "GQ", quote: "The smartest starting point for an engagement ring." },
  { source: "TechCrunch", quote: "Live gemological grading meets effortless 3D customization." },
] as const;

export const DIAMOND_SHAPES_GRID = [
  { id: "Round", label: "Round" },
  { id: "Oval", label: "Oval" },
  { id: "Cushion", label: "Cushion" },
  { id: "Emerald", label: "Emerald" },
  { id: "Princess", label: "Princess" },
  { id: "Radiant", label: "Radiant" },
  { id: "Pear", label: "Pear" },
  { id: "Marquise", label: "Marquise" },
  { id: "Asscher", label: "Asscher" },
  { id: "Heart", label: "Heart" },
] as const;

export const JEWELRY_CATEGORIES = [
  {
    title: "Earrings",
    description: "Studs, hoops and drops",
    href: "/diamonds?category=earrings",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
  },
  {
    title: "Bracelets",
    description: "Tennis, cuff and bezel designs",
    href: "/diamonds?category=bracelets",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
  },
  {
    title: "Necklaces",
    description: "Pendants and tennis necklaces",
    href: "/diamonds?category=necklaces",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
  },
  {
    title: "All jewelry",
    description: "Pieces for life's most precious moments",
    href: "/design-lab",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
  },
] as const;

import { getImage, isEligibleForHomepage } from "./images";

export interface PopularStyleItem {
  id: string;
  name: string;
  category: string;
  shape?: string;
  specs: string;
  salePrice: number;
  originalPrice: number;
  discountPercent: number;
  image: string;
  hoverImage: string;
  alt: string;
  imagePending?: boolean;
  href: string;
}

const CAT_PHOTO = {
  ringSolitaire: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
  ringPave: "https://images.unsplash.com/photo-1607703829739-c05b7beddf60?auto=format&fit=crop&w=800&q=85",
  ringHalo: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=85",
  ringThreeStone: "https://images.unsplash.com/photo-1613945407943-59cd755fd69e?auto=format&fit=crop&w=800&q=85",
  ringEternity: "https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?auto=format&fit=crop&w=800&q=85",
  ringVintage: "https://images.unsplash.com/photo-1512163143273-bde0e3cc7407?auto=format&fit=crop&w=800&q=85",
  ringBezel: "https://images.unsplash.com/photo-1598560917807-1bae44bd2be8?auto=format&fit=crop&w=800&q=85",
  ringMens: "https://images.unsplash.com/photo-1584115838497-f317f7455abe?auto=format&fit=crop&w=800&q=85",
  earrings: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
  bracelets: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
  necklaces: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
};

const STYLE_TEMPLATES: {
  name: string;
  category: string;
  shape?: string;
  specs: string;
  sale: number;
  orig: number;
  image: string;
  hoverImage: string;
  href: string;
}[] = [
  { name: "14K Gold Solitaire Engagement Ring", category: "Engagement", shape: "Round", specs: "1.50ct Lab Round · E VS1", sale: 1490, orig: 2490, image: CAT_PHOTO.ringSolitaire, hoverImage: "/images/shapes/shape-round.webp", href: "/design-lab?builder=v2&head=standard-prongs&shape=round" },
  { name: "Hidden Halo Cathedral Setting", category: "Engagement", shape: "Round", specs: "18K White Gold · IGI Ideal", sale: 1890, orig: 3150, image: CAT_PHOTO.ringHalo, hoverImage: CAT_PHOTO.ringPave, href: "/design-lab?builder=v2&head=hidden-halo&metal=18k-white" },
  { name: "Four-Prong Tennis Bracelet (3.00 ctw)", category: "Bracelets", specs: "Lab-Grown · F-G VS", sale: 2190, orig: 3650, image: CAT_PHOTO.bracelets, hoverImage: CAT_PHOTO.bracelets, href: "/diamonds?category=bracelets" },
  { name: "Classic Martini Diamond Studs (1.00 ctw)", category: "Earrings", shape: "Round", specs: "Platinum 950 · GIA", sale: 1290, orig: 2150, image: CAT_PHOTO.earrings, hoverImage: "/images/shapes/shape-round.webp", href: "/diamonds?category=earrings" },
  { name: "French-Cut Pavé Eternity Band", category: "Wedding", specs: "14K Rose Gold · 1.20 ctw", sale: 980, orig: 1640, image: CAT_PHOTO.ringEternity, hoverImage: CAT_PHOTO.ringPave, href: "/design-lab?builder=v2&metal=14k-rose&band=pave-eternity" },
  { name: "Oval East-West Bezel Solitaire", category: "Engagement", shape: "Oval", specs: "2.00ct Lab Oval · D VVS2", sale: 2650, orig: 4420, image: CAT_PHOTO.ringBezel, hoverImage: "/images/shapes/shape-oval.webp", href: "/design-lab?builder=v2&head=bezel&shape=oval" },
  { name: "Three-Stone Tapered Baguette Ring", category: "Engagement", specs: "Platinum · GIA Certified", sale: 3490, orig: 5820, image: CAT_PHOTO.ringThreeStone, hoverImage: CAT_PHOTO.ringSolitaire, href: "/design-lab?builder=v2&head=prongs-with-diamonds&metal=platinum" },
  { name: "Floating Solitaire Diamond Pendant", category: "Necklaces", shape: "Round", specs: "0.75ct Round · 18K Yellow", sale: 890, orig: 1490, image: CAT_PHOTO.necklaces, hoverImage: "/images/shapes/shape-round.webp", href: "/diamonds?category=necklaces" },
  { name: "Graduated Diamond Tennis Necklace", category: "Necklaces", specs: "5.00 ctw · 14K White Gold", sale: 4290, orig: 7150, image: CAT_PHOTO.necklaces, hoverImage: CAT_PHOTO.necklaces, href: "/diamonds?category=necklaces" },
  { name: "Inside-Out Pavé Diamond Hoops", category: "Earrings", specs: "1.50 ctw · 14K Gold", sale: 1140, orig: 1900, image: CAT_PHOTO.earrings, hoverImage: CAT_PHOTO.earrings, href: "/diamonds?category=earrings" },
  { name: "Emerald-Cut Step Bezel Ring", category: "Engagement", shape: "Emerald", specs: "1.80ct Lab Emerald · E VVS1", sale: 2390, orig: 3980, image: "/images/shapes/shape-emerald.webp", hoverImage: CAT_PHOTO.ringBezel, href: "/design-lab?builder=v2&head=bezel&shape=emerald" },
  { name: "Men's Brushed Platinum Comfort Band", category: "Wedding", specs: "5mm · PT 950", sale: 1090, orig: 1820, image: CAT_PHOTO.ringMens, hoverImage: CAT_PHOTO.ringMens, href: "/design-lab?builder=v2&metal=platinum&w=5" },
  { name: "Micro-Pavé Split Shank Halo", category: "Engagement", shape: "Cushion", specs: "1.25ct Cushion · GCAL", sale: 1740, orig: 2900, image: CAT_PHOTO.ringHalo, hoverImage: "/images/shapes/shape-cushion.webp", href: "/design-lab?builder=v2&head=halo&shape=cushion" },
  { name: "Pear Drop Halo Pendant Necklace", category: "Necklaces", shape: "Pear", specs: "1.00ct Pear · 18K White", sale: 1350, orig: 2250, image: CAT_PHOTO.necklaces, hoverImage: "/images/shapes/shape-pear.webp", href: "/diamonds?shape=Pear" },
  { name: "Art Deco Milgrain Asscher Ring", category: "Engagement", shape: "Asscher", specs: "1.50ct Asscher · F VVS2", sale: 2590, orig: 4320, image: "/images/shapes/shape-asscher.webp", hoverImage: CAT_PHOTO.ringVintage, href: "/design-lab?builder=v2&shape=asscher" },
  { name: "Stackable Marquise & Dot Band", category: "Wedding", shape: "Marquise", specs: "0.45 ctw · 14K Yellow", sale: 590, orig: 990, image: CAT_PHOTO.ringVintage, hoverImage: "/images/shapes/shape-marquise.webp", href: "/design-lab?builder=v2&shape=marquise" },
  { name: "Bezel-Set Station Diamond Bracelet", category: "Bracelets", specs: "1.00 ctw · 14K Rose Gold", sale: 780, orig: 1300, image: CAT_PHOTO.bracelets, hoverImage: CAT_PHOTO.bracelets, href: "/diamonds?category=bracelets" },
  { name: "Princess-Cut Channel Eternity Ring", category: "Wedding", shape: "Princess", specs: "2.00 ctw · Platinum", sale: 1950, orig: 3250, image: "/images/shapes/shape-princess.webp", hoverImage: CAT_PHOTO.ringPave, href: "/design-lab?builder=v2&shape=princess" },
  { name: "Radiant Hidden Halo Knife-Edge", category: "Engagement", shape: "Radiant", specs: "2.10ct Lab Radiant · D VS1", sale: 2790, orig: 4650, image: "/images/shapes/shape-radiant.webp", hoverImage: CAT_PHOTO.ringHalo, href: "/design-lab?builder=v2&head=hidden-halo&shape=radiant" },
  { name: "Huggie Diamond Drop Earrings", category: "Earrings", specs: "0.80 ctw · 14K White", sale: 720, orig: 1200, image: CAT_PHOTO.earrings, hoverImage: CAT_PHOTO.earrings, href: "/diamonds?category=earrings" },
  { name: "Bypass Tension Solitaire Ring", category: "Engagement", shape: "Round", specs: "1.10ct Round · GIA", sale: 2150, orig: 3590, image: CAT_PHOTO.ringSolitaire, hoverImage: "/images/shapes/shape-round.webp", href: "/design-lab?builder=v2&shape=round" },
  { name: "Akoya Pearl & Diamond Drop Pendant", category: "Necklaces", specs: "9mm Pearl · 18K Gold", sale: 690, orig: 1150, image: CAT_PHOTO.necklaces, hoverImage: CAT_PHOTO.necklaces, href: "/diamonds?category=necklaces" },
  { name: "7-Stone Shared-Prong Anniversary Band", category: "Wedding", specs: "1.40 ctw · 14K Gold", sale: 1190, orig: 1990, image: CAT_PHOTO.ringEternity, hoverImage: CAT_PHOTO.ringPave, href: "/diamonds?occasion=anniversary" },
  { name: "Cushion Double-Halo Heirloom Ring", category: "Engagement", shape: "Cushion", specs: "1.75ct Cushion · IGI", sale: 2290, orig: 3820, image: "/images/shapes/shape-cushion.webp", hoverImage: CAT_PHOTO.ringHalo, href: "/design-lab?builder=v2&head=halo&shape=cushion" },
];

export const POPULAR_STYLES: PopularStyleItem[] = STYLE_TEMPLATES.map((tpl, idx) => {
  const primary = getImage({
    name: tpl.name,
    category: tpl.category,
    shape: tpl.shape,
    image: tpl.image,
  });
  return {
    id: `PS-${String(idx + 1).padStart(2, "0")}`,
    name: tpl.name,
    category: tpl.category,
    shape: tpl.shape,
    specs: tpl.specs,
    salePrice: tpl.sale,
    originalPrice: tpl.orig,
    discountPercent: Math.round(((tpl.orig - tpl.sale) / tpl.orig) * 100),
    image: primary.src,
    hoverImage: tpl.hoverImage,
    alt: primary.alt,
    imagePending: false,
    href: tpl.href,
  };
}).filter(isEligibleForHomepage);
