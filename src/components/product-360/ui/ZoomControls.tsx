"use client";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset }: ZoomControlsProps) {
  return (
    <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-white/90 backdrop-blur-sm border border-line rounded-xl p-1 shadow-sm">
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= 1.05}
        aria-label="Zoom out"
        className="p-2 text-ink-soft hover:text-ink disabled:opacity-40 rounded-lg hover:bg-bg-alt transition-colors"
      >
        <ZoomOut className="w-4 h-4" />
      </button>
      <span className="text-[11px] font-medium text-ink min-w-[36px] text-center">{zoom.toFixed(1)}x</span>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= 3.95}
        aria-label="Zoom in"
        className="p-2 text-ink-soft hover:text-ink disabled:opacity-40 rounded-lg hover:bg-bg-alt transition-colors"
      >
        <ZoomIn className="w-4 h-4" />
      </button>
      {zoom > 1.05 && (
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset view"
          className="p-2 text-ink-soft hover:text-ink rounded-lg hover:bg-bg-alt transition-colors border-l border-line"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
