import * as THREE from "three";

interface CacheEntry {
  url: string;
  scene: THREE.Object3D;
  lastUsed: number;
}

const MAX_CACHE_ENTRIES = 6;
const cache = new Map<string, CacheEntry>();
const prefetchedUrls = new Set<string>();

export function disposeMaterialTextures(mat: THREE.Material) {
  const rec = mat as unknown as Record<string, unknown>;
  for (const val of Object.values(rec)) {
    if (val && typeof val === "object" && "isTexture" in val && (val as THREE.Texture).isTexture) {
      (val as THREE.Texture).dispose();
    }
  }
  mat.dispose();
}

export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(disposeMaterialTextures);
      } else {
        disposeMaterialTextures(mesh.material);
      }
    }
  });
}

export function getCachedModelScene(url: string): THREE.Object3D | null {
  const entry = cache.get(url);
  if (!entry) return null;
  entry.lastUsed = Date.now();
  cache.delete(url);
  cache.set(url, entry);
  return entry.scene.clone(true);
}

export function setCachedModelScene(url: string, scene: THREE.Object3D): void {
  if (cache.has(url)) {
    const existing = cache.get(url)!;
    existing.lastUsed = Date.now();
    cache.delete(url);
    cache.set(url, existing);
    return;
  }

  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) {
      const evicted = cache.get(oldestKey);
      cache.delete(oldestKey);
      disposeObject3D(evicted?.scene);
    }
  }

  cache.set(url, { url, scene: scene.clone(true), lastUsed: Date.now() });
}

export function clearViewerAssetCache(): void {
  Array.from(cache.values()).forEach((entry) => {
    disposeObject3D(entry.scene);
  });
  cache.clear();
}

export function getViewerCacheSize(): number {
  return cache.size;
}

export function prefetchModelAsset(url: string | undefined): void {
  if (!url || typeof window === "undefined" || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);

  const run = () => {
    fetch(url, { cache: "force-cache" }).catch(() => {
      prefetchedUrls.delete(url);
    });
  };

  if ("requestIdleCallback" in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run);
  } else {
    setTimeout(run, 200);
  }
}
