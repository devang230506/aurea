import { Suspense } from "react";
import { Metadata } from "next";
import { DesignLabWorkspace } from "@/components/design-lab/DesignLabWorkspace";
import { DIAMONDS, Diamond } from "@/lib/data";

export const metadata: Metadata = {
  title: "3D Ring Design Lab | AUREA",
  description: "Configure your bespoke diamond ring in real-time 3D with live millimeter proportions and server pricing.",
};

export default async function DesignLabPage({
  searchParams,
}: {
  searchParams: { diamond?: string };
}) {
  const diamondId = searchParams?.diamond;
  const diamond: Diamond | null = diamondId ? DIAMONDS.find((d) => d.id === diamondId) || null : null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-8">
      <Suspense fallback={<div className="py-12 text-ink-soft">Loading Design Lab...</div>}>
        <DesignLabWorkspace initialDiamond={diamond} />
      </Suspense>
    </section>
  );
}
