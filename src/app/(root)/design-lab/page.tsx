import Link from "next/link";
import { Suspense } from "react";
import { Metadata } from "next";
import { DesignLabWorkspace } from "@/components/design-lab/DesignLabWorkspace";
import { DesignLabV2Workspace } from "@/components/design-lab/DesignLabV2Workspace";
import { DIAMONDS, Diamond } from "@/lib/data";

export const metadata: Metadata = {
  title: "Ring Design Lab — Custom 3D Diamond Studio | AUREA",
  description:
    "Design your engagement ring in real-time 3D. Pair ethically sourced GIA & IGI diamonds with bespoke prongs, platinum or 18K gold bands crafted in Surat.",
};

export default async function DesignLabPage({
  searchParams,
}: {
  searchParams: { diamond?: string; builder?: string };
}) {
  const diamondId = searchParams?.diamond;
  const isV2 = searchParams?.builder === "v2";
  const diamond: Diamond | null = diamondId ? DIAMONDS.find((d) => d.id === diamondId) || null : null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Suspense fallback={<div className="py-12 text-theme-soft">Loading Design Lab...</div>}>
        {isV2 ? (
          <DesignLabV2Workspace initialDiamond={diamond} />
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-theme-soft">
                Previewing classic Ring Studio. Try our streamlined 3-step guided configurator:
              </span>
              <Link
                href={diamondId ? `/design-lab?builder=v2&diamond=${encodeURIComponent(diamondId)}` : "/design-lab?builder=v2"}
                className="font-medium text-theme-accent-text hover:underline"
              >
                Open Guided Builder v2 →
              </Link>
            </div>
            <DesignLabWorkspace initialDiamond={diamond} />
          </div>
        )}
      </Suspense>
    </section>
  );
}
