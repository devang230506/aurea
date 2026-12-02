"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function PageTransition() {
  const pathname = usePathname();
  const [curtainVisible, setCurtainVisible] = useState(false);
  const firstMount = useState({ initial: true })[0];

  useEffect(() => {
    // Do not play transition curtain on initial page load (avoids blocking LCP!)
    if (firstMount.initial) {
      firstMount.initial = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCurtainVisible(true);
    const timer = setTimeout(() => setCurtainVisible(false), 420);
    return () => clearTimeout(timer);
  }, [pathname, firstMount]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-theme-bg transition-all duration-500 ease-[cubic-bezier(0.77,0,0.175,1)]",
        curtainVisible
          ? "[clip-path:polygon(50%_-20%,120%_35%,90%_120%,10%_120%,-20%_35%)] opacity-100"
          : "[clip-path:polygon(50%_50%,50%_50%,50%_50%,50%_50%,50%_50%)] opacity-0"
      )}
    >
      <div className="flex flex-col items-center gap-2">
        <span className="font-serif text-3xl tracking-[0.25em] text-theme-accent-text uppercase">AUREA</span>
        <span className="font-sans text-fluid-label tracking-[0.16em] text-theme-muted uppercase">
          Fine Jewellery
        </span>
      </div>
    </div>
  );
}
