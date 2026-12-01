import { Metadata } from "next";
import { Product360DemoClient } from "./Product360DemoClient";

export const metadata: Metadata = {
  title: "360° Product Viewer | AUREA",
};

export default function Product360DemoPage({ params }: { params: { slug: string } }) {
  const slug = params.slug || "solitaire-ring";
  const title = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <Product360DemoClient
      slug={slug}
      title={`${title} — 360° Interactive Studio`}
      subtitle="36-angle interactive inspection with progressive LQIP loading, optical zoom, and inertial rotation."
    />
  );
}
