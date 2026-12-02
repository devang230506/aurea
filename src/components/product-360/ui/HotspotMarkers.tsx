"use client";
import { Hotspot } from "../types";

interface HotspotMarkersProps {
  hotspots?: Hotspot[];
  currentFrame: number;
}

export function HotspotMarkers({ hotspots = [], currentFrame }: HotspotMarkersProps) {
  const visible = hotspots.filter((h) => Math.abs(h.frame - currentFrame) <= 2);
  if (visible.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {visible.map((spot) => (
        <div
          key={spot.id}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 group pointer-events-auto"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-gold border-2 border-white shadow-md block animate-pulse" />
          <div className="hidden group-hover:block absolute left-1/2 -translate-x-1/2 bottom-5 whitespace-nowrap bg-theme-emerald text-theme-emerald-fg border border-theme-accent/35 text-[11px] px-2.5 py-1 rounded-lg shadow-lg">
            {spot.label}
          </div>
        </div>
      ))}
    </div>
  );
}
