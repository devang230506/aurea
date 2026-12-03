"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import type { RingDesignConfig } from "@/lib/design-lab/schema";
import type { GemDimensionsMm } from "@/lib/design-lab/sizing";
import { ViewerFeatureFlagProvider, type ViewerFeatureFlagOverrides } from "@/lib/viewer-3d/feature-flags";
import { RING_MODELS } from "@/lib/data";
import { ProductViewer3D } from "@/components/product-viewer-3d/ProductViewer3D";
import type {
  CameraViewPreset,
  ProductViewer3DHandle,
  ViewerHotspot,
} from "@/components/product-viewer-3d/types";

export type CameraPreset = Exclude<CameraViewPreset, "Front">;

export interface DesignLabCanvasHandle {
  captureScreenshot: () => string | null;
}

interface DesignLabCanvasProps {
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  activeStep: number;
  screenReaderSummary: string;
  hideMaterialControls?: boolean;
  showHotspots?: boolean;
  stageClassName?: string;
  onConfigChange?: (updater: (prev: RingDesignConfig) => RingDesignConfig) => void;
  featureFlagOverrides?: ViewerFeatureFlagOverrides;
}

export const DesignLabCanvas = forwardRef<DesignLabCanvasHandle, DesignLabCanvasProps>(
  function DesignLabCanvas(
    {
      config,
      dims,
      activeStep,
      screenReaderSummary,
      hideMaterialControls = true,
      showHotspots = false,
      stageClassName,
      onConfigChange,
      featureFlagOverrides = {},
    },
    ref
  ) {
    const viewerRef = useRef<ProductViewer3DHandle>(null);

    useImperativeHandle(ref, () => ({
      captureScreenshot: () => viewerRef.current?.captureScreenshot() ?? null,
    }));

    const fallbackFrames = useMemo(() => RING_MODELS.map((m) => m.image), []);
    const hotspots: ViewerHotspot[] = useMemo(
      () =>
        showHotspots
          ? [
              {
                id: "stone",
                label: `${config.diamond.carat.toFixed(2)} ct ${config.diamond.shape}`,
                position: [0, 0.96, 0],
              },
              {
                id: "setting",
                label: `${config.head.style} · ${config.head.metal} ${config.head.metalColor ?? ""}`.trim(),
                position: [0.46, 0.48, 0.2],
              },
            ]
          : [],
      [showHotspots, config.diamond.carat, config.diamond.shape, config.head.metal, config.head.metalColor, config.head.style]
    );

    return (
      <div className="w-full" aria-label={screenReaderSummary}>
        <ViewerFeatureFlagProvider value={featureFlagOverrides}>
        <ProductViewer3D
          ref={viewerRef}
          productName={`${config.diamond.carat.toFixed(2)} ct ${config.diamond.shape} Ring`}
          productSlug={`design-lab-${config.diamond.shape.toLowerCase()}`}
          altText={screenReaderSummary}
          poster={fallbackFrames[0]}
          fallbackFrames={fallbackFrames}
          hotspots={hotspots}
          designLabConfig={config}
          gemDimensions={dims}
          activeDesignStep={activeStep}
          onDesignConfigChange={onConfigChange}
          hideMaterialControls={hideMaterialControls}
          stageClassName={stageClassName}
          activation="view"
          screenReaderSummary={screenReaderSummary}
        />
        </ViewerFeatureFlagProvider>
      </div>
    );
  }
);
