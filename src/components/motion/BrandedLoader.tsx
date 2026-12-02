"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function BrandedLoader() {
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      setHidden(true);
      return;
    }
    const t1 = setTimeout(() => setDone(true), 520);
    const t2 = setTimeout(() => setHidden(true), 920);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-theme-emerald facet-pattern-emerald transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none",
        done ? "opacity-0" : "opacity-100"
      )}
    >
      <div className="relative flex flex-col items-center">
        <svg viewBox="0 0 80 68" fill="none" className="w-16 h-14 text-theme-accent mb-4">
          <polygon
            points="20,4 60,4 76,24 40,64 4,24"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <polyline points="4,24 76,24" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
          <polyline points="20,4 28,24 40,64 52,24 60,4" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        </svg>
        <span className="font-serif text-2xl tracking-[0.34em] text-theme-champagne-soft uppercase">
          AUREA
        </span>
        <span className="font-sans text-[10px] tracking-[0.22em] text-theme-emerald-fg/65 uppercase mt-1.5">
          Private Diamond Atelier
        </span>
      </div>
    </div>
  );
}
