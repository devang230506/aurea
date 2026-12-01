"use client";
import { useRef, useState, useEffect, useCallback } from "react";

interface UseViewerControlsOptions {
  totalFrames: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enableZoom?: boolean;
  enablePan?: boolean;
}

/**
 * Single-RAF lerp state machine for rotation inertia, clamped zoom (1-4), and bounded pan.
 */
export function useViewerControls({
  totalFrames,
  autoRotate = true,
  autoRotateSpeed = 0.3,
  enableZoom = true,
  enablePan = true,
}: UseViewerControlsOptions) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Target vs current values for smooth lerp interpolation
  const targetRotRef = useRef(0);
  const currentRotRef = useRef(0);
  const targetZoomRef = useRef(1);
  const currentZoomRef = useRef(1);
  const targetPanRef = useRef({ x: 0, y: 0 });
  const currentPanRef = useRef({ x: 0, y: 0 });

  const isInteractingRef = useRef(false);
  const dragModeRef = useRef<"rotate" | "pan" | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const clampPan = (x: number, y: number, z: number) => {
    // Clamp pan to visible texture bounds so no empty void edges are exposed
    const maxOffset = Math.max(0, (z - 1) * 1.15);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, x)),
      y: Math.max(-maxOffset, Math.min(maxOffset, y)),
    };
  };

  // Single unified animation loop with lerp smoothing (factor 0.08)
  useEffect(() => {
    let rafId = 0;
    const LERP = 0.12;

    const tick = () => {
      if (autoRotate && !isInteractingRef.current) {
        targetRotRef.current += autoRotateSpeed * 0.04;
      }

      currentRotRef.current += (targetRotRef.current - currentRotRef.current) * LERP;
      currentZoomRef.current += (targetZoomRef.current - currentZoomRef.current) * LERP;
      currentPanRef.current.x += (targetPanRef.current.x - currentPanRef.current.x) * LERP;
      currentPanRef.current.y += (targetPanRef.current.y - currentPanRef.current.y) * LERP;

      const count = Math.max(1, totalFrames);
      const nextIdx = ((Math.round(currentRotRef.current) % count) + count) % count;

      setFrameIndex((prev) => (prev !== nextIdx ? nextIdx : prev));
      setZoom((prev) => (Math.abs(prev - currentZoomRef.current) > 0.002 ? currentZoomRef.current : prev));
      setPan((prev) =>
        Math.abs(prev.x - currentPanRef.current.x) > 0.002 || Math.abs(prev.y - currentPanRef.current.y) > 0.002
          ? { x: currentPanRef.current.x, y: currentPanRef.current.y }
          : prev
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, autoRotateSpeed, totalFrames]);

  const zoomIn = useCallback(() => {
    if (!enableZoom) return;
    targetZoomRef.current = Math.min(4, targetZoomRef.current + 0.5);
  }, [enableZoom]);

  const zoomOut = useCallback(() => {
    if (!enableZoom) return;
    const nextZ = Math.max(1, targetZoomRef.current - 0.5);
    targetZoomRef.current = nextZ;
    targetPanRef.current = clampPan(targetPanRef.current.x, targetPanRef.current.y, nextZ);
  }, [enableZoom]);

  const resetView = useCallback(() => {
    targetZoomRef.current = 1;
    targetPanRef.current = { x: 0, y: 0 };
  }, []);

  const rotateBy = useCallback((deltaFrames: number) => {
    targetRotRef.current += deltaFrames;
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      isInteractingRef.current = true;
      setIsDragging(true);
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (enablePan && targetZoomRef.current > 1.05 && (e.button === 2 || e.shiftKey)) {
        dragModeRef.current = "pan";
      } else {
        dragModeRef.current = "rotate";
      }
    },
    [enablePan]
  );

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isInteractingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    if (dragModeRef.current === "pan") {
      const next = clampPan(
        targetPanRef.current.x + dx * 0.005,
        targetPanRef.current.y - dy * 0.005,
        targetZoomRef.current
      );
      targetPanRef.current = next;
    } else if (dragModeRef.current === "rotate") {
      // Map horizontal drag pixels to frame delta
      targetRotRef.current += dx * 0.14;
    }
  }, []);

  const onPointerUp = useCallback(() => {
    isInteractingRef.current = false;
    dragModeRef.current = null;
    setIsDragging(false);
  }, []);

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!enableZoom) return;
      e.preventDefault();
      const nextZ = Math.max(1, Math.min(4, targetZoomRef.current - e.deltaY * 0.002));
      targetZoomRef.current = nextZ;
      targetPanRef.current = clampPan(targetPanRef.current.x, targetPanRef.current.y, nextZ);
    },
    [enableZoom]
  );

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      isInteractingRef.current = true;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
      lastPointerRef.current = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
    }
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (enableZoom) {
          const scaleDelta = (dist - pinchDistRef.current) * 0.01;
          targetZoomRef.current = Math.max(1, Math.min(4, targetZoomRef.current + scaleDelta));
        }
        pinchDistRef.current = dist;

        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        if (enablePan && targetZoomRef.current > 1.05) {
          targetPanRef.current = clampPan(
            targetPanRef.current.x + (cx - lastPointerRef.current.x) * 0.005,
            targetPanRef.current.y - (cy - lastPointerRef.current.y) * 0.005,
            targetZoomRef.current
          );
        }
        lastPointerRef.current = { x: cx, y: cy };
      }
    },
    [enablePan, enableZoom]
  );

  const onTouchEnd = useCallback(() => {
    pinchDistRef.current = null;
    isInteractingRef.current = false;
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        rotateBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        rotateBy(1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0" || e.key === "r" || e.key === "R") {
        e.preventDefault();
        resetView();
      }
    },
    [rotateBy, zoomIn, zoomOut, resetView]
  );

  return {
    frameIndex,
    zoom,
    pan,
    isDragging,
    zoomIn,
    zoomOut,
    resetView,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerLeave: onPointerUp,
      onWheel,
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onKeyDown,
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    },
  };
}
