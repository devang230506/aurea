"use client";

import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";

const PAYMENT_METHODS = ["VISA", "Mastercard", "AMEX", "Apple Pay", "Bank Wire"];

export function Footer() {
  return (
    <footer className="bg-theme-bg text-theme-text pt-16 pb-10 border-t border-theme-border mt-auto overflow-hidden">
      <div className="max-w-container mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
              Maison AUREA
            </span>
            <p className="text-sm text-theme-soft leading-relaxed max-w-xs">
              Independent diamond intelligence and bespoke ring craftsmanship. GIA, IGI &amp; GCAL
              certified stones with AI-backed price and quality scoring.
            </p>
            <div className="flex items-center gap-4 pt-1 text-xs text-theme-muted">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-theme-accent hover:translate-x-0.5 transition-all"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-theme-accent hover:translate-x-0.5 transition-all"
              >
                Pinterest
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-theme-accent hover:translate-x-0.5 transition-all"
              >
                YouTube
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-text mb-4">Shop</h4>
            <ul className="space-y-2.5 text-sm text-theme-soft">
              <li><Link href="/diamonds" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Natural Diamonds</Link></li>
              <li><Link href="/diamonds?type=Lab-Grown" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Lab-Grown Diamonds</Link></li>
              <li><Link href="/design-lab" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Engagement Rings</Link></li>
              <li><Link href="/#popular-styles" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Popular Styles</Link></li>
              <li><Link href="/product/solitaire-ring" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">360° Studio</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-text mb-4">
              Education &amp; Care
            </h4>
            <ul className="space-y-2.5 text-sm text-theme-soft">
              <li><Link href="/#diamond-shapes" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Diamond Shape Guide</Link></li>
              <li><Link href="/#diamond-types" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Natural vs. Lab-Grown</Link></li>
              <li><Link href="/diamonds" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">GIA &amp; IGI Grading</Link></li>
              <li><Link href="/checkout" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Insured Shipping &amp; Returns</Link></li>
              <li><Link href="/design-lab" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Lifetime Warranty</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-text mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm text-theme-soft">
              <li><Link href="/#social-proof" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Press &amp; Reviews</Link></li>
              <li><Link href="/#newsletter" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Concierge Gemologists</Link></li>
              <li><Link href="/diamonds" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Conflict-Free Sourcing</Link></li>
              <li><Link href="/checkout" className="inline-block hover:text-theme-accent hover:translate-x-1 transition-all">Financing &amp; Wire</Link></li>
            </ul>
          </div>
        </div>

        {/* Big Brand Wordmark Reveal on Scroll */}
        <Reveal variant="line-mask" className="border-t border-theme-border pt-8 pb-6 text-center">
          <p className="font-serif text-[clamp(3.5rem,14vw,11rem)] leading-none tracking-[0.14em] text-theme-text/10 select-none">
            AUREA
          </p>
        </Reveal>

        <div className="pt-6 border-t border-theme-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs text-theme-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>&copy; 2026 AUREA Fine Jewellery. All rights reserved.</span>
            <Link href="/#newsletter" className="hover:text-theme-text transition-colors">Privacy Policy</Link>
            <Link href="/#newsletter" className="hover:text-theme-text transition-colors">Terms of Use</Link>
            <Link href="/#newsletter" className="hover:text-theme-text transition-colors">Accessibility</Link>
          </div>

          <div className="flex flex-wrap items-center gap-2" aria-label="Accepted payment methods">
            {PAYMENT_METHODS.map((pm) => (
              <span
                key={pm}
                className="px-2.5 py-1 rounded border border-theme-border bg-theme-surface font-sans text-fluid-label font-medium text-theme-soft"
              >
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
