export interface Diamond {
  id: string;
  type: "Natural" | "Lab-Grown";
  shape: string;
  carat: number;
  color: string;
  clarity: string;
  cut: string;
  cert: string;
  certNo: string;
  price: number;
  compareAt: number;
  measurements: string;
  lwRatio: number;
  table: number;
  depth: number;
  polish: "Good" | "Very Good" | "Excellent";
  symmetry: "Good" | "Very Good" | "Excellent";
  fluorescence: "None" | "Faint" | "Medium" | "Strong";
  returnable: boolean;
  crazyDeal: boolean;
  badge: string | null;
  image: string;
}

export interface RingModel {
  id: string;
  name: string;
  basePrice: number;
  image: string;
  variants: { id: string; name: string; price: number }[];
}

export interface Metal {
  id: string;
  name: string;
  price: number;
  cls: string;
  code: string;
}

const DIAMOND_IMAGES = {
  round1: "https://images.unsplash.com/photo-1750767324156-03168af8f8a5?auto=format&fit=crop&w=800&q=85",
  round2: "https://images.unsplash.com/photo-1748598603856-a60dcca806cf?auto=format&fit=crop&w=800&q=85",
  round3: "https://images.unsplash.com/photo-1702149001693-67ca09997ecc?auto=format&fit=crop&w=800&q=85",
  oval: "https://images.unsplash.com/photo-1750767323886-164156e82e62?auto=format&fit=crop&w=800&q=85",
  emerald: "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=85",
  cushion: "https://images.unsplash.com/photo-1645201233154-80125533a32c?auto=format&fit=crop&w=800&q=85",
  pear: "https://images.unsplash.com/photo-1750767323956-a17f166fe46c?auto=format&fit=crop&w=800&q=85",
  princess: "https://images.unsplash.com/photo-1750767323908-b596494b8741?auto=format&fit=crop&w=800&q=85",
  marquise: "https://images.unsplash.com/photo-1750767323968-a4214fd67511?auto=format&fit=crop&w=800&q=85",
  asscher: "https://images.unsplash.com/photo-1750767323880-d41653e39552?auto=format&fit=crop&w=800&q=85",
  heart: "https://images.unsplash.com/photo-1721919850259-2a15f09caeb2?auto=format&fit=crop&w=800&q=85",
};

