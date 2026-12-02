"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ANNOUNCEMENT_CONFIG } from "@/lib/emerald-content";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const { reducedMotion } = useDeviceCapability();
  const offers = ANNOUNCEMENT_CONFIG.rotatingOffers;

  useEffect(() => {
    if (reducedMotion || offers.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % offers.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [offers.length, reducedMotion]);

  return (
    <div className="bg-theme-emerald-soft facet-pattern-emerald text-theme-emerald-fg border-b border-theme-accent/25 text-[11px] sm:text-xs">
      <div className="max-w-container mx-auto px-4 sm:px-6 min-h-[34px] py-1.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0 flex-1 justify-center lg:justify-start">
          <Sparkles className="w-3.5 h-3.5 text-theme-accent shrink-0" aria-hidden="true" />
          <Link
            href="/diamonds"
            className="truncate font-medium tracking-[0.04em] hover:text-theme-accent transition-colors"
            aria-live="polite"
          >
            {offers[index]}
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-3 shrink-0 text-[11px] text-theme-emerald-fg/80">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-theme-accent" aria-hidden="true" />
            {ANNOUNCEMENT_CONFIG.urgencyCutoff}
          </span>
        </div>
      </div>
    </div>
  );
}
