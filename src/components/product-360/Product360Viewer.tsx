"use client";
import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { Product360Config } from "./types";
import { useViewerControls } from "./hooks/useViewerControls";
import { LoaderOverlay } from "./ui/LoaderOverlay";
import { ZoomControls } from "./ui/ZoomControls";
import { FullscreenTrigger } from "./ui/FullscreenTrigger";
import { HotspotMarkers } from "./ui/HotspotMarkers";
import { cn } from "@/lib/utils";

const CanvasWrapper = dynamic(() => import("./Product360Canvas"), {
  ssr: false,
});

export function Product360Viewer({ config }: { config: Product360Config }) {
  const {
    src,
    poster,
    width = "100%",
    height = 500,
    autoRotate = true,
    autoRotateSpeed = 0.3,
    enableZoom = true,
    enablePan = true,
    frameCount,
    hotspots,
    className,
    onLoad,
    onError,
  } = config;

  const totalFrames = frameCount ?? (src.type === "sequence" ? src.frames.length : src.totalFrames);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { frameIndex, zoom, pan, isDragging, zoomIn, zoomOut, resetView, handlers } = useViewerControls({
    totalFrames,
    autoRotate,
    autoRotateSpeed,
    enableZoom,
    enablePan,
  });

  const handleProgress = useCallback((pct: number, loading: boolean) => {
    setProgress(pct);
    setIsLoading(loading);
  }, []);

  const renderViewerContent = (fullscreenMode: boolean) => (
    <div
      tabIndex={0}
      role="img"
      aria-label="Product 360 view"
      style={fullscreenMode ? { width: "100%", height: "100%" } : { width, height }}
      className={cn(
        "relative select-none overflow-hidden rounded-2xl border border-line bg-bg-alt focus:outline-none focus:ring-2 focus:ring-gold",
        isDragging ? "cursor-grabbing" : "cursor-grab",
        !fullscreenMode && className
      )}
      {...handlers}
    >
      <CanvasWrapper
        src={src}
        frameIndex={frameIndex}
        zoom={zoom}
        pan={pan}
        highResOnly={fullscreenMode}
        onLoad={onLoad}
        onError={onError}
        onProgress={handleProgress}
      />

      <HotspotMarkers hotspots={hotspots} currentFrame={frameIndex} />
      <FullscreenTrigger isFullscreen={fullscreenMode} onToggle={() => setIsFullscreen((f) => !f)} />

      {enableZoom && <ZoomControls zoom={zoom} onZoomIn={zoomIn} onZoomOut={zoomOut} onReset={resetView} />}

      <div className="absolute bottom-3 left-3 z-20 px-3 py-1 bg-theme-surface/90 backdrop-blur-sm border border-theme-border rounded-full text-[11px] font-medium text-theme-text pointer-events-none">
        360° • Frame {frameIndex + 1}/{totalFrames}
      </div>

      <LoaderOverlay visible={isLoading} progress={progress} poster={poster} />
    </div>
  );

  return (
    <>
      {renderViewerContent(false)}
      {mounted &&
        isFullscreen &&
        createPortal(
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md p-4 md:p-8 flex items-center justify-center">
            <div className="w-full h-full max-w-6xl max-h-[90vh]">{renderViewerContent(true)}</div>
          </div>,
          document.body
        )}
    </>
  );
}
