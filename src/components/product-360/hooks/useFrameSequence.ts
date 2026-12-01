"use client";
import { useEffect, useState, useMemo, useRef } from "react";
import * as THREE from "three";
import { FrameSource } from "../types";
import { useTextureManager } from "./useTextureManager";

interface UseFrameSequenceOptions {
  src: FrameSource;
  currentIndex: number;
  highResOnly?: boolean;
  onLoad?: () => void;
  onError?: (err: Error) => void;
}

export function useFrameSequence({
  src,
  currentIndex,
  highResOnly = false,
  onLoad,
  onError,
}: UseFrameSequenceOptions) {
  const { loadTexture, getCachedTexture } = useTextureManager(onError);
  const [loadedCount, setLoadedCount] = useState(0);
  const [, setVersion] = useState(0);
  const loadedSetRef = useRef<Set<string>>(new Set());
  const firedOnLoadRef = useRef(false);

  const totalFrames = useMemo(() => {
    return src.type === "sequence" ? src.frames.length : src.totalFrames;
  }, [src]);

  const safeIndex = ((currentIndex % Math.max(totalFrames, 1)) + Math.max(totalFrames, 1)) % Math.max(totalFrames, 1);

  // Preload current ± 2 frames immediately, then background load remaining frames
  useEffect(() => {
    if (src.type === "spritesheet") {
      loadTexture(src.url, true, () => {
        if (!firedOnLoadRef.current) {
          firedOnLoadRef.current = true;
          onLoad?.();
        }
        setLoadedCount(1);
        setVersion((v) => v + 1);
      });
      return;
    }

    const markLoaded = (url: string, isHighRes: boolean) => {
      if (isHighRes && !loadedSetRef.current.has(url)) {
        loadedSetRef.current.add(url);
        setLoadedCount(loadedSetRef.current.size);
      }
      if (!firedOnLoadRef.current) {
        firedOnLoadRef.current = true;
        onLoad?.();
      }
      setVersion((v) => v + 1);
    };

    // Priority window: current index ± 2
    const priorityIndices = new Set<number>();
    for (let offset = -2; offset <= 2; offset++) {
      priorityIndices.add(((safeIndex + offset) % totalFrames + totalFrames) % totalFrames);
    }

    priorityIndices.forEach((idx) => {
      const lqipUrl = !highResOnly ? src.lqipFrames?.[idx] : undefined;
      const hqUrl = src.frames[idx];
      if (lqipUrl) {
        loadTexture(lqipUrl, false, () => markLoaded(lqipUrl, false));
      }
      if (hqUrl) {
        loadTexture(hqUrl, true, () => markLoaded(hqUrl, true));
      }
    });

    // Background preload remaining frames gently
    const timer = setTimeout(() => {
      src.frames.forEach((hqUrl, idx) => {
        if (!priorityIndices.has(idx)) {
          loadTexture(hqUrl, true, () => markLoaded(hqUrl, true));
        }
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [src, safeIndex, totalFrames, highResOnly, loadTexture, onLoad]);

  // Resolve active texture & spritesheet UV offset
  const currentTexture: THREE.Texture | null = useMemo(() => {
    if (src.type === "spritesheet") {
      const tex = getCachedTexture(src.url);
      if (tex) {
        // Compute UV repeat & offset for grid cell (row-major, top-to-bottom)
        const col = safeIndex % src.cols;
        const row = Math.floor(safeIndex / src.cols);
        tex.repeat.set(1 / src.cols, 1 / src.rows);
        tex.offset.set(col / src.cols, 1 - (row + 1) / src.rows);
        tex.needsUpdate = true;
      }
      return tex;
    }

    const hqUrl = src.frames[safeIndex];
    const lqipUrl = !highResOnly ? src.lqipFrames?.[safeIndex] : undefined;
    return (hqUrl && getCachedTexture(hqUrl)) || (lqipUrl && getCachedTexture(lqipUrl)) || null;
  }, [src, safeIndex, highResOnly, getCachedTexture]);

  const preloadProgress = useMemo(() => {
    if (src.type === "spritesheet") return currentTexture ? 100 : 0;
    return totalFrames > 0 ? Math.min(100, Math.round((loadedCount / totalFrames) * 100)) : 100;
  }, [src.type, currentTexture, loadedCount, totalFrames]);

  return {
    currentTexture,
    isLoading: !currentTexture,
    preloadProgress,
    totalFrames,
    safeIndex,
  };
}
