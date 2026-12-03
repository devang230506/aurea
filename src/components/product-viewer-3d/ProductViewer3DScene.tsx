"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  PerformanceMonitor,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { AssembledRing3D } from "@/components/design-lab/ModularParts3D";
import { DEFAULT_DESIGN_CONFIG, type RingDesignConfig } from "@/lib/design-lab/schema";
import { getGemDimensionsMm, type GemDimensionsMm } from "@/lib/design-lab/sizing";
import { getViewerGemDimensionsMm } from "@/lib/viewer-3d/carat-mm-table";
import {
  disposeObject3D,
  getCachedModelScene,
  setCachedModelScene,
} from "@/lib/viewer-3d/asset-cache";
import {
  getQualityPreset,
  stepDownQualityTier,
  stepUpQualityTier,
} from "@/lib/viewer-3d/quality-tier";
import type {
  CameraViewPreset,
  QualityTier,
  ViewerHotspot,
  ViewerMode,
} from "./types";

export const CAMERA_PRESETS: Record<
  CameraViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  Front: { pos: [0, 1.45, 4.15], target: [0, 0.2, 0] },
  Top: { pos: [0, 4.1, 0.55], target: [0, 0.48, 0] },
  Side: { pos: [3.95, 0.95, 0.45], target: [0, 0.2, 0] },
  Profile: { pos: [2.55, 1.98, 3.05], target: [0, 0.22, 0] },
  "Finger View": { pos: [0.35, 2.55, 3.05], target: [0, 0.2, 0] },
};

const GEM_FOCUS_VIEW = {
  pos: [1.1, 1.82, 1.38] as [number, number, number],
  target: [0, 0.84, 0] as [number, number, number],
};

function ProgressBridge({ onProgress }: { onProgress: (pct: number, active: boolean) => void }) {
  const { progress, active } = useProgress();
  useEffect(() => {
    onProgress(Math.round(progress || 100), active);
  }, [progress, active, onProgress]);
  return null;
}

