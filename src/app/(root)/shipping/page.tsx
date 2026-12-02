import type { Metadata } from "next";
import { RotateCcw, ShieldCheck, TrendingUp, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Insured Shipping, Returns & Lifetime Warranty",
  description: "Full transit insurance, 30-day complimentary returns, lifetime prong & polish care, and 100% natural diamond upgrade program.",
  alternates: { canonical: "/shipping" },
};

const POLICIES = [
  {
    icon: Truck,
    title: "Fully Insured Express Delivery",
    body: "Every diamond and bespoke ring ships with 100% replacement-value transit insurance and adult signature verification on arrival.",
  },
  {
    icon: RotateCcw,
    title: "30-Day Complimentary Returns",
    body: "Inspect your piece in natural light for 30 days. Returnable loose stones and standard settings can be sent back at zero restocking charge.",
  },
  {
    icon: ShieldCheck,
    title: "Lifetime Care & Manufacturing Warranty",
    body: "Includes complimentary annual ultrasonic cleaning, prong tension inspections, rhodium refinishing on white gold, and manufacturing protection.",
  },
  {
    icon: TrendingUp,
    title: "100% Natural Diamond Upgrade",
    body: "Trade in your certified AUREA natural diamond at any time toward an upgrade at 100% of your original stone purchase price.",
  },
];

export default function ShippingPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <Breadcrumbs items={[{ label: "Shipping & Warranty" }]} />

      <div className="space-y-3 border-b border-theme-border pb-6">
        <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
          Trust &amp; Guarantees
        </span>
        <h1 className="font-serif text-fluid-h2 text-theme-text">
          Insured Shipping, Returns &amp; <em className="italic text-theme-accent-text">Lifetime Care</em>
        </h1>
        <p className="text-sm sm:text-base text-theme-soft max-w-measure">
          Transparent post-purchase protection designed for domestic and international collectors.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {POLICIES.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="rounded-card border border-theme-border bg-theme-surface p-6 shadow-emerald space-y-3">
              <div className="w-11 h-11 rounded-full bg-theme-emerald text-theme-champagne-soft flex items-center justify-center border border-theme-accent/40">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl text-theme-text">{p.title}</h2>
              <p className="text-sm text-theme-soft leading-relaxed">{p.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
