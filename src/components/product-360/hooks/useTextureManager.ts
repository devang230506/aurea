"use client";
import { useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

interface TextureEntry {
  texture: THREE.Texture;
  isHighRes: boolean;
}

/**
 * Manages TextureLoader requests, LQIP -> HQ upgrades, and GPU texture disposal.
 */
export function useTextureManager(onError?: (err: Error) => void) {
  const loaderRef = useRef<THREE.TextureLoader | null>(null);
  const cacheRef = useRef<Map<string, TextureEntry>>(new Map());
  const inflightRef = useRef<Set<string>>(new Set());

  if (!loaderRef.current && typeof window !== "undefined") {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loaderRef.current = loader;
  }

  const loadTexture = useCallback(
    (url: string, isHighRes: boolean, onLoaded?: (tex: THREE.Texture) => void) => {
      const existing = cacheRef.current.get(url);
      if (existing) {
        onLoaded?.(existing.texture);
        return;
      }
      if (inflightRef.current.has(url) || !loaderRef.current) return;

      inflightRef.current.add(url);
      loaderRef.current.load(
        url,
        (texture) => {
          inflightRef.current.delete(url);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;
          texture.needsUpdate = true;

          cacheRef.current.set(url, { texture, isHighRes });
          onLoaded?.(texture);
        },
        undefined,
        () => {
          inflightRef.current.delete(url);
          onError?.(new Error(`Failed to load 360° frame texture: ${url}`));
        }
      );
    },
    [onError]
  );

  const getCachedTexture = useCallback((url: string): THREE.Texture | null => {
    return cacheRef.current.get(url)?.texture || null;
  }, []);

  // Dispose all GPU textures on unmount to prevent WebGL memory leaks
  useEffect(() => {
    const cache = cacheRef.current;
    const inflight = inflightRef.current;
    return () => {
      cache.forEach((entry) => entry.texture.dispose());
      cache.clear();
      inflight.clear();
    };
  }, []);

  return { loadTexture, getCachedTexture };
}
