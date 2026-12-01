"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedCounter, Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const STATEMENT =
  "Every stone graded with institutional precision. No hidden markups. Only certified brilliance crafted for eternity.";

const STATS = [
  { value: 50000, suffix: "+", label: "Certified Diamonds" },
  { value: 18, suffix: " yrs", label: "Gemological Heritage" },
  { value: 40, suffix: "%", label: "Average Retail Savings" },
];

export function BrandPromiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const words = STATEMENT.split(" ");
  const [litIndex, setLitIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLitIndex(words.length);
      return;
    }

    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.78 - rect.top) / (rect.height * 0.65);
      const p = Math.min(1, Math.max(0, raw));
      const nextCount = Math.round(p * words.length);
      setLitIndex((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      aria-label="Our brand promise"
      className="relative min-h-[70vh] flex flex-col justify-center bg-theme-bg text-theme-text py-section-y overflow-hidden border-b border-theme-border"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(184,150,92,0.12),transparent_65%)]"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <p className="font-sans text-fluid-label uppercase tracking-[0.14em] text-theme-accent mb-6">
          The AUREA Standard
        </p>

        <h2 className="font-serif text-fluid-h2 leading-[1.15] tracking-tight text-balance">
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className={cn(
                "inline-block mr-[0.26em] transition-colors duration-200",
                idx < litIndex ? "text-theme-text" : "text-theme-text/20"
              )}
            >
              {word}
            </span>
          ))}
        </h2>

        <div className="mt-14 pt-10 border-t border-theme-border grid grid-cols-1 sm:grid-cols-3 gap-8">
          {STATS.map((st, idx) => (
            <Reveal key={st.label} variant="scale-fade" delay={idx * 80}>
              <div className="space-y-1">
                <p className="font-serif text-3xl md:text-4xl font-medium text-theme-accent">
                  <AnimatedCounter target={st.value} suffix={st.suffix} />
                </p>
                <p className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-muted">{st.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
