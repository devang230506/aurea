"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FrameSource } from "./types";
import { useFrameSequence } from "./hooks/useFrameSequence";

interface SceneContentProps {
  src: FrameSource;
  frameIndex: number;
  zoom: number;
  pan: { x: number; y: number };
  highResOnly?: boolean;
  onLoad?: () => void;
  onError?: (e: Error) => void;
  onProgress?: (pct: number, isLoading: boolean) => void;
}

function SceneContent({
  src,
  frameIndex,
  zoom,
  pan,
  highResOnly,
  onLoad,
  onError,
  onProgress,
}: SceneContentProps) {
  const { camera, viewport, size } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  const { currentTexture, isLoading, preloadProgress } = useFrameSequence({
    src,
    currentIndex: frameIndex,
    highResOnly,
    onLoad,
    onError,
  });

  useEffect(() => {
    onProgress?.(preloadProgress, isLoading);
  }, [preloadProgress, isLoading, onProgress]);

  // Fit plane cleanly to camera frustum on resize/load
  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const aspect = size.width / Math.max(1, size.height);
    const targetAspect = 4 / 3;
    const planeW = aspect >= targetAspect ? viewport.height * targetAspect : viewport.width;
    const planeH = planeW / targetAspect;
    meshRef.current.scale.set(planeW, planeH, 1);
  }, [viewport.width, viewport.height, size.width, size.height]);

  // Optical zoom via PerspectiveCamera.zoom + bounded texture pan
  useFrame(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.zoom - zoom) > 0.001) {
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
      }
    }
    if (meshRef.current) {
      meshRef.current.position.set(pan.x, pan.y, 0);
    }
    if (materialRef.current && currentTexture && materialRef.current.map !== currentTexture) {
      materialRef.current.map = currentTexture;
      materialRef.current.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[2, 4, 5]} intensity={0.45} />
      <mesh ref={meshRef}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          ref={materialRef}
          map={currentTexture}
          transparent
          alphaTest={0.01}
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>
    </>
  );
}

export interface Product360CanvasProps {
  src: FrameSource;
  frameIndex: number;
  zoom: number;
  pan: { x: number; y: number };
  highResOnly?: boolean;
  onLoad?: () => void;
  onError?: (e: Error) => void;
  onProgress?: (pct: number, isLoading: boolean) => void;
}

export default function Product360Canvas(props: Product360CanvasProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 32 }}
      gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: "high-performance" }}
      dpr={[1, 2]}
      className="w-full h-full"
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
