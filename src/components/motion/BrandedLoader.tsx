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
    const t1 = setTimeout(() => setDone(true), 550);
    const t2 = setTimeout(() => setHidden(true), 950);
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
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-theme-bg transition-opacity duration-400 ease-out pointer-events-none",
        done ? "opacity-0" : "opacity-100"
      )}
    >
      <svg viewBox="0 0 80 68" fill="none" className="w-14 h-12 text-theme-accent mb-3">
        <polygon
          points="20,4 60,4 76,24 40,64 4,24"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <polyline points="4,24 76,24" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
        <polyline points="20,4 28,24 40,64 52,24 60,4" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
      </svg>
      <span className="font-serif text-lg tracking-[0.3em] text-theme-accent uppercase">AUREA</span>
    </div>
  );
}
