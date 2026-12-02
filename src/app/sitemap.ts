import type { MetadataRoute } from "next";

const STATIC_ROUTES = [
  "",
  "/diamonds",
  "/design-lab",
  "/product/solitaire-ring",
  "/product/oval-cathedral",
  "/product/emerald-halo",
  "/faq",
  "/size-guide",
  "/shipping",
  "/contact",
  "/privacy",
  "/terms",
  "/checkout",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aureadiamonds.com";
  const lastModified = new Date();
  return STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    lastModified,
    changeFrequency: route === "" || route === "/diamonds" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/diamonds" || route === "/design-lab" ? 0.9 : 0.7,
  }));
}
