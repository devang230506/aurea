import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
  adjustFontFallback: true,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://aureadiamonds.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AUREA — Ethical Diamonds & Emerald Atelier",
    template: "%s | AUREA Fine Jewellery",
  },
  description:
    "Natural & Lab-Grown Diamonds. GIA, IGI & GCAL Certified. Custom rings crafted to exact millimeter proportions in recycled 18K gold and platinum.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    siteName: "AUREA Fine Jewellery",
    title: "AUREA — Ethical Diamonds & Emerald Atelier",
    description:
      "Certified natural and lab-grown diamonds with transparent pricing, 3D ring design, insured global delivery, and lifetime care.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "AUREA — Ethical Diamonds & Emerald Atelier",
    description: "GIA, IGI & GCAL certified diamonds and custom 3D fine jewellery.",
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AUREA Fine Jewellery",
  url: SITE_URL,
  description: "Ethically sourced certified natural and lab-grown diamond jewellery crafted to order.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: "concierge@aureadiamonds.com",
    availableLanguage: ["English", "Hindi"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#071a15" },
  ],
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var pref = localStorage.getItem("aurea_theme") || "light";
    var resolved = pref;
    if (pref === "system") {
      resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    if (resolved === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${instrumentSerif.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-theme-bg text-theme-text">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
