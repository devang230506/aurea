export type SocialProofType = "review" | "press";

export interface SocialProofEntry {
  id: string;
  quote: string;
  author: string;
  location: string;
  rating: number;
  date: string | null;
  sourceUrl: string | null;
  verified: boolean;
  type: SocialProofType;
}

export const SOCIAL_PROOF: readonly SocialProofEntry[] = [
  { id: "review-elena", quote: "The emerald-cut stone matched its exact 3D Design Lab dimensions down to the millimeter.", author: "Elena V.", location: "New York", rating: 5, date: null, sourceUrl: null, verified: false, type: "review" },
  { id: "review-arjun", quote: "Booked a virtual gemologist session and saved over $3,200 compared to traditional jewelers.", author: "Arjun M.", location: "San Francisco", rating: 5, date: null, sourceUrl: null, verified: false, type: "review" },
  { id: "review-claire", quote: "The recycled 18K yellow gold tulip setting arrived ahead of the ship-by date. Unmatched craft.", author: "Claire D.", location: "Chicago", rating: 5, date: null, sourceUrl: null, verified: false, type: "review" },
  { id: "press-forbes", quote: "Transparent AI diamond scoring that saves buyers thousands.", author: "Forbes", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
  { id: "press-nyt", quote: "A rigorous, data-first approach to buying certified stones.", author: "The New York Times", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
  { id: "press-vogue", quote: "Bespoke settings crafted with architectural precision.", author: "Vogue", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
  { id: "press-wsj", quote: "Brings institutional price clarity to fine jewelry.", author: "Wall Street Journal", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
  { id: "press-gq", quote: "The smartest starting point for an engagement ring.", author: "GQ", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
  { id: "press-techcrunch", quote: "Live gemological grading meets effortless 3D customization.", author: "TechCrunch", location: "", rating: 0, date: null, sourceUrl: null, verified: false, type: "press" },
];

export function getVisibleSocialProof(isProduction: boolean) {
  return SOCIAL_PROOF.filter((entry) => {
    if (entry.type === "press" && !entry.sourceUrl) return false;
    return isProduction ? entry.verified && Boolean(entry.sourceUrl) : true;
  });
}
