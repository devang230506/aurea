import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms covering bespoke ring commissions, independent laboratory certificates, pricing transparency, and returns.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: "Terms of Use" }]} />
      <h1 className="font-serif text-fluid-h2 text-theme-text">Terms of Use</h1>
      <div className="rounded-card border border-theme-border bg-theme-surface p-6 sm:p-8 shadow-emerald space-y-5 text-sm sm:text-base text-theme-soft leading-relaxed">
        <p>
          Every loose stone listed in the AUREA catalog is accompanied by its referenced independent grading dossier (GIA, IGI, GCAL, GSI, or HRD). Stone availability and custom metal casting pricing are confirmed prior to order dispatch.
        </p>
        <p>
          Custom rings crafted in 14K/18K gold or Platinum 950 are hallmarked for metal purity and covered under our 30-day complimentary return (where eligible) and lifetime manufacturing care policy.
        </p>
      </div>
    </div>
  );
}
