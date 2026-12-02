import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AUREA Fine Jewellery handles client consultation details, saved ring drafts, and order security.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
      <h1 className="font-serif text-fluid-h2 text-theme-text">Privacy Policy</h1>
      <div className="rounded-card border border-theme-border bg-theme-surface p-6 sm:p-8 shadow-emerald space-y-5 text-sm sm:text-base text-theme-soft leading-relaxed">
        <p>
          AUREA Fine Jewellery collects only the information necessary to process bespoke ring configurations, save your local shopping bag and Design Lab drafts, and respond to specialist consultation requests.
        </p>
        <p>
          Theme preference, currency selection (`USD`, `INR`, `EUR`, `GBP`, `AED`), Design Lab drafts, and bag selections are stored in browser storage locally until you submit an order or concierge inquiry.
        </p>
        <p>
          For privacy inquiries or data deletion requests, contact concierge@aureadiamonds.com.
        </p>
      </div>
    </div>
  );
}
