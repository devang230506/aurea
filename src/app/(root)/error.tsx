"use client";

import Link from "next/link";
import { RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GroupError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="min-h-[70vh] bg-theme-bg facet-pattern-light text-theme-text flex items-center justify-center px-6 py-24">
      <div className="max-w-lg w-full text-center rounded-card border border-theme-border bg-theme-surface p-10 space-y-5 shadow-emerald">
        <span className="inline-flex items-center gap-1.5 font-sans text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-accent">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Atelier Interruption
        </span>
        <h1 className="font-serif text-fluid-h2 font-normal text-theme-text text-balance">
          A temporary pause in the <em className="italic text-theme-accent">showcase</em>
        </h1>
        <p className="text-sm text-theme-soft text-pretty">
          Your bag and Design Lab configuration remain safely saved. Retry loading this view or return to the atelier home page.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <Button onClick={reset} className="rounded-pill gap-2">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Retry View
          </Button>
          <Link href="/">
            <Button variant="secondary" className="rounded-pill w-full sm:w-auto">
              Atelier Home
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
