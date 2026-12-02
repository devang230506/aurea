"use client";
import { Maximize2, Minimize2 } from "lucide-react";

interface FullscreenTriggerProps {
  isFullscreen: boolean;
  onToggle: () => void;
}

export function FullscreenTrigger({ isFullscreen, onToggle }: FullscreenTriggerProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isFullscreen ? "Exit fullscreen" : "Open fullscreen 360° viewer"}
      className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute top-3 right-3 z-20 p-2.5 bg-theme-surface/90 backdrop-blur-sm border border-theme-border rounded-xl text-theme-soft hover:text-theme-text hover:border-theme-accent shadow-sm transition-colors"
    >
      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
    </button>
  );
}