function DemandController({
  mode,
  viewPreset,
  activeDesignStep,
  reducedMotion,
  isInteracting,
  shouldSpinIdle,
  zoomCommand,
  rotateCommand,
  resetSignal,
  controlsRef,
  onFirstInteract,
}: {
  mode: ViewerMode;
  viewPreset: CameraViewPreset;
  activeDesignStep?: number;
  reducedMotion: boolean;
  isInteracting: boolean;
  shouldSpinIdle: boolean;
  zoomCommand: { dir: -1 | 0 | 1; seq: number };
  rotateCommand: { dir: -1 | 0 | 1; seq: number };
  resetSignal: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onFirstInteract: () => void;
}) {
  const { camera, invalidate, gl } = useThree();
  const desiredPos = useRef<[number, number, number]>(CAMERA_PRESETS[viewPreset].pos);
  const desiredTarget = useRef<[number, number, number]>(CAMERA_PRESETS[viewPreset].target);
  const lerping = useRef(false);
  const lastZoomSeq = useRef(0);
  const lastRotSeq = useRef(0);

  // Sync camera target on mode / preset / design step / reset changes
  useEffect(() => {
    if (mode === "gem") {
      desiredPos.current = GEM_FOCUS_VIEW.pos;
      desiredTarget.current = GEM_FOCUS_VIEW.target;
      lerping.current = true;
      invalidate();
      return;
    }

    if (activeDesignStep === 2) {
      desiredPos.current = [2.15, 2.1, 2.45];
      desiredTarget.current = [0, 0.52, 0];
    } else if (activeDesignStep === 3) {
      desiredPos.current = [2.75, 1.75, 3.2];
      desiredTarget.current = [0, 0.24, 0];
    } else {
      const p = CAMERA_PRESETS[viewPreset] ?? CAMERA_PRESETS.Profile;
      desiredPos.current = p.pos;
      desiredTarget.current = p.target;
    }
    lerping.current = true;
    invalidate();
  }, [mode, viewPreset, activeDesignStep, resetSignal, invalidate]);

  // Apply keyboard/button zoom steps
  useEffect(() => {
    if (zoomCommand.seq === lastZoomSeq.current || zoomCommand.dir === 0) return;
    lastZoomSeq.current = zoomCommand.seq;
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const offset = camera.position.clone().sub(ctrl.target);
    const scale = zoomCommand.dir > 0 ? 0.84 : 1.18;
    const nextLen = THREE.MathUtils.clamp(offset.length() * scale, 1.4, 6.2);
    offset.setLength(nextLen);
    camera.position.copy(ctrl.target).add(offset);
    ctrl.update();
    invalidate();
  }, [zoomCommand, camera, controlsRef, invalidate]);

  // Apply keyboard left/right orbit steps
  useEffect(() => {
    if (rotateCommand.seq === lastRotSeq.current || rotateCommand.dir === 0) return;
    lastRotSeq.current = rotateCommand.seq;
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const offset = camera.position.clone().sub(ctrl.target);
    const angle = rotateCommand.dir * 0.28;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const nx = offset.x * cos - offset.z * sin;
    const nz = offset.x * sin + offset.z * cos;
    offset.x = nx;
    offset.z = nz;
    camera.position.copy(ctrl.target).add(offset);
    ctrl.update();
    invalidate();
  }, [rotateCommand, camera, controlsRef, invalidate]);

  // Guarded wheel zoom: zoom only when viewer focused or Ctrl/Cmd held (never traps page scroll)
  useEffect(() => {
    const dom = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      const viewerHost = dom.closest("[data-viewer-root]");
      const focused = viewerHost && viewerHost.contains(document.activeElement);
      if (!focused && !e.ctrlKey && !e.metaKey) {
        return; // Let page scroll naturally
      }
      e.preventDefault();
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      const offset = camera.position.clone().sub(ctrl.target);
      const factor = e.deltaY > 0 ? 1.09 : 0.91;
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 1.4, 6.2);
      offset.setLength(nextLen);
      camera.position.copy(ctrl.target).add(offset);
      ctrl.update();
      onFirstInteract();
      invalidate();
    };
    dom.addEventListener("wheel", onWheel, { passive: false });
    return () => dom.removeEventListener("wheel", onWheel);
  }, [gl, camera, controlsRef, invalidate, onFirstInteract]);

  useFrame((_, delta) => {
    let needsMore = false;

    if (lerping.current) {
      const speed = reducedMotion ? 1 : Math.min(1, delta * 5.2);
      const targetVec = new THREE.Vector3(...desiredPos.current);
      const lookVec = new THREE.Vector3(...desiredTarget.current);
      camera.position.lerp(targetVec, speed);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(lookVec, speed);
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(targetVec) < 0.025) {
        lerping.current = false;
      } else {
        needsMore = true;
      }
    }

    if (shouldSpinIdle && !isInteracting && !reducedMotion && controlsRef.current) {
      controlsRef.current.update();
      needsMore = true;
    }

    if (needsMore) invalidate();
  });

  return null;
}

function countRenderableVertices(root: THREE.Object3D): number {
  let total = 0;
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      const pos = mesh.geometry.getAttribute?.("position");
      total += pos ? pos.count : 0;
    }
  });
  return total;
}

