"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Check, Sparkles } from "lucide-react";
import type { Group } from "three";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { useCart } from "@/lib/contexts/CartContext";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { useTheme } from "@/lib/contexts/ThemeContext";
import { DIAMONDS } from "@/lib/data";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const METALS_3D = [
  { id: "18k-yg", label: "18K Yellow Gold", color: "#d4af37", delta: 0 },
  { id: "pt-950", label: "Platinum 950", color: "#e5e7eb", delta: 350 },
  { id: "18k-rg", label: "18K Rose Gold", color: "#e8b49a", delta: 100 },
] as const;

const SHAPES_3D = [
  { id: "Round", label: "Round", delta: 0 },
  { id: "Oval", label: "Oval", delta: 150 },
  { id: "Emerald", label: "Emerald", delta: 250 },
  { id: "Princess", label: "Princess", delta: 100 },
] as const;

const CARATS_3D = [
  { value: 1.0, label: "1.00 ct", price: 1450 },
  { value: 1.5, label: "1.50 ct", price: 2350 },
  { value: 2.5, label: "2.50 ct", price: 4200 },
] as const;

function LiveRingMesh({
  metalColor,
  shape,
  caratScale,
  isDark,
}: {
  metalColor: string;
  shape: string;
  caratScale: number;
  isDark: boolean;
}) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.25;
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#0b0b0e" : "#f3f1ec"]} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} position={[0, 5, 0]} scale={[8, 8, 1]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>
      <group ref={ref} rotation={[0.45, 0, 0]} scale={1.15}>
        <mesh>
          <torusGeometry args={[1.05, 0.11, 24, 64]} />
          <meshStandardMaterial color={metalColor} metalness={0.95} roughness={0.14} />
        </mesh>

        <group position={[0, 1.25, 0]} scale={caratScale}>
          {shape === "Princess" || shape === "Emerald" ? (
            <mesh>
              <boxGeometry args={[0.48, 0.34, shape === "Emerald" ? 0.66 : 0.48]} />
              <meshPhysicalMaterial
                color="#f8fafc"
                roughness={0.04}
                metalness={0.22}
                ior={2.417}
                iridescence={1}
                clearcoat={1}
                flatShading
              />
            </mesh>
          ) : (
            <mesh scale={shape === "Oval" ? [0.85, 1, 1.25] : [1, 1, 1]}>
              <cylinderGeometry args={[0.22, 0.38, 0.34, 16]} />
              <meshPhysicalMaterial
                color="#f8fafc"
                roughness={0.04}
                metalness={0.22}
                ior={2.417}
                iridescence={1}
                clearcoat={1}
                flatShading
              />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}

export function RingConfiguratorTeaser() {
  const { add, openDrawer } = useCart();
  const { ref, hasEntered, isActive } = useViewportVisibility<HTMLDivElement>("250px");
  const { isMobile, isLowPower } = useDeviceCapability();
  const { resolvedTheme } = useTheme();

  const [metalId, setMetalId] = useState<(typeof METALS_3D)[number]["id"]>("18k-yg");
  const [shapeId, setShapeId] = useState<(typeof SHAPES_3D)[number]["id"]>("Round");
  const [caratIdx, setCaratIdx] = useState(1);
  const [added, setAdded] = useState(false);

  const metal = METALS_3D.find((m) => m.id === metalId) ?? METALS_3D[0];
  const shape = SHAPES_3D.find((s) => s.id === shapeId) ?? SHAPES_3D[0];
  const carat = CARATS_3D[caratIdx];
  const isDark = resolvedTheme === "dark";

  const totalPrice = useMemo(
    () => 650 + metal.delta + shape.delta + carat.price,
    [metal.delta, shape.delta, carat.price]
  );

  const handleAdd = async () => {
    const baseDiamond = DIAMONDS.find((d) => d.shape === shape.id) ?? DIAMONDS[0];
    add({
      id: `cfg-${metal.id}-${shape.id}-${carat.value}`,
      sku: `AUREA-SOL-${shape.id.toUpperCase()}-${carat.value}`,
      type: "custom-ring",
      title: `${carat.label} ${shape.label} Bespoke Solitaire`,
      subtitle: `${metal.label} · ${baseDiamond.cert} Certified`,
      image: baseDiamond.image,
      unitPrice: totalPrice,
      quantity: 1,
      diamond: {
        ...baseDiamond,
        shape: shape.id,
        carat: carat.value,
        price: carat.price + shape.delta,
      },
      ring: {
        metal: metal.label,
        price: 650 + metal.delta,
        ringSize: "6",
      },
    });
    setAdded(true);
    openDrawer();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <section
      id="ring-configurator"
      ref={ref}
      aria-labelledby="configurator-heading"
      className="py-section-y bg-theme-bg text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center rounded-card border border-theme-border bg-theme-surface p-6 sm:p-10">
          <div
            data-cursor="drag"
            className="relative aspect-square max-h-[420px] w-full rounded-card border border-theme-border bg-theme-elevated overflow-hidden"
          >
            {isMobile || isLowPower || !hasEntered ? (
              <Image
                src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85"
                alt={`${carat.label} ${shape.label} ring in ${metal.label}`}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            ) : (
              <Canvas
                frameloop={isActive ? "always" : "never"}
                dpr={[1, 1.5]}
                camera={{ position: [0, 1.4, 3.6], fov: 38 }}
              >
                <ambientLight intensity={0.9} />
                <directionalLight position={[4, 6, 4]} intensity={2.2} color="#ffffff" />
                <directionalLight position={[-4, 2, -3]} intensity={1.1} color="#d4b87c" />
                <LiveRingMesh
                  metalColor={metal.color}
                  shape={shape.id}
                  caratScale={0.78 + carat.value * 0.22}
                  isDark={isDark}
                />
                <OrbitControls enableZoom={false} enablePan={false} />
              </Canvas>
            )}
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-theme-overlay border border-theme-border px-3 py-1 font-sans text-fluid-label uppercase tracking-[0.1em] text-theme-text">
              {isMobile || isLowPower ? "Studio Ring Preview" : "Live 3D Preview · Drag to rotate"}
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <Reveal variant="scramble">
                <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
                  Interactive Studio
                </span>
              </Reveal>
              <h2 id="configurator-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
                Configure your <em className="italic text-theme-accent">ring</em> live
              </h2>
              <p className="text-sm text-theme-soft mt-2">
                Preview metal alloy, stone geometry, and carat weight in real time.
              </p>
            </div>

            <div>
              <p className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-muted mb-2.5">
                Metal: <span className="text-theme-text">{metal.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {METALS_3D.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetalId(m.id)}
                    className={cn(
                      "min-h-[44px] inline-flex items-center gap-2 rounded-chip border px-3.5 py-2 text-xs font-medium transition-colors",
                      metalId === m.id
                        ? "border-theme-accent bg-theme-elevated text-theme-text"
                        : "border-theme-border bg-theme-bg text-theme-soft hover:border-theme-accent"
                    )}
                  >
                    <span className="h-3 w-3 rounded-full border border-theme-border" style={{ backgroundColor: m.color }} />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-muted mb-2.5">
                Shape: <span className="text-theme-text">{shape.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {SHAPES_3D.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShapeId(s.id)}
                    className={cn(
                      "min-h-[44px] rounded-chip border px-4 py-2 text-xs font-medium transition-colors",
                      shapeId === s.id
                        ? "border-theme-accent bg-theme-accent text-theme-accent-fg font-semibold"
                        : "border-theme-border bg-theme-bg text-theme-soft hover:border-theme-accent"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-muted mb-2.5">
                Carat Weight: <span className="text-theme-text tabular-nums">{carat.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {CARATS_3D.map((c, idx) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setCaratIdx(idx)}
                    className={cn(
                      "min-h-[44px] rounded-chip border px-4 py-2 font-sans text-xs tabular-nums transition-colors",
                      caratIdx === idx
                        ? "border-theme-accent bg-theme-elevated text-theme-accent font-semibold"
                        : "border-theme-border bg-theme-bg text-theme-soft hover:border-theme-accent"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-muted block">
                  Estimated Total
                </span>
                <span className="font-serif text-3xl font-medium text-theme-text tabular-nums">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <Magnetic>
                  <Button
                    type="button"
                    onClick={handleAdd}
                    className="min-h-[48px] bg-theme-accent text-theme-accent-fg hover:opacity-90 font-semibold gap-2"
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" /> Added to Bag
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" /> Add to Bag
                      </>
                    )}
                  </Button>
                </Magnetic>
                <Link href="/design-lab">
                  <Button
                    variant="outline"
                    className="min-h-[48px] border-theme-border bg-transparent text-theme-text hover:border-theme-accent"
                  >
                    Full Design Lab
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
