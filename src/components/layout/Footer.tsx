"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { cn, type CurrencyCode } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { GoldHairline } from "@/components/ui/SignatureElements";
import { BRAND_CONFIG } from "@/lib/brand";

const PAYMENT_METHODS = ["VISA", "Mastercard", "AMEX", "Apple Pay", "Bank Wire"];
const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
  { code: "AED", label: "AED" },
  { code: "INR", label: "INR (₹)" },
];

const FOOTER_COLUMNS = [
  {
    id: "shop",
    title: "Shop",
    links: [
      { label: "Natural Diamonds", href: "/diamonds" },
      { label: "Lab-Grown Diamonds", href: "/diamonds?type=Lab-Grown" },
      { label: "3D Ring Design Lab", href: "/design-lab" },
      { label: "Featured Styles", href: "/#editorial-carousel" },
      { label: "Milestone Gifts", href: "/#gifting" },
    ],
  },
  {
    id: "education",
    title: "Education & Care",
    links: [
      { label: "Ring Size Guide", href: "/size-guide" },
      { label: "GIA & IGI Grading FAQ", href: "/faq" },
      { label: "Insured Shipping & Returns", href: "/shipping" },
      { label: "Lifetime Warranty & Upgrades", href: "/shipping" },
      { label: "Complimentary Resizing", href: "/size-guide" },
    ],
  },
  {
    id: "company",
    title: BRAND_CONFIG.name,
    links: [
      { label: "Contact Gemologist Concierge", href: "/contact" },
      { label: "Our Sustainability Mission", href: "/#brand-mission" },
      { label: "Showroom Appointments", href: "/contact" },
      { label: "Press & Verified Reviews", href: "/#social-proof" },
      { label: "360° Ring Studio", href: "/product/solitaire-ring" },
    ],
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const [openCol, setOpenCol] = useState<string | null>("shop");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("aurea_currency") as CurrencyCode | null;
      if (saved && CURRENCIES.some((c) => c.code === saved)) {
        setCurrency(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    try {
      window.localStorage.setItem("aurea_currency", next);
      window.dispatchEvent(new CustomEvent("aurea-currency-change", { detail: next }));
    } catch {
      // ignore storage errors
    }
  };

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid email address so we can send your private welcome credit.");
      return;
    }
    setError(null);
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg pt-20 pb-10 border-t border-theme-accent/30 mt-auto overflow-hidden">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14">
          {/* Newsletter & Private Client Intro */}
          <div id="newsletter" className="lg:col-span-5 space-y-5">
            <div>
              <span className="inline-flex items-center gap-2 font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
                <span className="font-serif italic text-sm">AUREA</span> Private Client Circle
              </span>
              <h3 className="font-serif text-fluid-h3 text-theme-emerald-fg mt-2 text-balance">
                Enjoy <em className="italic text-theme-champagne-soft">$100 toward</em> your first bespoke piece
              </h3>
              <p className="text-sm text-theme-emerald-fg/80 mt-2 max-w-md text-pretty">
                Private invitations to new emerald and ideal-cut releases, complimentary sizing guides, and gemologist concierge hours.
              </p>
            </div>

            {subscribed ? (
              <div
                role="status"
                className="inline-flex items-center gap-2.5 rounded-btn border border-theme-accent bg-theme-emerald-soft px-4 py-3 text-sm text-theme-champagne-soft shadow-gold-glow animate-fade-in"
              >
                <Sparkles className="w-4 h-4 text-theme-accent shrink-0" aria-hidden="true" />
                Welcome to the Private Client Circle. Use code <strong className="text-theme-accent">EMERALD100</strong>.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="max-w-md space-y-2">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder=" "
                      aria-label="Email address for private client updates"
                      aria-invalid={Boolean(error) || undefined}
                      className={cn(
                        "peer w-full min-h-[48px] px-4 pt-5 pb-1.5 rounded-btn border bg-theme-emerald-soft text-sm text-theme-emerald-fg placeholder-transparent focus:outline-none focus:ring-2 transition-all",
                        error
                          ? "border-red-400 focus:border-red-300 focus:ring-red-400/25"
                          : "border-theme-accent/35 focus:border-theme-accent focus:ring-theme-accent/25"
                      )}
                    />
                    <label
                      htmlFor="footer-newsletter-email"
                      className="pointer-events-none absolute left-4 top-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-theme-accent transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-theme-emerald-fg/65 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.12em] peer-focus:text-theme-accent"
                    >
                      Your email address
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="btn-luxury-sheen min-h-[48px] px-6 rounded-pill bg-theme-accent text-theme-accent-fg text-xs font-semibold uppercase tracking-[0.1em] hover:bg-theme-champagne-soft transition-colors shrink-0 shadow-emerald"
                  >
                    Join Circle
                  </button>
                </div>
                {error && (
                  <p role="alert" className="text-xs text-theme-champagne-soft">
                    {error}
                  </p>
                )}
              </form>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-theme-emerald-fg/85">
              <Link
                href="/contact"
                className="min-h-[44px] inline-flex items-center px-1.5 hover:text-theme-champagne-soft transition-colors"
              >
                WhatsApp &amp; Concierge
              </Link>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] inline-flex items-center px-1.5 hover:text-theme-champagne-soft transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] inline-flex items-center px-1.5 hover:text-theme-champagne-soft transition-colors"
              >
                Pinterest
              </a>
            </div>
          </div>

          {/* Columns: Mobile Accordions, Desktop 3-Column Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
            {FOOTER_COLUMNS.map((col, idx) => {
              const isOpen = openCol === col.id;
              return (
                <div key={col.id} className="border-b border-theme-accent/20 md:border-none pb-2 md:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenCol(isOpen ? null : col.id)}
                    aria-expanded={isOpen}
                    className="md:hidden w-full min-h-[44px] flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.12em] text-theme-emerald-fg"
                  >
                    <span>{col.title}</span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-theme-accent transition-transform duration-300",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <h4 className="hidden md:flex items-center gap-2 font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft mb-3">
                    <span className="font-serif italic text-xs">0{idx + 1}</span>
                    {col.title}
                  </h4>
                  <ul
                    className={cn(
                      "space-y-0.5 text-sm text-theme-emerald-fg/85 pb-3 md:pb-0",
                      isOpen ? "block" : "hidden md:block"
                    )}
                  >
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="min-h-[44px] inline-flex items-center hover:text-theme-champagne-soft hover:translate-x-1 transition-all duration-200"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <GoldHairline />

        {/* Big Brand Wordmark Reveal on Scroll */}
        <Reveal variant="line-mask" className="py-10 text-center">
          <p aria-hidden="true" className="font-serif text-[clamp(3.25rem,13vw,10.5rem)] leading-none tracking-[0.16em] text-theme-champagne-soft/15 select-none">
            {BRAND_CONFIG.name}
          </p>
        </Reveal>

        <div className="pt-6 border-t border-theme-accent/20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs text-theme-emerald-fg/80">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span>&copy; 2026 {BRAND_CONFIG.name} Fine Jewellery · BIS Hallmarked &amp; GIA/IGI Certified · Insured Global Transit</span>
            <Link href="/privacy" className="min-h-[44px] inline-flex items-center px-1 hover:text-theme-accent transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="min-h-[44px] inline-flex items-center px-1 hover:text-theme-accent transition-colors">
              Terms of Use
            </Link>
            <Link href="/faq" className="min-h-[44px] inline-flex items-center px-1 hover:text-theme-accent transition-colors">
              FAQ
            </Link>
            <Link href="/contact" className="min-h-[44px] inline-flex items-center px-1 hover:text-theme-accent transition-colors">
              Contact
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-theme-emerald-fg/85">
              <span>Currency:</span>
              <select
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                aria-label="Select display currency"
                className="min-h-[44px] px-3 py-1.5 rounded-btn border border-theme-accent/35 bg-theme-emerald-soft text-theme-emerald-fg text-xs focus:border-theme-accent focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-1.5" aria-label="Accepted payment methods">
              {PAYMENT_METHODS.map((pm) => (
                <span
                  key={pm}
                  className="px-2.5 py-1 rounded-chip border border-theme-accent/25 bg-theme-emerald-soft text-[11px] font-medium text-theme-emerald-fg/90"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
