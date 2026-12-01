import { Suspense } from "react";
import { Metadata } from "next";
import { DesignLab } from "@/components/design-lab/DesignLab";
import { DIAMONDS, Diamond } from "@/lib/data";

export const metadata: Metadata = { title: "Design Lab | AUREA" };

export default async function DesignLabPage({
  searchParams,
}: {
  searchParams: { diamond?: string };
}) {
  const diamondId = searchParams?.diamond;
  const diamond: Diamond | null = diamondId ? DIAMONDS.find((d) => d.id === diamondId) || null : null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-8 pb-28">
      <Suspense fallback={<div className="py-12 text-ink-soft">Loading Design Lab...</div>}>
        <DesignLab initialDiamond={diamond} />
      </Suspense>
    </section>
  );
}
