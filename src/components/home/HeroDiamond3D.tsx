"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { useTheme } from "@/lib/contexts/ThemeContext";
import {
  acquireWebGLSlot,
  releaseWebGLSlot,
  subscribeWebGLSlot,
} from "@/lib/viewer-3d/context-registry";
import { HERO_CAMPAIGN } from "@/lib/emerald-content";

const HERO_DIAMOND_POSTER = HERO_CAMPAIGN.posterImage;

function ChampagneMotes() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 42;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = i * 2.39996;
      const r = 1.25 + (i % 7) * 0.19;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = ((i % 9) - 4) * 0.24;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y -= delta * 0.09;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.036}
        color="#d9be83"
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function DiamondScene({
  scrollProgress,
  spinImpulse,
  isDark,
}: {
  scrollProgress: React.MutableRefObject<number>;
  spinImpulse: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const sweepLightRef = useRef<THREE.DirectionalLight>(null);
  const spinCurrent = useRef(0);

  useFrame((state, delta) => {
    const p = scrollProgress.current;
    const t = state.clock.elapsedTime;

    spinCurrent.current += (spinImpulse.current - spinCurrent.current) * Math.min(1, delta * 3.5);

    if (groupRef.current) {
      const targetRotY = t * 0.2 + p * Math.PI * 1.15 + state.pointer.x * 0.36 + spinCurrent.current;
      const targetRotX = 0.24 + state.pointer.y * 0.16;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * Math.min(1, delta * 4.5);
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * Math.min(1, delta * 4.5);
      groupRef.current.position.y = 0.1 + Math.sin(t * 1.25) * 0.04;
    }

    if (haloRef.current) {
      haloRef.current.rotation.z = -t * 0.14;
      haloRef.current.rotation.y = t * 0.08;
    }

    if (sweepLightRef.current) {
      sweepLightRef.current.position.x = Math.sin(p * Math.PI * 2 + t * 0.45) * 4.6;
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#05130f" : "#0b2e26"]} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.6} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer intensity={1.9} position={[5, 2, 3]} scale={[6, 4, 1]} color="#fff7e6" />
        <Lightformer intensity={1.6} position={[-5, 2, -3]} scale={[6, 4, 1]} color="#c9aa6b" />
        <Lightformer intensity={1.2} position={[0, -4, 3]} scale={[8, 3, 1]} color="#14503f" />
      </Environment>

      <ambientLight intensity={isDark ? 0.72 : 0.95} />
      <directionalLight ref={sweepLightRef} position={[4, 6, 4]} intensity={2.5} color="#ffffff" />
      <directionalLight position={[-4, 3, -3]} intensity={1.25} color="#c9aa6b" />

      <group ref={groupRef} scale={1.06} position={[0, 0.1, 0]}>
        {/* Crown facets */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.52, 0.92, 0.32, 16]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            roughness={0.03}
            metalness={0.22}
            ior={2.417}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.02}
            iridescence={1}
            iridescenceIOR={2.4}
            iridescenceThicknessMinimum={200}
            iridescenceThicknessMaximum={650}
            flatShading
          />
        </mesh>

        {/* Table emerald glint top */}
        <mesh position={[0, 0.445, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.51, 16]} />
          <meshPhysicalMaterial
            color="#eefcf6"
            roughness={0.02}
            metalness={0.18}
            ior={2.417}
            iridescence={1}
            clearcoat={1}
          />
        </mesh>

        {/* Pavilion */}
        <mesh position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.92, 0.98, 16]} />
          <meshPhysicalMaterial
            color="#e2ece9"
            roughness={0.04}
            metalness={0.28}
            ior={2.417}
            reflectivity={1}
            clearcoat={1}
            iridescence={1}
            iridescenceIOR={2.4}
            iridescenceThicknessMinimum={180}
            iridescenceThicknessMaximum={620}
            flatShading
          />
        </mesh>

        {/* Champagne Gold Bezel Girdle Ring */}
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.93, 0.016, 12, 56]} />
          <meshStandardMaterial color="#c9aa6b" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>

      {/* Orbital Champagne Atelier Ring */}
      <mesh ref={haloRef} position={[0, 0.05, 0]} rotation={[1.22, 0.32, 0]}>
        <torusGeometry args={[1.45, 0.011, 10, 72]} />
        <meshStandardMaterial color="#c9aa6b" metalness={0.95} roughness={0.18} />
      </mesh>

      <ChampagneMotes />

      <ContactShadows position={[0, -1.1, 0]} opacity={isDark ? 0.36 : 0.2} scale={4.4} blur={2.4} far={2.4} />
    </>
  );
}

