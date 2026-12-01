export type FrameSource =
  | { type: "sequence"; frames: string[]; lqipFrames?: string[] }
  | { type: "spritesheet"; url: string; cols: number; rows: number; totalFrames: number };

export interface Hotspot {
  id: string;
  label: string;
  frame: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  description?: string;
}

export interface Product360Config {
  src: FrameSource;
  poster?: string;
  width?: number | string;
  height?: number | string;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enableZoom?: boolean;
  enablePan?: boolean;
  frameCount?: number;
  hotspots?: Hotspot[];
  className?: string;
  onLoad?: () => void;
  onError?: (e: Error) => void;
}