export const DIAMONDS: Diamond[] = [
  { id: "D001", type: "Lab-Grown", shape: "Round", carat: 1.52, color: "E", clarity: "VS1", cut: "Ideal", cert: "IGI", certNo: "IGI-452178", price: 1240, compareAt: 2100, measurements: "7.42 x 7.44 x 4.52", lwRatio: 1.00, table: 57, depth: 61.0, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: true, badge: "Best Value", image: DIAMOND_IMAGES.round1 },
  { id: "D002", type: "Natural", shape: "Round", carat: 1.01, color: "F", clarity: "VVS2", cut: "Excellent", cert: "GIA", certNo: "GIA-892341", price: 4850, compareAt: 6200, measurements: "6.48 x 6.50 x 3.95", lwRatio: 1.00, table: 56, depth: 60.8, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: false, badge: "Rare Carat Ideal", image: DIAMOND_IMAGES.round2 },
  { id: "D003", type: "Lab-Grown", shape: "Oval", carat: 2.10, color: "D", clarity: "VVS1", cut: "Excellent", cert: "IGI", certNo: "IGI-452179", price: 2890, compareAt: 4200, measurements: "9.12 x 6.15 x 3.85", lwRatio: 1.48, table: 59, depth: 62.5, polish: "Excellent", symmetry: "Very Good", fluorescence: "Faint", returnable: true, crazyDeal: false, badge: "New", image: DIAMOND_IMAGES.oval },
  { id: "D004", type: "Natural", shape: "Emerald", carat: 1.80, color: "E", clarity: "VS2", cut: "Very Good", cert: "GIA", certNo: "GIA-892342", price: 7200, compareAt: 9500, measurements: "8.15 x 6.02 x 3.98", lwRatio: 1.35, table: 62, depth: 66.0, polish: "Very Good", symmetry: "Very Good", fluorescence: "None", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.emerald },
  { id: "D005", type: "Lab-Grown", shape: "Cushion", carat: 1.75, color: "F", clarity: "VS1", cut: "Excellent", cert: "GCAL", certNo: "GCAL-112345", price: 1890, compareAt: 2900, measurements: "7.28 x 7.15 x 4.85", lwRatio: 1.02, table: 60, depth: 68.0, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: true, badge: "Best Value", image: DIAMOND_IMAGES.cushion },
  { id: "D006", type: "Natural", shape: "Princess", carat: 1.20, color: "G", clarity: "VVS1", cut: "Excellent", cert: "GIA", certNo: "GIA-892343", price: 5600, compareAt: 7100, measurements: "5.85 x 5.82 x 4.12", lwRatio: 1.01, table: 70, depth: 71.0, polish: "Excellent", symmetry: "Very Good", fluorescence: "Faint", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.princess },
  { id: "D007", type: "Lab-Grown", shape: "Pear", carat: 0.56, color: "D", clarity: "VS2", cut: "Very Good", cert: "IGI", certNo: "IGI-452180", price: 560, compareAt: 890, measurements: "7.31 x 4.59 x 2.76", lwRatio: 1.59, table: 65, depth: 60.1, polish: "Very Good", symmetry: "Very Good", fluorescence: "None", returnable: false, crazyDeal: true, badge: "New", image: DIAMOND_IMAGES.pear },
  { id: "D008", type: "Natural", shape: "Marquise", carat: 1.10, color: "F", clarity: "VS1", cut: "Very Good", cert: "GIA", certNo: "GIA-892344", price: 4200, compareAt: 5500, measurements: "10.25 x 5.12 x 3.18", lwRatio: 2.00, table: 56, depth: 62.0, polish: "Very Good", symmetry: "Good", fluorescence: "None", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.marquise },
  { id: "D009", type: "Lab-Grown", shape: "Radiant", carat: 2.05, color: "D", clarity: "VVS2", cut: "Excellent", cert: "IGI", certNo: "IGI-452181", price: 3100, compareAt: 4800, measurements: "7.85 x 6.92 x 4.58", lwRatio: 1.13, table: 61, depth: 66.0, polish: "Excellent", symmetry: "Excellent", fluorescence: "Medium", returnable: true, crazyDeal: false, badge: "Rare Carat Ideal", image: DIAMOND_IMAGES.emerald },
  { id: "D010", type: "Natural", shape: "Asscher", carat: 1.50, color: "E", clarity: "VVS2", cut: "Excellent", cert: "GIA", certNo: "GIA-892345", price: 8590, compareAt: 11200, measurements: "6.82 x 6.78 x 4.52", lwRatio: 1.01, table: 60, depth: 66.5, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.asscher },
  { id: "D011", type: "Lab-Grown", shape: "Round", carat: 0.70, color: "G", clarity: "SI1", cut: "Very Good", cert: "IGI", certNo: "IGI-452182", price: 410, compareAt: 680, measurements: "5.68 x 5.70 x 3.48", lwRatio: 1.00, table: 58, depth: 61.2, polish: "Very Good", symmetry: "Very Good", fluorescence: "None", returnable: false, crazyDeal: true, badge: "Best Value", image: DIAMOND_IMAGES.round3 },
  { id: "D012", type: "Natural", shape: "Oval", carat: 2.50, color: "H", clarity: "VS1", cut: "Excellent", cert: "GIA", certNo: "GIA-892346", price: 8200, compareAt: 10500, measurements: "9.85 x 6.65 x 4.12", lwRatio: 1.48, table: 58, depth: 62.0, polish: "Excellent", symmetry: "Very Good", fluorescence: "Faint", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.oval },
  { id: "D013", type: "Lab-Grown", shape: "Heart", carat: 1.00, color: "F", clarity: "VS1", cut: "Excellent", cert: "GCAL", certNo: "GCAL-112346", price: 980, compareAt: 1500, measurements: "6.45 x 6.50 x 3.85", lwRatio: 0.99, table: 59, depth: 59.5, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: false, badge: "New", image: DIAMOND_IMAGES.heart },
  { id: "D014", type: "Natural", shape: "Round", carat: 3.20, color: "D", clarity: "FL", cut: "Ideal", cert: "GIA", certNo: "GIA-892347", price: 42500, compareAt: 55000, measurements: "9.35 x 9.38 x 5.68", lwRatio: 1.00, table: 56, depth: 60.5, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: false, badge: "Rare Carat Ideal", image: DIAMOND_IMAGES.round1 },
  { id: "D015", type: "Lab-Grown", shape: "Emerald", carat: 3.45, color: "E", clarity: "IF", cut: "Excellent", cert: "IGI", certNo: "IGI-452183", price: 4800, compareAt: 7200, measurements: "10.15 x 7.12 x 4.68", lwRatio: 1.43, table: 61, depth: 65.5, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: true, badge: "Best Value", image: DIAMOND_IMAGES.emerald },
  { id: "D016", type: "Natural", shape: "Cushion", carat: 1.90, color: "F", clarity: "VS2", cut: "Very Good", cert: "GIA", certNo: "GIA-892348", price: 6800, compareAt: 8900, measurements: "7.82 x 7.75 x 5.12", lwRatio: 1.01, table: 62, depth: 66.0, polish: "Very Good", symmetry: "Very Good", fluorescence: "Faint", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.cushion },
  { id: "D017", type: "Lab-Grown", shape: "Pear", carat: 1.35, color: "E", clarity: "VVS2", cut: "Excellent", cert: "HRD", certNo: "HRD-778210", price: 1490, compareAt: 2250, measurements: "8.45 x 5.62 x 3.45", lwRatio: 1.50, table: 58, depth: 61.5, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: false, badge: null, image: DIAMOND_IMAGES.pear },
  { id: "D018", type: "Lab-Grown", shape: "Round", carat: 5.12, color: "D", clarity: "VVS1", cut: "Ideal", cert: "GSI", certNo: "GSI-992014", price: 7900, compareAt: 11800, measurements: "11.05 x 11.08 x 6.72", lwRatio: 1.00, table: 57, depth: 60.8, polish: "Excellent", symmetry: "Excellent", fluorescence: "None", returnable: true, crazyDeal: true, badge: "Rare Carat Ideal", image: DIAMOND_IMAGES.round2 },
];

