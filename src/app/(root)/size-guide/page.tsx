import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { RING_SIZES } from "@/lib/data";
import { usRingSizeToDiameterMm } from "@/lib/design-lab/sizing";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Ring Size Guide & Diameter Chart",
  description: "Convert US 4–12 ring sizes to exact millimeter inner diameter and circumference for bespoke Design Lab rings.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  const rows = RING_SIZES.map((sz) => {
    const diameterMm = usRingSizeToDiameterMm(sz);
    const circumferenceMm = Number((diameterMm * Math.PI).toFixed(1));
    const indiaSize = Math.max(1, Math.round((Number(sz) - 1) * 2.2));
    return { sz, diameterMm: diameterMm.toFixed(2), circumferenceMm, indiaSize };
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <Breadcrumbs items={[{ label: "Ring Size Guide" }]} />

      <div className="space-y-3 border-b border-theme-border pb-6">
        <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
          Precision Sizing
        </span>
        <h1 className="font-serif text-fluid-h2 text-theme-text">
          Ring Size &amp; <em className="italic text-theme-accent-text">Millimeter Chart</em>
        </h1>
        <p className="text-sm sm:text-base text-theme-soft max-w-measure">
          Our 3D Design Lab scales every band directly from internal millimeter geometry. Measure an existing well-fitting ring across its inside diameter or measure your finger circumference at room temperature.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {[
          {
            step: "01",
            title: "Measure Warm Fingers",
            body: "Fingers expand slightly in warmth and contract in cold. Take measurements at the end of the day at neutral room temperature.",
          },
          {
            step: "02",
            title: "Account for Band Width",
            body: "Comfort-fit bands wider than 3 mm sit snugger against the knuckle; consider ordering 0.5 US size larger for 4 mm+ shanks.",
          },
          {
            step: "03",
            title: "Complimentary First Resize",
            body: "Every bespoke solitaire qualifies for one complimentary resize within your first year should your fit need refinement.",
          },
        ].map((card) => (
          <div key={card.step} className="rounded-card border border-theme-border bg-theme-surface p-5 shadow-emerald space-y-2">
            <span className="font-serif italic text-theme-accent-text text-lg">{card.step}</span>
            <h2 className="font-serif text-xl text-theme-text">{card.title}</h2>
            <p className="text-xs sm:text-sm text-theme-soft leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-card border border-theme-border bg-theme-surface shadow-emerald">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-theme-emerald text-theme-emerald-fg text-xs uppercase tracking-[0.1em]">
            <tr>
              <th className="py-3.5 px-5">US Size</th>
              <th className="py-3.5 px-5">Inner Diameter (mm)</th>
              <th className="py-3.5 px-5">Inner Circumference (mm)</th>
              <th className="py-3.5 px-5">Approx. India Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border">
            {rows.map((r) => (
              <tr key={r.sz} className="hover:bg-theme-bg/70 transition-colors">
                <td className="py-3 px-5 font-semibold text-theme-text">US {r.sz}</td>
                <td className="py-3 px-5 text-theme-soft">{r.diameterMm} mm</td>
                <td className="py-3 px-5 text-theme-soft">{r.circumferenceMm} mm</td>
                <td className="py-3 px-5 text-theme-soft">IN {r.indiaSize}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-theme-border bg-theme-elevated p-6">
        <p className="text-sm text-theme-text">
          Ready to configure your band thickness and finger size in 3D?
        </p>
        <Link href="/design-lab">
          <Button className="rounded-pill">Open 3D Design Lab</Button>
        </Link>
      </div>
    </div>
  );
}
