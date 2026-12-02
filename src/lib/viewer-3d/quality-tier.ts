import type {
  CameraViewPreset,
  QualityPreset,
  QualityTier,
  ViewerMode,
} from "../../components/product-viewer-3d/types";

export interface DeviceSignals {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  isCoarsePointer?: boolean;
  reducedMotion?: boolean;
  hasWebGL?: boolean;
  measuredFps?: number;
}

const TIER_PRESETS: Record<QualityTier, QualityPreset> = {
  high: {
    tier: "high",
    maxDpr: 2,
    envResolution: 128,
    useRefractionMaterial: true,
    refractionBounces: 3,
    refractionResolution: 512,
    enableShadows: true,
    paveInstanceCap: 48,
  },
  medium: {
    tier: "medium",
    maxDpr: 1.5,
    envResolution: 64,
    useRefractionMaterial: true,
    refractionBounces: 2,
    refractionResolution: 256,
    enableShadows: true,
    paveInstanceCap: 24,
  },
  low: {
    tier: "low",
    maxDpr: 1.25,
    envResolution: 64,
    useRefractionMaterial: false,
    refractionBounces: 0,
    refractionResolution: 0,
    enableShadows: false,
    paveInstanceCap: 12,
  },
  fallback: {
    tier: "fallback",
    maxDpr: 1,
    envResolution: 64,
    useRefractionMaterial: false,
    refractionBounces: 0,
    refractionResolution: 0,
    enableShadows: false,
    paveInstanceCap: 0,
  },
};

const TIER_ORDER: QualityTier[] = ["high", "medium", "low", "fallback"];
const SESSION_KEY = "aurea_viewer_prefs_v1";

export function getQualityPreset(tier: QualityTier, isMobile = false): QualityPreset {
  const base = TIER_PRESETS[tier];
  return {
    ...base,
    maxDpr: isMobile ? Math.min(1.5, base.maxDpr) : base.maxDpr,
  };
}

export function detectQualityTier(signals: DeviceSignals): QualityTier {
  if (signals.hasWebGL === false) return "fallback";

  const cores = signals.hardwareConcurrency ?? 8;
  const ram = signals.deviceMemory ?? 8;
  const mobile = Boolean(signals.isCoarsePointer);
  const fps = signals.measuredFps;

  if (typeof fps === "number") {
    if (fps < 24) return "low";
    if (fps < 45) return "medium";
  }

  if (cores <= 2 || ram <= 2) return "low";
  if (mobile || cores <= 4 || ram <= 4) return "medium";
  return "high";
}

export function stepDownQualityTier(current: QualityTier): QualityTier {
  const idx = TIER_ORDER.indexOf(current);
  if (idx === -1 || idx >= TIER_ORDER.length - 1) return current;
  return TIER_ORDER[idx + 1];
}

export function stepUpQualityTier(current: QualityTier, ceiling: QualityTier): QualityTier {
  const curIdx = TIER_ORDER.indexOf(current);
  const ceilIdx = TIER_ORDER.indexOf(ceiling);
  if (curIdx <= ceilIdx) return current;
  return TIER_ORDER[curIdx - 1];
}

export function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export interface ViewerSessionPrefs {
  mode?: ViewerMode;
  view?: CameraViewPreset;
}

export function loadViewerSessionPrefs(): ViewerSessionPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ViewerSessionPrefs;
  } catch {
    return {};
  }
}

export function saveViewerSessionPrefs(prefs: ViewerSessionPrefs): void {
  if (typeof window === "undefined") return;
  try {
    const prev = loadViewerSessionPrefs();
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...prev, ...prefs }));
  } catch {
    // ignore storage limits
  }
}
