"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import type { DirectionalLight, Group } from "three";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { useTheme } from "@/lib/contexts/ThemeContext";

const HERO_DIAMOND_POSTER =
  "https://images.unsplash.com/photo-1750767324156-03168af8f8a5?auto=format&fit=crop&w=900&q=85";

function DiamondScene({
  scrollProgress,
  isDark,
}: {
  scrollProgress: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const sweepLightRef = useRef<DirectionalLight>(null);

  useFrame((state, delta) => {
    const p = scrollProgress.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetRotY = t * 0.16 + p * Math.PI * 1.1 + state.pointer.x * 0.3;
      const targetRotX = 0.24 + state.pointer.y * 0.14;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * Math.min(1, delta * 4);
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * Math.min(1, delta * 4);
    }

    if (sweepLightRef.current) {
      sweepLightRef.current.position.x = Math.sin(p * Math.PI * 2 + t * 0.35) * 4.5;
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#141419" : "#f2efe9"]} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer intensity={1.7} position={[5, 2, 3]} scale={[6, 4, 1]} color="#fff7e6" />
        <Lightformer intensity={1.3} position={[-5, 2, -3]} scale={[6, 4, 1]} color="#e0ebff" />
      </Environment>

      <ambientLight intensity={isDark ? 0.65 : 0.9} />
      <directionalLight ref={sweepLightRef} position={[4, 6, 4]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-4, 3, -3]} intensity={1.0} color="#d4b87c" />

      {/* Centered 16-Facet Brilliant Cut Diamond with generous frame margin (zero top-edge clipping) */}
      <group ref={groupRef} scale={1.04} position={[0, 0.08, 0]}>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.52, 0.92, 0.32, 16]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            roughness={0.04}
            metalness={0.22}
            ior={2.417}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.02}
            iridescence={1}
            iridescenceIOR={2.4}
            iridescenceThicknessRange={[180, 620]}
            flatShading
          />
        </mesh>
        <mesh position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.92, 0.96, 16]} />
          <meshPhysicalMaterial
            color="#e2e8f0"
            roughness={0.05}
            metalness={0.28}
            ior={2.417}
            reflectivity={1}
            clearcoat={1}
            iridescence={1}
            iridescenceIOR={2.4}
            iridescenceThicknessRange={[180, 620]}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.925, 0.014, 12, 48]} />
          <meshStandardMaterial color="#b8965c" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      <ContactShadows position={[0, -1.05, 0]} opacity={isDark ? 0.32 : 0.16} scale={4.2} blur={2.4} far={2.2} />
    </>
  );
}

export function HeroDiamond3D() {
  const { ref, isActive } = useViewportVisibility<HTMLDivElement>("120px");
  const { isMobile, isLowPower, reducedMotion } = useDeviceCapability();
  const { resolvedTheme } = useTheme();
  const scrollProgress = useRef(0);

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
    <div ref={ref} className="w-full max-w-[460px] mx-auto">
      <div
        data-cursor="drag"
        className="relative aspect-square w-full rounded-2xl border border-theme-border bg-theme-elevated overflow-hidden shadow-sm"
        aria-label="Interactive 3D brilliant-cut diamond"
      >
        {isMobile || isLowPower ? (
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
            frameloop={isActive && !reducedMotion ? "always" : "demand"}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.22, 4.45], fov: 35 }}
            className="w-full h-full"
          >
            <DiamondScene scrollProgress={scrollProgress} isDark={isDark} />
          </Canvas>
        )}

        <div className="pointer-events-none absolute top-4 right-4 rounded-chip bg-theme-surface/90 backdrop-blur-sm border border-theme-border px-3 py-1 text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent">
          GIA · IGI · GCAL
        </div>
      </div>

      {/* Quiet caption below panel, hidden on touch devices */}
      {!isMobile && (
        <p className="hidden md:block text-center text-fluid-label uppercase tracking-[0.12em] text-theme-muted mt-3">
          Slowly rotating studio cut · Move cursor to inspect facets
        </p>
      )}
    </div>
  );
}
