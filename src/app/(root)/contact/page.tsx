import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContactConciergeForm } from "@/components/info/ContactConciergeForm";

export const metadata: Metadata = {
  title: "Contact & Private Concierge",
  description: "Connect with an AUREA gemologist by email, WhatsApp concierge, or private virtual appointment.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <Breadcrumbs items={[{ label: "Contact Concierge" }]} />

      <div className="space-y-3 border-b border-theme-border pb-6">
        <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
          AUREA Concierge
        </span>
        <h1 className="font-serif text-fluid-h2 text-theme-text">
          Speak with a <em className="italic text-theme-accent-text">Gemologist</em>
        </h1>
        <p className="text-sm sm:text-base text-theme-soft max-w-measure">
          Book a virtual stone comparison, verify a GIA/IGI dossier, or coordinate international delivery.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <ContactConciergeForm />
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-card bg-theme-emerald text-theme-emerald-fg p-6 border border-theme-accent/35 shadow-emerald space-y-4">
            <h2 className="font-serif text-2xl">Direct Channels</h2>
            <div className="space-y-3 text-sm text-theme-emerald-fg/90">
              <a
                href="mailto:concierge@aureadiamonds.com"
                className="min-h-[44px] flex items-center gap-3 hover:text-theme-champagne-soft transition-colors"
              >
                <Mail className="w-4 h-4 text-theme-accent shrink-0" aria-hidden="true" />
                <span>concierge@aureadiamonds.com</span>
              </a>
              <a
                href="https://wa.me/18005550199"
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] flex items-center gap-3 hover:text-theme-champagne-soft transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-theme-accent shrink-0" aria-hidden="true" />
                <span>WhatsApp Private Desk · Daily 9am–9pm IST/EST</span>
              </a>
              <div className="flex items-start gap-3 pt-1">
                <MapPin className="w-4 h-4 text-theme-accent shrink-0 mt-1" aria-hidden="true" />
                <span>By appointment: Fifth Ave Salon &amp; Diamond Atelier Partner Network</span>
              </div>
              <div className="flex items-start gap-3 pt-1 border-t border-theme-accent/20 text-xs text-theme-emerald-fg/75">
                <ShieldCheck className="w-4 h-4 text-theme-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span>Non-commissioned GIA/IGI gemologists. Every conversation is confidential.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
