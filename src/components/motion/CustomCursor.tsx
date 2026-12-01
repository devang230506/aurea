"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type CursorMode = "default" | "view" | "drag" | "play";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CursorMode>("default");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || reduced) return;

    setEnabled(true);

    let rafId = 0;
    let latestX = -100;
    let latestY = -100;
    let latestMode: CursorMode = "default";

    const commit = () => {
      const el = cursorRef.current;
      if (el) {
        el.style.transform = `translate3d(${latestX}px, ${latestY}px, 0) translate(-50%, -50%)`;
      }
      setMode((prev) => (prev === latestMode ? prev : latestMode));
    };

    const onMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      const target = (e.target as HTMLElement | null)?.closest("[data-cursor]");
      latestMode = (target?.getAttribute("data-cursor") as CursorMode | null) || "default";
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(commit);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      style={{ transform: "translate3d(-100px, -100px, 0) translate(-50%, -50%)" }}
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-[90] flex items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-200 ease-out will-change-transform",
        mode === "default" && "h-6 w-6 border border-theme-accent/60 bg-transparent",
        mode === "view" && "h-16 w-16 bg-theme-accent text-theme-accent-fg text-[11px] font-semibold uppercase tracking-wider shadow-lg",
        mode === "drag" && "h-16 w-16 border border-theme-accent bg-theme-overlay backdrop-blur-sm text-theme-accent text-[11px] font-semibold uppercase tracking-wider",
        mode === "play" && "h-16 w-16 bg-theme-text text-theme-bg text-[11px] font-semibold uppercase tracking-wider shadow-xl"
      )}
    >
      {mode === "view" && "View"}
      {mode === "drag" && "Drag"}
      {mode === "play" && "Play"}
    </div>
  );
}
