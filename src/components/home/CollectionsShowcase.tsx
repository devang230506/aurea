"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Mesh } from "three";
import { Reveal } from "@/components/motion/Reveal";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { useTheme } from "@/lib/contexts/ThemeContext";
import { cn } from "@/lib/utils";

const COLLECTION_SLIDES = [
  {
    id: "champagne",
    tag: "01 / Atelier Solitaire",
    title: "Warm Champagne Brilliance",
    subtitle: "Hand-forged 18K yellow gold paired with D-color Type IIa stones.",
    color: "#f5e6c8",
    accent: "#d4b87c",
    poster: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
    href: "/design-lab",
  },
  {
    id: "platinum",
    tag: "02 / Celestial Halo",
    title: "Platinum Ice Architecture",
    subtitle: "950 Platinum micro-pavé engineered for maximum light return.",
    color: "#e2e8f0",
    accent: "#94a3b8",
    poster: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=900&q=85",
    href: "/diamonds",
  },
  {
    id: "rose",
    tag: "03 / Eternal Pavé",
    title: "Rose Aurora Collection",
    subtitle: "Romantic 14K rose alloy sculpted around ideal-cut fancy ovals.",
    color: "#fde2e4",
    accent: "#e8a598",
    poster: "https://images.unsplash.com/photo-1607703829739-c05b7beddf60?auto=format&fit=crop&w=900&q=85",
    href: "/design-lab",
  },
] as const;

function CollectionGem3D({ color, isDark }: { color: string; isDark: boolean }) {
  const meshRef = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      meshRef.current.rotation.x = 0.32;
    }
  });
  return (
    <>
      <color attach="background" args={[isDark ? "#0b0b0e" : "#f3f1ec"]} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} position={[0, 5, 0]} scale={[8, 8, 1]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>
      <mesh ref={meshRef} scale={1.45}>
        <octahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.04}
          metalness={0.22}
          ior={2.4}
          iridescence={1}
          iridescenceIOR={2.4}
          clearcoat={1}
          flatShading
        />
      </mesh>
    </>
  );
}

export function CollectionsShowcase() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [splitPct, setSplitPct] = useState(50);
  const { ref, hasEntered, isActive } = useViewportVisibility<HTMLDivElement>("250px");
  const { isMobile, isLowPower } = useDeviceCapability();
  const { resolvedTheme } = useTheme();

  const active = COLLECTION_SLIDES[slideIndex];
  const isDark = resolvedTheme === "dark";

  return (
    <section
      id="collections"
      ref={ref}
      aria-labelledby="collections-heading"
      className="py-section-y bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6 space-y-16">
        {/* A2: Swipe Through Collections Slider */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <Reveal variant="slide-left">
              <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
                Curated Worlds
              </span>
              <h2 id="collections-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
                Swipe through <em className="italic text-theme-accent">collections</em>
              </h2>
            </Reveal>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous collection"
                onClick={() => setSlideIndex((i) => (i - 1 + COLLECTION_SLIDES.length) % COLLECTION_SLIDES.length)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent hover:text-theme-accent transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next collection"
                onClick={() => setSlideIndex((i) => (i + 1) % COLLECTION_SLIDES.length)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-border bg-theme-bg text-theme-text hover:border-theme-accent hover:text-theme-accent transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="rounded-card border border-theme-border bg-theme-bg overflow-hidden grid lg:grid-cols-2 items-center">
            <div className="p-8 md:p-12 space-y-5">
              <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
                {active.tag}
              </span>
              <h3 className="font-serif text-3xl md:text-4xl font-medium text-theme-text">
                {active.title}
              </h3>
              <p className="text-sm text-theme-soft max-w-md leading-relaxed">{active.subtitle}</p>
              <div className="flex items-center gap-3 pt-2">
                {COLLECTION_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Select ${s.title}`}
                    onClick={() => setSlideIndex(idx)}
                    className={cn(
                      "h-2.5 rounded-chip transition-all",
                      idx === slideIndex ? "w-8 bg-theme-accent" : "w-2.5 bg-theme-border hover:bg-theme-muted"
                    )}
                  />
                ))}
              </div>
              <Link
                href={active.href}
                className="inline-flex items-center gap-2 rounded-btn bg-theme-accent px-6 py-3 min-h-[44px] text-xs font-semibold uppercase tracking-wider text-theme-accent-fg hover:opacity-90 transition-opacity"
              >
                Explore Collection &rarr;
              </Link>
            </div>

            <div className="relative h-[300px] lg:h-[380px] bg-theme-elevated" data-cursor="drag">
              {isMobile || isLowPower || !hasEntered ? (
                <Image
                  src={active.poster}
                  alt={active.title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              ) : (
                <Canvas
                  frameloop={isActive ? "always" : "never"}
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 0, 4.2], fov: 38 }}
                >
                  <ambientLight intensity={0.9} />
                  <directionalLight position={[4, 5, 4]} intensity={2} color="#ffffff" />
                  <directionalLight position={[-4, -2, -3]} intensity={1.2} color={active.accent} />
                  <CollectionGem3D color={active.color} isDark={isDark} />
                </Canvas>
              )}
            </div>
          </div>
        </div>

        {/* A3: Swipe-to-Reveal Before / After */}
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
          <div>
            <Reveal variant="scramble">
              <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
                Craftsmanship Reveal
              </span>
            </Reveal>
            <h3 className="font-serif text-2xl md:text-3xl font-medium text-theme-text mt-2">
              From rough crystal to heirloom ring
            </h3>
            <p className="text-sm text-theme-soft mt-3 leading-relaxed">
              Drag the slider to reveal how our master cutters transform an uncut crystal into a
              mirror-finished engagement piece.
            </p>
            <input
              type="range"
              min={5}
              max={95}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Reveal raw stone to finished ring comparison"
              className="mt-6 w-full accent-gold cursor-ew-resize"
            />
          </div>

          <div className="relative aspect-[16/10] rounded-card overflow-hidden border border-theme-border select-none">
            <Image
              src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85"
              alt="Finished bespoke diamond ring"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
            <div style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }} className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1702149001693-67ca09997ecc?auto=format&fit=crop&w=1000&q=85"
                alt="Raw unmounted diamond crystal"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover grayscale contrast-125"
              />
            </div>
            <div
              style={{ left: `${splitPct}%` }}
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-theme-accent"
            />
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-obsidian/85 px-2.5 py-1 font-sans text-fluid-label uppercase tracking-[0.12em] text-white">
              Raw Stone
            </span>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-chip bg-theme-accent px-2.5 py-1 font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent-fg">
              Finished Ring
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
