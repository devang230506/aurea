"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { GemDimensionsMm } from "@/lib/design-lab/sizing";
import { AssembledRing3D } from "./ModularParts3D";
import { RING_MODELS } from "@/lib/data";
import { useTheme } from "@/lib/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import type { Product360Config } from "@/components/product-360/types";

const Product360Viewer = dynamic(
  () => import("@/components/product-360/Product360Viewer").then((m) => m.Product360Viewer),
  { ssr: false }
);

export type CameraPreset = "Top" | "Side" | "Profile" | "Finger View";

export interface DesignLabCanvasHandle {
  captureScreenshot: () => string | null;
}

const PRESET_VIEWS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  Top: { pos: [0, 3.8, 0.45], target: [0, 0.55, 0] },
  Side: { pos: [3.6, 0.8, 0.4], target: [0, 0.2, 0] },
  Profile: { pos: [2.4, 1.85, 2.7], target: [0, 0.35, 0] },
  "Finger View": { pos: [0.3, 2.4, 2.8], target: [0, 0.25, 0] },
};

function CameraRig({
  preset,
  activeStep,
  reducedMotion,
}: {
  preset: CameraPreset;
  activeStep: number;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useRef<[number, number, number]>(PRESET_VIEWS.Profile.pos);
  const desiredTarget = useRef<[number, number, number]>(PRESET_VIEWS.Profile.target);
  const animating = useRef(false);

  useEffect(() => {
    const view = PRESET_VIEWS[preset];
    desiredPos.current = view.pos;
    desiredTarget.current = view.target;
    animating.current = true;
  }, [preset]);

  useEffect(() => {
    // Auto-focus camera slightly closer to head on Head step, or band on Band step
    if (activeStep === 2) {
      desiredPos.current = [1.85, 1.95, 2.1];
      desiredTarget.current = [0, 0.72, 0];
      animating.current = true;
    } else if (activeStep === 3) {
      desiredPos.current = [2.6, 0.9, 2.7];
      desiredTarget.current = [0, -0.05, 0];
      animating.current = true;
    } else if (activeStep === 1 || activeStep === 4) {
      desiredPos.current = PRESET_VIEWS.Profile.pos;
      desiredTarget.current = PRESET_VIEWS.Profile.target;
      animating.current = true;
    }
  }, [activeStep]);

  useFrame((_, delta) => {
    if (!animating.current) return;
    const speed = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    camera.position.lerp(
      { x: desiredPos.current[0], y: desiredPos.current[1], z: desiredPos.current[2] } as never,
      speed
    );
    if (controlsRef.current) {
      controlsRef.current.target.lerp(
        { x: desiredTarget.current[0], y: desiredTarget.current[1], z: desiredTarget.current[2] } as never,
        speed
      );
      controlsRef.current.update();
    }
    const dist = Math.hypot(
      camera.position.x - desiredPos.current[0],
      camera.position.y - desiredPos.current[1],
      camera.position.z - desiredPos.current[2]
    );
    if (dist < 0.03) animating.current = false;
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      autoRotate={!reducedMotion}
      autoRotateSpeed={0.65}
      minDistance={1.8}
      maxDistance={6.2}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI * 0.62}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

interface DesignLabCanvasProps {
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  activeStep: number;
  screenReaderSummary: string;
}

export const DesignLabCanvas = forwardRef<DesignLabCanvasHandle, DesignLabCanvasProps>(
  function DesignLabCanvas({ config, dims, activeStep, screenReaderSummary }, ref) {
    const [preset, setPreset] = useState<CameraPreset>("Profile");
    const [useFallback, setUseFallback] = useState(false);
    const [progress, setProgress] = useState(0);
    const [ready, setReady] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const glCanvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      setIsMobile(window.innerWidth < 768);
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      const timer = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(timer);
            setReady(true);
            return 100;
          }
          return Math.min(100, p + 25);
        });
      }, 90);

      // WebGL availability check
      try {
        const c = document.createElement("canvas");
        const ctx = c.getContext("webgl2") || c.getContext("webgl");
        if (!ctx) setUseFallback(true);
      } catch {
        setUseFallback(true);
      }

      return () => clearInterval(timer);
    }, []);

    useImperativeHandle(ref, () => ({
      captureScreenshot: () => {
        try {
          return glCanvasRef.current?.toDataURL("image/png") ?? null;
        } catch {
          return null;
        }
      },
    }));

    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const fallback360Config: Product360Config = {
      src: {
        type: "sequence",
        frames: RING_MODELS.map((m) => m.image),
      },
      poster: RING_MODELS[0].image,
      height: 360,
      autoRotate: false,
      enableZoom: true,
    };

    return (
      <div className="relative rounded-2xl border border-line bg-gradient-to-b from-surface to-bg-alt overflow-hidden shadow-sm">
        {/* Screen-reader live ring summary */}
        <p className="sr-only" aria-live="polite">
          {screenReaderSummary}
        </p>

        {/* Top-left Mode & Dimensions Readout */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-surface/90 backdrop-blur-sm border border-line px-3 py-1 font-sans text-[11px] font-medium tabular-nums text-ink">
            {dims.lengthMm} × {dims.widthMm} × {dims.depthMm} mm · L/W {dims.lwRatio}
          </span>
          <button
            type="button"
            onClick={() => setUseFallback((f) => !f)}
            className="rounded-full bg-surface/90 backdrop-blur-sm border border-line px-3 py-1 text-[11px] font-medium text-ink-soft hover:text-ink transition-colors"
          >
            {useFallback ? "Switch to 3D Studio" : "Fallback 360°"}
          </button>
        </div>

        {/* Canvas or 360 Fallback */}
        {useFallback ? (
          <div className="p-4 pt-12">
            <Product360Viewer config={fallback360Config} />
            <p className="text-[11px] text-muted text-center mt-2">
              Pre-rendered rotation fallback active for low-power / non-WebGL compatibility.
            </p>
          </div>
        ) : (
          <div className="relative aspect-square w-full max-h-[540px]">
            <Canvas
              shadows
              dpr={isMobile ? [1, 1.5] : [1, 2]}
              gl={{ preserveDrawingBuffer: true, antialias: true }}
              onCreated={({ gl }) => {
                glCanvasRef.current = gl.domElement;
                setProgress(100);
                setReady(true);
              }}
              camera={{ position: PRESET_VIEWS.Profile.pos, fov: 36 }}
              className="w-full h-full cursor-grab active:cursor-grabbing"
            >
              {/* Local procedural studio HDRI (zero external network request) */}
              <color attach="background" args={[isDark ? "#141419" : "#f3f1ec"]} />
              <Environment resolution={128} frames={1}>
                <Lightformer intensity={2.5} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
                <Lightformer intensity={1.8} position={[5, 2, 3]} scale={[6, 4, 1]} color="#fff7e6" />
                <Lightformer intensity={1.4} position={[-5, 2, -3]} scale={[6, 4, 1]} color="#e0ebff" />
              </Environment>

              <ambientLight intensity={0.7} />
              <directionalLight position={[4, 7, 5]} intensity={2.0} castShadow />
              <directionalLight position={[-4, 3, -4]} intensity={1.0} color="#f5e6c8" />

              <AssembledRing3D
                config={config}
                dims={dims}
                lowPower={isMobile}
                reducedMotion={reducedMotion}
              />

              <ContactShadows position={[0, -1.2, 0]} opacity={0.28} scale={5} blur={2.4} far={2.4} />
              <CameraRig preset={preset} activeStep={activeStep} reducedMotion={reducedMotion} />
            </Canvas>

            {/* Branded "Loading 3D ring" Overlay */}
            {!ready && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-bg/90 backdrop-blur-sm gap-3">
                <span className="font-serif text-xl tracking-[0.2em] text-ink uppercase">AUREA</span>
                <p className="text-xs text-ink-soft">Loading 3D ring… {progress}%</p>
                <div className="w-40 h-1 rounded-full bg-line overflow-hidden">
                  <div
                    style={{ width: `${progress}%` }}
                    className="h-full bg-gold transition-all duration-150"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Camera Presets Bar */}
        {!useFallback && (
          <div className="border-t border-line bg-surface/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Camera angle presets">
              {(Object.keys(PRESET_VIEWS) as CameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={cn(
                    "min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors",
                    preset === p
                      ? "bg-ink text-white"
                      : "bg-bg-alt text-ink-soft hover:text-ink"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-muted">Drag to orbit · Scroll to zoom</span>
          </div>
        )}
      </div>
    );
  }
);