function CachedGlbAsset({
  modelUrl,
  onLoadedCustomMesh,
}: {
  modelUrl?: string;
  onLoadedCustomMesh: (hasCustomMesh: boolean) => void;
}) {
  const [sceneNode, setSceneNode] = useState<THREE.Object3D | null>(null);
  const { invalidate } = useThree();

  useEffect(() => {
    if (!modelUrl || !modelUrl.endsWith(".glb")) {
      setSceneNode(null);
      onLoadedCustomMesh(false);
      return;
    }

    const cached = getCachedModelScene(modelUrl);
    if (cached) {
      if (countRenderableVertices(cached) >= 24) {
        setSceneNode(cached.clone(true));
        onLoadedCustomMesh(true);
        invalidate();
        return;
      }
      setSceneNode(null);
      onLoadedCustomMesh(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
          import("three-stdlib"),
          import("three-stdlib"),
        ]);
        const loader = new GLTFLoader();
        const draco = new DRACOLoader();
        draco.setDecoderPath("/decoders/draco/");
        loader.setDRACOLoader(draco);
        const gltf = await loader.loadAsync(modelUrl);
        draco.dispose();
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }
        setCachedModelScene(modelUrl, gltf.scene);
        if (countRenderableVertices(gltf.scene) >= 24) {
          setSceneNode(gltf.scene.clone(true));
          onLoadedCustomMesh(true);
          invalidate();
        } else {
          setSceneNode(null);
          onLoadedCustomMesh(false);
        }
      } catch {
        if (!cancelled) {
          setSceneNode(null);
          onLoadedCustomMesh(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [modelUrl, invalidate, onLoadedCustomMesh]);

  if (!sceneNode) return null;
  return <primitive object={sceneNode} />;
}

export interface ProductViewer3DSceneHandle {
  captureScreenshot: () => string | null;
  getSnapshot: (options: { view: "top" | "angle"; size: number; transparent: true }) => Promise<Blob | null>;
}

export interface ProductViewer3DSceneProps {
  mode: ViewerMode;
  viewPreset: CameraViewPreset;
  tier: QualityTier;
  ceilingTier: QualityTier;
  isMobile: boolean;
  reducedMotion: boolean;
  isDark: boolean;
  isActive: boolean;
  viewerV2?: boolean;
  snapshotEnabled?: boolean;
  modelUrl?: string;
  designLabConfig?: RingDesignConfig;
  gemDimensions?: GemDimensionsMm;
  activeDesignStep?: number;
  hotspots?: ViewerHotspot[];
  zoomCommand: { dir: -1 | 0 | 1; seq: number };
  rotateCommand: { dir: -1 | 0 | 1; seq: number };
  resetSignal: number;
  onTierChange: (next: QualityTier) => void;
  onProgress: (pct: number, active: boolean) => void;
  onFirstInteract: () => void;
  onContextLost: () => void;
  onReady: (handle: ProductViewer3DSceneHandle) => void;
}

export function ProductViewer3DScene({
  mode,
  viewPreset,
  tier,
  ceilingTier,
  isMobile,
  reducedMotion,
  isDark,
  isActive,
  viewerV2 = false,
  snapshotEnabled = false,
  modelUrl,
  designLabConfig,
  gemDimensions,
  activeDesignStep,
  hotspots = [],
  zoomCommand,
  rotateCommand,
  resetSignal,
  onTierChange,
  onProgress,
  onFirstInteract,
  onContextLost,
  onReady,
}: ProductViewer3DSceneProps) {
  const [isInteracting, setIsInteracting] = useState(false);
  const [idleSpinActive, setIdleSpinActive] = useState(true);
  const [hasCustomGlbMesh, setHasCustomGlbMesh] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const sceneGroupRef = useRef<THREE.Group | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const preset = useMemo(() => getQualityPreset(tier, isMobile), [tier, isMobile]);
  const [dpr, setDpr] = useState<number>(preset.maxDpr);

  useEffect(() => {
    setDpr(preset.maxDpr);
  }, [preset.maxDpr]);

  const effectiveConfig = designLabConfig ?? DEFAULT_DESIGN_CONFIG;
  const effectiveDims = useMemo(
    () => gemDimensions ?? (viewerV2
      ? getViewerGemDimensionsMm(effectiveConfig.diamond.shape, effectiveConfig.diamond.carat)
      : getGemDimensionsMm(effectiveConfig.diamond.shape, effectiveConfig.diamond.carat)),
    [gemDimensions, effectiveConfig.diamond.shape, effectiveConfig.diamond.carat, viewerV2]
  );

  // Stop auto-rotate loop 4s after last interaction or when spin mode leaves
  const resetIdleStopTimer = useMemo(
    () => () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      setIdleSpinActive(mode === "spin" && !reducedMotion && isActive);
      if (mode === "spin" && !reducedMotion && isActive) {
        idleTimerRef.current = window.setTimeout(() => {
          setIdleSpinActive(false);
        }, 4200);
      }
    },
    [mode, reducedMotion, isActive]
  );

  useEffect(() => {
    resetIdleStopTimer();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleStopTimer]);

  // Pause immediately when tab becomes hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setIdleSpinActive(false);
      else resetIdleStopTimer();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [resetIdleStopTimer]);

  // Strict GPU disposal on unmount
  useEffect(() => {
    const group = sceneGroupRef.current;
    return () => {
      disposeObject3D(group);
    };
  }, []);

  const shouldUseRefraction =
    preset.useRefractionMaterial &&
    (mode === "gem" || (tier === "high" && isInteracting)) &&
    effectiveConfig.diamond.color !== "Black";

  const refractionProp = useMemo(
    () => ({
      enabled: shouldUseRefraction,
      bounces: preset.refractionBounces,
      resolution: preset.refractionResolution,
    }),
    [shouldUseRefraction, preset.refractionBounces, preset.refractionResolution]
  );

  return (
    <Canvas
      key={snapshotEnabled ? (viewerV2 ? "viewer-v2-snapshot" : "viewer-legacy-snapshot") : "viewer-legacy"}
      frameloop={isActive ? "demand" : "never"}
      shadows={preset.enableShadows}
      dpr={[1, dpr]}
      gl={{
        preserveDrawingBuffer: true,
        antialias: tier !== "low",
        powerPreference: "high-performance",
        alpha: snapshotEnabled,
        ...(viewerV2 ? { toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace } : {}),
      }}
      camera={{ position: CAMERA_PRESETS[viewPreset].pos, fov: 36 }}
      onCreated={({ gl, invalidate, scene, camera }) => {
        glCanvasRef.current = gl.domElement;
        if (viewerV2) gl.toneMappingExposure = 1.08;
        const onLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        gl.domElement.addEventListener("webglcontextlost", onLost, false);
        onReady({
          captureScreenshot: () => {
            invalidate();
            try {
              return gl.domElement.toDataURL("image/png");
            } catch {
              return null;
            }
          },
          getSnapshot: async ({ view, size, transparent }) => {
            const outputSize = Math.max(64, Math.min(1024, Math.round(size)));
            const target = new THREE.WebGLRenderTarget(outputSize, outputSize, {
              format: THREE.RGBAFormat,
              type: THREE.UnsignedByteType,
              depthBuffer: true,
              stencilBuffer: false,
              samples: gl.capabilities.isWebGL2 ? 4 : 0,
            });
            target.texture.colorSpace = THREE.SRGBColorSpace;
            const savedTarget = gl.getRenderTarget();
            const savedBackground = scene.background;
            const savedClearColor = gl.getClearColor(new THREE.Color()).clone();
            const savedClearAlpha = gl.getClearAlpha();
            const snapshotCamera = camera.clone() as THREE.PerspectiveCamera;
            const angle = view === "top" ? [0, 0, 3.35] : [2.55, 1.98, 3.05];
            snapshotCamera.aspect = 1;
            snapshotCamera.position.set(angle[0], angle[1], angle[2]);
            snapshotCamera.up.set(0, 1, 0);
            snapshotCamera.lookAt(0, 0.34, 0);
            snapshotCamera.updateProjectionMatrix();
            let snapshotCanvas: HTMLCanvasElement | null = null;
            try {
              if (transparent) scene.background = null;
              gl.setClearColor(0xffffff, transparent ? 0 : 1);
              gl.setRenderTarget(target);
              gl.clear(true, true, true);
              gl.render(scene, snapshotCamera);
              const pixels = new Uint8Array(outputSize * outputSize * 4);
              gl.readRenderTargetPixels(target, 0, 0, outputSize, outputSize, pixels);
              snapshotCanvas = document.createElement("canvas");
              snapshotCanvas.width = outputSize;
              snapshotCanvas.height = outputSize;
              const context = snapshotCanvas.getContext("2d");
              if (!context) return null;
              const image = context.createImageData(outputSize, outputSize);
              const rowBytes = outputSize * 4;
              for (let row = 0; row < outputSize; row += 1) {
                const from = (outputSize - row - 1) * rowBytes;
                image.data.set(pixels.subarray(from, from + rowBytes), row * rowBytes);
              }
              context.putImageData(image, 0, 0);
            } catch {
              return null;
            } finally {
              gl.setRenderTarget(savedTarget);
              gl.setClearColor(savedClearColor, savedClearAlpha);
              scene.background = savedBackground;
              target.dispose();
              invalidate();
            }
            if (!snapshotCanvas) return null;
            return new Promise<Blob | null>((resolve) => snapshotCanvas?.toBlob(resolve, "image/png"));
          },
        });
        invalidate();
      }}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <ProgressBridge onProgress={onProgress} />

      <PerformanceMonitor
        ms={300}
        onDecline={() => {
          setDpr((prev: number) => Math.max(1, +(prev - 0.25).toFixed(2)));
          const lower = stepDownQualityTier(tier);
          if (lower !== tier && lower !== "fallback") onTierChange(lower);
        }}
        onIncline={() => {
          setDpr(preset.maxDpr);
          const higher = stepUpQualityTier(tier, ceilingTier);
          if (higher !== tier) onTierChange(higher);
        }}
      />

      {!viewerV2 && <color attach="background" args={[isDark ? "#071a15" : "#f7f4ee"]} />}

      {/* Full 360° Bright Studio Softbox Dome (prevents dark black/green shadows on high-metalness prongs) */}
      <Environment resolution={preset.envResolution} frames={1}>
        <mesh scale={40}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial side={THREE.BackSide} color="#f5f1e8" />
        </mesh>
        <Lightformer intensity={3.2} position={[0, 6, 0]} scale={[12, 12, 1]} rotation={[Math.PI / 2, 0, 0]} color="#ffffff" />
        <Lightformer intensity={2.6} position={[5, 3, 4]} scale={[7, 5, 1]} color="#fff7e6" />
        <Lightformer intensity={2.2} position={[-5, 2.5, -3]} scale={[7, 5, 1]} color="#f5e6c4" />
        <Lightformer intensity={2.4} position={[0, 2, -6]} scale={[8, 4, 1]} color="#ffffff" />
        <Lightformer intensity={1.8} position={[0, -4, 3]} scale={[9, 4, 1]} color="#efe8da" />
        {viewerV2 && <>
          <Lightformer intensity={0.22} position={[-4, 1.5, 2]} scale={[1.1, 8, 1]} color="#0b2e26" />
          <Lightformer intensity={0.18} position={[4, 1, -2]} scale={[1.2, 7, 1]} color="#0b2e26" />
        </>}
      </Environment>

      <ambientLight intensity={viewerV2 ? 0.42 : isDark ? 0.85 : 1.05} />
      <hemisphereLight args={["#ffffff", "#e8dfc9", viewerV2 ? 0.35 : 0.75]} />
      <directionalLight position={[4, 7, 5]} intensity={viewerV2 ? 1.3 : 2.4} castShadow={preset.enableShadows} />
      <directionalLight position={[-4, 4, -4]} intensity={viewerV2 ? 1.1 : 1.45} color="#fff3dc" />

      <group ref={sceneGroupRef}>
        {modelUrl && !designLabConfig && (
          <CachedGlbAsset modelUrl={modelUrl} onLoadedCustomMesh={setHasCustomGlbMesh} />
        )}

        {(!hasCustomGlbMesh || designLabConfig) && (
          <AssembledRing3D
            config={effectiveConfig}
            dims={effectiveDims}
            lowPower={tier === "low" || isMobile}
            reducedMotion={reducedMotion}
            refraction={refractionProp}
            viewerV2={viewerV2}
          />
        )}

        {hotspots.map((spot) => (
          <Html key={spot.id} position={spot.position} center occlude>
            <div className="pointer-events-none select-none whitespace-nowrap rounded-pill bg-theme-emerald/90 border border-theme-accent/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-theme-champagne-soft shadow-emerald">
              {spot.label}
            </div>
          </Html>
        ))}
      </group>

      {preset.enableShadows && (
        <ContactShadows
          position={[0, -1.2, 0]}
          opacity={isDark ? 0.36 : 0.22}
          scale={5}
          blur={2.4}
          far={2.4}
          frames={1}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        autoRotate={idleSpinActive && mode === "spin" && !reducedMotion}
        autoRotateSpeed={0.85}
        minDistance={1.4}
        maxDistance={6.2}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI * 0.65}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        onStart={() => {
          setIsInteracting(true);
          onFirstInteract();
          resetIdleStopTimer();
        }}
        onEnd={() => {
          setIsInteracting(false);
          resetIdleStopTimer();
        }}
      />

      <DemandController
        mode={mode}
        viewPreset={viewPreset}
        activeDesignStep={activeDesignStep}
        reducedMotion={reducedMotion}
        isInteracting={isInteracting}
        shouldSpinIdle={idleSpinActive}
        zoomCommand={zoomCommand}
        rotateCommand={rotateCommand}
        resetSignal={resetSignal}
        controlsRef={controlsRef}
        onFirstInteract={onFirstInteract}
      />
    </Canvas>
  );
}
