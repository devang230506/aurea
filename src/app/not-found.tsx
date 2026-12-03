import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { CATEGORY_CARD_TILES } from "@/lib/card-content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-theme-emerald facet-pattern-emerald emerald-aura-bg text-theme-emerald-fg flex items-center justify-center px-6 py-20">
      <div className="max-w-xl w-full text-center space-y-6 rounded-card border border-theme-accent/40 bg-theme-emerald-soft/85 p-10 sm:p-14 shadow-emerald-lg">
        <div className="mx-auto w-16 h-14 text-theme-accent flex items-center justify-center">
          <svg viewBox="0 0 80 68" fill="none" className="w-16 h-14" aria-hidden="true">
            <polygon points="20,4 60,4 76,24 40,64 4,24" stroke="currentColor" strokeWidth="1.4" />
            <polyline points="4,24 76,24" stroke="currentColor" strokeWidth="1" opacity="0.6" />
            <polyline points="20,4 28,24 40,64 52,24 60,4" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          404 · Private Vault
        </span>

        <h1 className="font-serif text-fluid-h2 font-normal text-theme-emerald-fg text-balance">
          This piece is no longer in this <em className="italic text-theme-champagne-soft">showcase</em>
        </h1>

        <p className="text-sm text-theme-emerald-fg/80 text-pretty max-w-md mx-auto">
          We couldn’t find that page. Search the collection or browse a category below.
        </p>

        <form action="/diamonds" className="mx-auto flex max-w-md gap-2 text-left">
          <label htmlFor="not-found-search" className="sr-only">Search diamonds and jewelry</label>
          <input id="not-found-search" name="q" type="search" placeholder="Search diamonds and jewelry" className="min-h-11 min-w-0 flex-1 rounded-pill border border-theme-accent/45 bg-theme-bg px-4 text-theme-text placeholder:text-theme-muted" />
          <button type="submit" className="min-h-11 rounded-pill bg-theme-accent px-5 text-sm font-semibold text-theme-accent-fg">Search</button>
        </form>

        <nav aria-label="Popular categories" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
          {CATEGORY_CARD_TILES.slice(0, 5).map((category) => <Link key={category.id} href={category.href} className="min-h-11 inline-flex items-center text-sm text-theme-champagne-soft underline-offset-4 hover:underline">{category.title}</Link>)}
        </nav>

        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-luxury-sheen inline-flex items-center justify-center gap-2 rounded-pill bg-theme-accent px-7 min-h-[46px] text-xs font-semibold uppercase tracking-[0.1em] text-theme-accent-fg hover:bg-theme-champagne-soft transition-colors w-full sm:w-auto"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            Return to Atelier
          </Link>
          <Link
            href="/diamonds"
            className="inline-flex items-center justify-center gap-2 rounded-pill border border-theme-accent/45 px-7 min-h-[46px] text-xs font-semibold uppercase tracking-[0.1em] text-theme-emerald-fg hover:border-theme-champagne-soft hover:text-theme-champagne-soft transition-colors w-full sm:w-auto"
          >
            Browse Diamonds
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
