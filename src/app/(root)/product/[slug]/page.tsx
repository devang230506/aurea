import type { Metadata } from "next";
import { Product360DemoClient } from "./Product360DemoClient";
import { resolveProductManifestEntry, VIEWER_PRODUCT_MANIFEST } from "@/lib/viewer-3d/manifest";
import { RING_MODELS } from "@/lib/data";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(VIEWER_PRODUCT_MANIFEST).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const slug = params.slug || "solitaire-ring";
  if (!Object.prototype.hasOwnProperty.call(VIEWER_PRODUCT_MANIFEST, slug)) notFound();
  const entry = resolveProductManifestEntry(
    slug,
    slug.replace(/-/g, " "),
    RING_MODELS[0].image
  );
  const title = `${entry.name} — 360° Interactive Studio`;
  const description =
    entry.altText ||
    "Inspect certified diamonds and precious metal settings in interactive 360° 3D with transparent pricing and GIA/IGI certification.";

  return {
    title,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: entry.poster, width: 900, height: 900, alt: entry.altText }],
    },
  };
}

export default function Product360DemoPage({ params }: { params: { slug: string } }) {
  const slug = params.slug || "solitaire-ring";
  if (!Object.prototype.hasOwnProperty.call(VIEWER_PRODUCT_MANIFEST, slug)) notFound();
  const entry = resolveProductManifestEntry(
    slug,
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    RING_MODELS[0].image
  );

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aureadiamonds.com";
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: entry.name,
    image: entry.poster,
    description: entry.altText,
    brand: { "@type": "Brand", name: "AUREA Fine Jewellery" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${slug}`,
      priceCurrency: "USD",
      price: "1990",
      availability: "https://schema.org/InStock",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Diamonds", item: `${siteUrl}/diamonds` },
      { "@type": "ListItem", position: 3, name: entry.name, item: `${siteUrl}/product/${slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Product360DemoClient
        slug={slug}
        title={`${entry.name} — 360° Interactive Studio`}
        subtitle="Inspect diamond fire, precious alloy finishes, certificate specifications, and millimeter proportions."
      />
    </>
  );
}