export const SHAPES = ["Round", "Oval", "Pear", "Emerald", "Radiant", "Marquise", "Cushion", "Princess", "Asscher", "Heart", "Kite", "Hexagonal"];
export const SHAPE_ICONS: Record<string, string> = { Round: "○", Oval: "⬭", Cushion: "▢", Emerald: "▯", Princess: "◇", Marquise: "◊", Pear: "💧", Radiant: "▭", Asscher: "⧈", Heart: "♡", Kite: "◈", Hexagonal: "⬡" };
export const COLORS = ["K", "J", "I", "H", "G", "F", "E", "D"];
export const CLARITIES = ["SI2", "SI1", "VS2", "VS1", "VVS2", "VVS1", "IF", "FL"];
export const CUTS = ["Fair", "Good", "Very Good", "Excellent", "Ideal"];
export const CERTS = ["IGI", "GIA", "GCAL", "GSI", "HRD"];
export const POLISH_OPTIONS = ["Good", "Very Good", "Excellent"];
export const SYMMETRY_OPTIONS = ["Good", "Very Good", "Excellent"];
export const FLUORESCENCE_OPTIONS = ["None", "Faint", "Medium", "Strong"];
export const RING_SIZES = ["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "11.5", "12"];

export const RING_MODELS: RingModel[] = [
  {
    id: "solitaire",
    name: "Solitaire",
    basePrice: 600,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "classic-4", name: "Classic 4-Prong", price: 0 },
      { id: "classic-6", name: "Classic 6-Prong", price: 50 },
      { id: "cathedral", name: "Cathedral Setting", price: 150 },
      { id: "knife-edge", name: "Knife-Edge Band", price: 100 },
    ],
  },
  {
    id: "pave",
    name: "Pavé",
    basePrice: 850,
    image: "https://images.unsplash.com/photo-1607703829739-c05b7beddf60?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "micro-pave", name: "Micro-Pavé Band", price: 0 },
      { id: "french-pave", name: "French Pavé", price: 200 },
      { id: "shared-prong", name: "Shared Prong Pavé", price: 150 },
    ],
  },
  {
    id: "halo",
    name: "Halo",
    basePrice: 950,
    image: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "classic-halo", name: "Classic Halo", price: 0 },
      { id: "double-halo", name: "Double Halo", price: 300 },
      { id: "hidden-halo", name: "Hidden Halo", price: 100 },
    ],
  },
  {
    id: "three-stone",
    name: "Three Stone",
    basePrice: 1100,
    image: "https://images.unsplash.com/photo-1613945407943-59cd755fd69e?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "tapered-bag", name: "Tapered Baguettes", price: 0 },
      { id: "trapezoid", name: "Trapezoid Side Stones", price: 250 },
      { id: "round-sides", name: "Round Brilliant Sides", price: 150 },
    ],
  },
  {
    id: "eternity",
    name: "Eternity Band",
    basePrice: 750,
    image: "https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "full-eternity", name: "Full Eternity", price: 0 },
      { id: "half-eternity", name: "Half Eternity", price: -150 },
      { id: "channel-set", name: "Channel Set", price: 100 },
    ],
  },
  {
    id: "vintage",
    name: "Vintage",
    basePrice: 1250,
    image: "https://images.unsplash.com/photo-1512163143273-bde0e3cc7407?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "art-deco", name: "Art Deco Filigree", price: 0 },
      { id: "edwardian", name: "Edwardian Milgrain", price: 100 },
      { id: "victorian", name: "Victorian Scroll", price: 150 },
    ],
  },
  {
    id: "bezel",
    name: "Bezel",
    basePrice: 700,
    image: "https://images.unsplash.com/photo-1598560917807-1bae44bd2be8?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "full-bezel", name: "Full Bezel", price: 0 },
      { id: "half-bezel", name: "Half Bezel", price: 50 },
      { id: "tab-bezel", name: "Tab Bezel", price: 100 },
    ],
  },
  {
    id: "tension",
    name: "Tension",
    basePrice: 900,
    image: "https://images.unsplash.com/photo-1584115838497-f317f7455abe?auto=format&fit=crop&w=800&q=85",
    variants: [
      { id: "classic-tension", name: "Classic Tension", price: 0 },
      { id: "bypass", name: "Bypass Tension", price: 200 },
      { id: "floating", name: "Floating Diamond", price: 300 },
    ],
  },
];

export const METALS: Metal[] = [
  { id: "14k-yg", name: "14K Yellow Gold", price: 0, cls: "metal-yg", code: "14K YG" },
  { id: "14k-wg", name: "14K White Gold", price: 0, cls: "metal-wg", code: "14K WG" },
  { id: "14k-rg", name: "14K Rose Gold", price: 0, cls: "metal-rg", code: "14K RG" },
  { id: "18k-yg", name: "18K Yellow Gold", price: 150, cls: "metal-yg", code: "18K YG" },
  { id: "18k-wg", name: "18K White Gold", price: 150, cls: "metal-wg", code: "18K WG" },
  { id: "pt950", name: "Platinum 950", price: 350, cls: "metal-pt", code: "PT 950" },
];
