"use client";

import Link from "next/link";
import { Sheet } from "@/components/ui/Sheet";

interface BuilderV2HelpDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function BuilderV2HelpDrawer({ open, onClose }: BuilderV2HelpDrawerProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Not Sure? Setting & Metal Guide" side="right">
      <div className="space-y-5 text-sm leading-relaxed text-theme-text">
        <section className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-theme-text">
            1. Choosing a Head Style
          </h4>
          <ul className="space-y-2 text-xs text-theme-soft">
            <li>
              <strong className="text-theme-text">Classic 4 or 6 Prongs:</strong> Open light entry for maximum diamond brightness. 6 prongs give Round &amp; Oval stones extra security; 4 prongs show off corners on Emerald &amp; Princess cuts.
            </li>
            <li>
              <strong className="text-theme-text">Halo &amp; Hidden Halo:</strong> Micro-pavé diamond frames lift perceived size by ~20% (Halo) or add a discreet sparkling collar seen only from the profile (Hidden Halo).
            </li>
            <li>
              <strong className="text-theme-text">Bezel &amp; Tulip:</strong> Bezel wraps the stone in a snag-free rim ideal for active hands; Tulip shapes the basket like botanical petals with a low, wearable profile.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-theme-text">
            2. Metals Compared
          </h4>
          <ul className="space-y-2 text-xs text-theme-soft">
            <li>
              <strong className="text-theme-text">18K Gold (75% pure):</strong> Heirloom richness in Yellow, White, or Rose. White gold has crisp rhodium plating.
            </li>
            <li>
              <strong className="text-theme-text">14K Gold (58.5% pure):</strong> Harder everyday alloy that resists hairline scratches slightly better than 18K.
            </li>
            <li>
              <strong className="text-theme-text">Platinum 950:</strong> Naturally white, dense, and hypoallergenic — develops a quiet satin patina without re-plating.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-theme-text">
            3. Lab-Grown vs. Natural Side Diamonds
          </h4>
          <p className="text-xs text-theme-soft">
            Both are real carbon crystals with identical hardness (10 Mohs) and refractive fire. Lab-grown diamonds are graded identically in a laboratory at roughly 60–75% lower cost; natural diamonds offer geological rarity formed over billions of years.
          </p>
        </section>

        <section className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-theme-text">
            4. Sizing &amp; Aftercare Guarantee
          </h4>
          <p className="text-xs text-theme-soft">
            Every custom AUREA ring includes BIS-hallmarked gold or PT950 verification, free insured delivery, 30-day complimentary resizing, and lifetime ultrasonic cleaning &amp; prong inspection.
          </p>
        </section>

        <div className="pt-2 border-t border-theme-border flex flex-col gap-2.5">
          <Link
            href="/contact"
            onClick={onClose}
            className="w-full min-h-[44px] inline-flex items-center justify-center rounded-lg bg-theme-emerald text-theme-emerald-fg font-medium text-sm hover:opacity-95 transition-opacity"
          >
            Talk to a Surat Gemologist
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-lg border border-theme-border bg-theme-surface text-theme-text text-sm font-medium hover:bg-theme-elevated transition-colors cursor-pointer"
          >
            Back to Configurator
          </button>
        </div>
      </div>
    </Sheet>
  );
}
