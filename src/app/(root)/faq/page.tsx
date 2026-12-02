import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FaqAccordion, type FaqItem } from "@/components/info/FaqAccordion";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on GIA, IGI and GCAL diamond certification, international insured shipping, complimentary resizing, and lifetime warranty.",
  alternates: { canonical: "/faq" },
};

const FAQS: FaqItem[] = [
  {
    id: "certs",
    question: "Are all AUREA diamonds independently graded and certified?",
    answer:
      "Yes. Every loose natural and lab-grown diamond carries an original report from GIA, IGI, GCAL, GSI, or HRD. Each certificate number is laser-inscribed on the girdle and shown on your product specification sheet.",
  },
  {
    id: "lab-vs-natural",
    question: "What is the difference between Lab-Grown and Natural diamonds?",
    answer:
      "Both share identical crystal structure, chemical composition, hardness (10 on the Mohs scale), and optical fire. Lab-grown stones offer substantial savings per carat, while natural earth-mined diamonds are finite geological rarities eligible for our 100% upgrade program.",
  },
  {
    id: "currency-nri",
    question: "Can international and NRI buyers view prices in INR, USD, EUR, GBP, or AED?",
    answer:
      "Yes. Switch your display currency anytime from the header Price Bar or footer selector to inspect diamonds and bespoke settings in USD, INR, EUR, GBP, or AED alongside card and bank-wire checkout support.",
  },
  {
    id: "shipping",
    question: "How does insured delivery and 30-day complimentary return work?",
    answer:
      "Every parcel ships fully insured via express armored/courier service with signature confirmation. Unworn non-engraved standard designs and loose diamonds marked returnable can be returned within 30 days at zero restocking fee.",
  },
  {
    id: "resizing",
    question: "What does complimentary resizing and lifetime warranty cover?",
    answer:
      "AUREA covers lifetime manufacturing integrity, complimentary prong inspection, cleaning, and rhodium plating, plus one complimentary ring resize within your first 12 months.",
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: "FAQ" }]} />

      <div className="space-y-3 border-b border-theme-border pb-6">
        <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
          Client Care &amp; Guidance
        </span>
        <h1 className="font-serif text-fluid-h2 text-theme-text">
          Frequently Asked <em className="italic text-theme-accent-text">Questions</em>
        </h1>
        <p className="text-sm sm:text-base text-theme-soft max-w-measure">
          Clear answers on independent diamond grading, custom 3D craftsmanship, international delivery, and lifetime care.
        </p>
      </div>

      <FaqAccordion items={FAQS} />

      <div className="rounded-card bg-theme-emerald text-theme-emerald-fg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-theme-accent/35 shadow-emerald">
        <div>
          <h2 className="font-serif text-2xl">Still comparing two certificates or settings?</h2>
          <p className="text-sm text-theme-emerald-fg/80 mt-1">
            Speak directly with a non-commissioned GIA-trained specialist.
          </p>
        </div>
        <Link href="/contact">
          <Button variant="champagne" className="rounded-pill">
            Contact Concierge
          </Button>
        </Link>
      </div>
    </div>
  );
}
