"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { MoveHorizontal, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageSequenceFallbackProps {
  frames: string[];
  poster: string;
  altText: string;
  notice?: string;
  compact?: boolean;
  onSwitchTo3D?: () => void;
}

export function ImageSequenceFallback({
  frames,
  poster,
  altText,
  notice,
  compact = false,
  onSwitchTo3D,
}: ImageSequenceFallbackProps) {
  const list = frames.length > 0 ? frames : [poster];
  const [frameIndex, setFrameIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [hasDragged, setHasDragged] = useState(false);

  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const lastTapRef = useRef(0);

  const stepFrame = useCallback(
    (delta: number) => {
      setFrameIndex((prev) => (prev + delta + list.length) % list.length);
    },
    [list.length]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      setZoom((z) => (z > 1.2 ? 1 : 2));
    }
    lastTapRef.current = now;
    draggingRef.current = true;
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) >= 22) {
      setHasDragged(true);
      stepFrame(dx > 0 ? 1 : -1);
      startXRef.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepFrame(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFrame(1);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)));
    } else if (e.key === "-") {
      e.preventDefault();
      setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)));
    } else if (e.key === "0" || e.key.toLowerCase() === "r") {
      e.preventDefault();
      setZoom(1);
      setFrameIndex(0);
    }
  };

  const currentSrc = list[frameIndex] || poster;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={`${altText} — 360 degree image viewer`}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: "pan-y" }}
      className={cn(
        "relative w-full h-full select-none overflow-hidden rounded-card bg-theme-elevated focus-visible:ring-2 focus-visible:ring-theme-accent cursor-grab active:cursor-grabbing",
        compact ? "min-h-[260px]" : "min-h-[340px]"
      )}
    >
      <div
        className="relative w-full h-full transition-transform duration-200 ease-out will-change-transform"
        style={{ transform: `scale(${zoom})` }}
      >
        <Image
          src={currentSrc}
          alt={altText}
          fill
          sizes="(max-width: 768px) 92vw, 580px"
          className="object-cover pointer-events-none"
        />
      </div>

      {!hasDragged && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-theme-emerald/90 border border-theme-accent/40 px-3.5 py-1.5 text-[11px] font-medium text-theme-emerald-fg">
            <MoveHorizontal className="w-3.5 h-3.5 text-theme-accent" aria-hidden="true" />
            Drag sideways to rotate 360°
          </span>
        </div>
      )}

      {notice && (
        <div className="absolute top-3 left-3 z-10 rounded-pill bg-theme-surface/95 border border-theme-border px-3 py-1 text-[11px] font-medium text-theme-soft">
          {notice}
        </div>
      )}

      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-pill bg-theme-surface/95 border border-theme-border px-3 py-1 text-[11px] font-medium text-theme-text tabular-nums">
          360° Frame {frameIndex + 1}/{list.length}
        </span>

        <div className="flex items-center gap-1.5">
          {onSwitchTo3D && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSwitchTo3D();
              }}
              className="min-h-[40px] px-3 rounded-pill bg-theme-emerald text-theme-emerald-fg border border-theme-accent/40 text-[11px] font-semibold uppercase tracking-[0.08em]"
            >
              View in 3D
            </button>
          )}
          <div className="inline-flex items-center rounded-pill bg-theme-surface/95 border border-theme-border p-0.5">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)));
              }}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full text-theme-text disabled:opacity-40"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= 3}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)));
              }}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full text-theme-text disabled:opacity-40"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                aria-label="Reset image zoom"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom(1);
                  setFrameIndex(0);
                }}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full text-theme-text"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
