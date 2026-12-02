"use client";
import { useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  labels?: string[];
  className?: string;
}

export function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  labels,
  className,
}: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [low, high] = value;

  const span = Math.max(1e-6, max - min);
  const lowPct = Math.max(0, Math.min(100, ((low - min) / span) * 100));
  const highPct = Math.max(0, Math.min(100, ((high - min) / span) * 100));

  const valueFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return min;
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const raw = min + ratio * span;
      const snapped = Math.round((raw - min) / step) * step + min;
      return Number(Math.max(min, Math.min(max, snapped)).toFixed(4));
    },
    [min, max, step, span]
  );

  const startDrag = (thumb: "low" | "high") => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const handleMove = (ev: PointerEvent) => {
      const nextVal = valueFromClientX(ev.clientX);
      if (thumb === "low") {
        onChange([Math.min(nextVal, high - (labels ? 0 : step)), high]);
      } else {
        onChange([low, Math.max(nextVal, low + (labels ? 0 : step))]);
      }
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleTrackClick = (e: React.MouseEvent) => {
    const clicked = valueFromClientX(e.clientX);
    if (Math.abs(clicked - low) <= Math.abs(clicked - high)) {
      onChange([Math.min(clicked, high), high]);
    } else {
      onChange([low, Math.max(clicked, low)]);
    }
  };

  return (
    <div className={cn("select-none pt-2 pb-1", className)}>
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        className="relative h-5 flex items-center cursor-pointer touch-none"
      >
        <div className="w-full h-[2px] bg-theme-border rounded-full" />
        <div
          className="absolute h-[2.5px] bg-theme-accent rounded-full"
          style={{ left: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }}
        />
        <button
          type="button"
          aria-label="Minimum value"
          onPointerDown={startDrag("low")}
          style={{ left: `${lowPct}%` }}
          className="absolute -translate-x-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent group cursor-pointer"
        >
          <span className="w-4 h-4 rounded-full bg-theme-surface border-2 border-theme-accent shadow-sm group-hover:scale-110 transition-transform" />
        </button>
        <button
          type="button"
          aria-label="Maximum value"
          onPointerDown={startDrag("high")}
          style={{ left: `${highPct}%` }}
          className="absolute -translate-x-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent group cursor-pointer"
        >
          <span className="w-4 h-4 rounded-full bg-theme-surface border-2 border-theme-accent shadow-sm group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {labels && labels.length > 0 && (
        <div
          className="grid mt-1 text-[11px] text-ink-soft font-medium text-center"
          style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
        >
          {labels.map((lbl, idx) => {
            const active = idx >= low && idx <= high;
            return (
              <span key={lbl} className={cn("truncate", active ? "text-ink" : "text-muted/60")}>
                {lbl}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