export function HeroDiamond3D() {
  const { ref, isActive } = useViewportVisibility<HTMLDivElement>("120px");
  const { isMobile, isLowPower, reducedMotion } = useDeviceCapability();
  const { resolvedTheme } = useTheme();
  const [ownsSlot, setOwnsSlot] = useState(false);
  const scrollProgress = useRef(0);
  const spinImpulse = useRef(0);

  useEffect(() => {
    const slotId = "home-hero-diamond";
    const unsubscribe = subscribeWebGLSlot((owner) => {
      setOwnsSlot(owner === slotId);
    });
    if (isActive && !isMobile && !isLowPower) {
      setOwnsSlot(acquireWebGLSlot(slotId, 1));
    } else {
      releaseWebGLSlot(slotId);
      setOwnsSlot(false);
    }
    return () => {
      unsubscribe();
      releaseWebGLSlot(slotId);
    };
  }, [isActive, isMobile, isLowPower]);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const maxScroll = Math.max(1, window.innerHeight);
        scrollProgress.current = Math.min(1, window.scrollY / maxScroll);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const isDark = resolvedTheme === "dark";

  return (
    <div ref={ref} className="w-full max-w-[460px] mx-auto relative">
      {/* Soft champagne glow halo behind the arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-theme-accent/15 blur-3xl"
      />
      <div
        role="button"
        tabIndex={0}
        data-cursor="drag"
        onClick={() => {
          if (!reducedMotion && !isMobile && !isLowPower) {
            spinImpulse.current += Math.PI * 2;
          }
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !reducedMotion && !isMobile && !isLowPower) {
            e.preventDefault();
            spinImpulse.current += Math.PI * 2;
          }
        }}
        className="group relative aspect-[4/4.4] w-full arch-frame border border-theme-accent/45 bg-theme-emerald-soft overflow-hidden shadow-emerald-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
        aria-label="Interactive 3D brilliant-cut diamond. Click or press Enter to spin."
      >
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 h-4 w-4 border-b border-l border-theme-accent/65" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 h-4 w-4 border-b border-r border-theme-accent/65" />

        {isMobile || isLowPower || !ownsSlot ? (
          <Image
            src={HERO_DIAMOND_POSTER}
            alt="GIA Certified Round Brilliant Diamond"
            fill
            priority
            sizes="(max-width: 768px) 92vw, 460px"
            className="object-cover"
          />
        ) : (
          <Canvas
            frameloop={isActive && ownsSlot && !reducedMotion ? "always" : isActive && ownsSlot ? "demand" : "never"}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.22, 4.75], fov: 35 }}
            className="w-full h-full"
          >
            <DiamondScene scrollProgress={scrollProgress} spinImpulse={spinImpulse} isDark={isDark} />
          </Canvas>
        )}

        <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 rounded-chip bg-theme-emerald/90 backdrop-blur-sm border border-theme-accent/45 px-3.5 py-1 text-fluid-label font-semibold uppercase tracking-[0.14em] text-theme-champagne-soft whitespace-nowrap">
          GIA · IGI · GCAL
        </div>

        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-chip bg-theme-emerald/85 backdrop-blur-sm border border-theme-champagne-soft/20 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-theme-champagne-soft whitespace-nowrap">
          VVS1 · 2.417 IOR Optical Sim
        </div>
      </div>

      {!isMobile && (
        <p className="hidden md:block text-center text-fluid-label uppercase tracking-[0.14em] text-theme-emerald-fg/75 mt-3.5">
          Move cursor to inspect facets · Click diamond for 360° spin
        </p>
      )}
    </div>
  );
}
