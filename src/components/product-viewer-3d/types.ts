import type { GemDimensionsMm } from "@/lib/design-lab/sizing";
import type { RingDesignConfig } from "@/lib/design-lab/schema";

export type ViewerMode = "spin" | "inspect" | "views" | "material" | "gem";
export type CameraViewPreset = "Front" | "Top" | "Side" | "Profile" | "Finger View";
export type QualityTier = "high" | "medium" | "low" | "fallback";

export interface QualityPreset {
  tier: QualityTier;
  maxDpr: number;
  envResolution: 64 | 128;
  useRefractionMaterial: boolean;
  refractionBounces: number;
  refractionResolution: number;
  enableShadows: boolean;
  paveInstanceCap: number;
}

export interface ViewerHotspot {
  id: string;
  label: string;
  position: [number, number, number];
}

export interface ProductViewerManifestEntry {
  slug: string;
  name: string;
  altText: string;
  modelUrl: string;
  poster: string;
  frames: string[];
  hotspots: ViewerHotspot[];
}

export interface ProductViewer3DHandle {
  captureScreenshot: () => string | null;
  getSnapshot: (options: ProductViewerSnapshotOptions) => Promise<Blob | null>;
  setMode: (mode: ViewerMode) => void;
  setView: (view: CameraViewPreset) => void;
  resetView: () => void;
}

export interface ProductViewerSnapshotOptions {
  view: "top" | "angle";
  size: number;
  transparent: true;
}

export type ProductViewerSnapshot = (options: ProductViewerSnapshotOptions) => Promise<Blob | null>;

export interface ProductViewer3DProps {
  productName: string;
  productSlug?: string;
  altText?: string;
  poster: string;
  fallbackFrames?: string[];
  modelUrl?: string;
  hotspots?: ViewerHotspot[];
  /** Live Design Lab ring configuration when driving modular 3D jewelry. */
  designLabConfig?: RingDesignConfig;
  gemDimensions?: GemDimensionsMm;
  activeDesignStep?: number;
  onDesignConfigChange?: (updater: (prev: RingDesignConfig) => RingDesignConfig) => void;
  /** "view" activates when entering viewport; "intent" waits for user hover/tap on poster. */
  activation?: "view" | "intent";
  defaultMode?: ViewerMode;
  defaultView?: CameraViewPreset;
  compact?: boolean;
  hideMaterialControls?: boolean;
  stageClassName?: string;
  className?: string;
  screenReaderSummary?: string;
  onModeChange?: (mode: ViewerMode) => void;
}
