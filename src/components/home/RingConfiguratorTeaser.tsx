"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Check, Sparkles } from "lucide-react";
import type { Group } from "three";
import { EditorialSectionHeader, FacetCornerOrnaments } from "@/components/ui/SignatureElements";
import { Magnetic } from "@/components/motion/Magnetic";
import { useCart } from "@/lib/contexts/CartContext";
import { useViewportVisibility } from "@/lib/hooks/useViewportVisibility";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import { useTheme } from "@/lib/contexts/ThemeContext";
import {
  acquireWebGLSlot,
  releaseWebGLSlot,
  subscribeWebGLSlot,
} from "@/lib/viewer-3d/context-registry";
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

type CameraViewPreset = "studio" | "profile" | "top";

const PRONG_ANGLES = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];

function LiveRingMesh({
  metalColor,
  shape,
  caratScale,
  isDark,
  viewPreset,
}: {
  metalColor: string;
  shape: string;
  caratScale: number;
  isDark: boolean;
  viewPreset: CameraViewPreset;
}) {
  const ref = useRef<Group>(null);
  const rigRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.28;
    }
    if (rigRef.current) {
      const targetX = viewPreset === "top" ? 1.15 : viewPreset === "profile" ? 0.12 : 0.45;
      const targetZ = viewPreset === "profile" ? 0.35 : 0;
      rigRef.current.rotation.x += (targetX - rigRef.current.rotation.x) * Math.min(1, delta * 4.5);
      rigRef.current.rotation.z += (targetZ - rigRef.current.rotation.z) * Math.min(1, delta * 4.5);
      rigRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.03;
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#05130f" : "#efeae0"]} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.6} position={[0, 5, 0]} scale={[8, 8, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer intensity={1.8} position={[4, 2, 4]} scale={[5, 4, 1]} color="#fff7e6" />
        <Lightformer intensity={1.4} position={[-4, 1, -3]} scale={[5, 4, 1]} color="#c9aa6b" />
      </Environment>
      <group ref={rigRef} rotation={[0.45, 0, 0]} scale={1.16}>
        <group ref={ref}>
          {/* Sculpted ring band */}
          <mesh>
            <torusGeometry args={[1.05, 0.105, 28, 72]} />
            <meshStandardMaterial color={metalColor} metalness={0.96} roughness={0.13} />
          </mesh>

          {/* Subtle champagne inner comfort-fit gallery collar */}
          <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24 * caratScale, 0.025, 12, 32]} />
            <meshStandardMaterial color={metalColor} metalness={0.96} roughness={0.14} />
          </mesh>

          {/* Four tapered prongs */}
          {PRONG_ANGLES.map((angle, idx) => (
            <mesh
              key={idx}
              position={[
                Math.cos(angle) * 0.25 * caratScale,
                1.2 + 0.04 * caratScale,
                Math.sin(angle) * 0.25 * caratScale,
              ]}
              rotation={[Math.sin(angle) * 0.14, 0, -Math.cos(angle) * 0.14]}
            >
              <cylinderGeometry args={[0.018, 0.028, 0.36 * caratScale, 10]} />
              <meshStandardMaterial color={metalColor} metalness={0.96} roughness={0.13} />
            </mesh>
          ))}

          {/* Center diamond geometry */}
          <group position={[0, 1.27, 0]} scale={caratScale}>
            {shape === "Princess" || shape === "Emerald" ? (
              <mesh>
                <boxGeometry args={[0.48, 0.34, shape === "Emerald" ? 0.66 : 0.48]} />
                <meshPhysicalMaterial
                  color="#f8fafc"
                  roughness={0.03}
                  metalness={0.22}
                  ior={2.417}
                  iridescence={1}
                  clearcoat={1}
                  flatShading
                />
              </mesh>
            ) : (
              <mesh scale={shape === "Oval" ? [0.85, 1, 1.26] : [1, 1, 1]}>
                <cylinderGeometry args={[0.22, 0.38, 0.34, 16]} />
                <meshPhysicalMaterial
                  color="#f8fafc"
                  roughness={0.03}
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
      </group>
    </>
  );
}

export function RingConfiguratorTeaser({ sectionNumber = "06" }: { sectionNumber?: string }) {
  const { add, openDrawer } = useCart();
  const { ref, hasEntered, isActive } = useViewportVisibility<HTMLDivElement>("250px");
  const { isMobile, isLowPower } = useDeviceCapability();
  const { resolvedTheme } = useTheme();

  const [metalId, setMetalId] = useState<(typeof METALS_3D)[number]["id"]>("18k-yg");
  const [shapeId, setShapeId] = useState<(typeof SHAPES_3D)[number]["id"]>("Round");
  const [caratIdx, setCaratIdx] = useState(1);
  const [viewPreset, setViewPreset] = useState<CameraViewPreset>("studio");
  const [added, setAdded] = useState(false);

  const metal = METALS_3D.find((m) => m.id === metalId) ?? METALS_3D[0];
  const shape = SHAPES_3D.find((s) => s.id === shapeId) ?? SHAPES_3D[0];
  const carat = CARATS_3D[caratIdx];
  const isDark = resolvedTheme === "dark";
  const [ownsSlot, setOwnsSlot] = useState(false);

  useEffect(() => {
    const slotId = "home-teaser-ring";
    const unsubscribe = subscribeWebGLSlot((owner) => {
      setOwnsSlot(owner === slotId);
    });
    if (isActive && !isMobile && !isLowPower) {
      setOwnsSlot(acquireWebGLSlot(slotId, 2));
    } else {
      releaseWebGLSlot(slotId);
      setOwnsSlot(false);
    }
    return () => {
      unsubscribe();
      releaseWebGLSlot(slotId);
    };
  }, [isActive, isMobile, isLowPower]);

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
      className="py-section-y bg-theme-bg facet-pattern-light text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <EditorialSectionHeader
          number={sectionNumber}
          eyebrow="3D Atelier Studio"
          headingId="configurator-heading"
          title={
            <>
              Design your own <em className="italic text-theme-accent">bespoke</em> solitaire
            </>
          }
          subtitle="Preview precious alloys, diamond geometry, and carat scale from every angle before commissioning."
        />

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center rounded-card border border-theme-border bg-theme-surface p-6 sm:p-10 shadow-emerald">
          <div
            data-cursor="drag"
            className="relative aspect-[4/4.2] max-h-[450px] w-full arch-frame border border-theme-accent/45 bg-theme-elevated overflow-hidden shadow-emerald"
          >
            <FacetCornerOrnaments subtle />
            {isMobile || isLowPower || !hasEntered || !ownsSlot ? (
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
                frameloop={isActive && ownsSlot ? "always" : "never"}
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
                  viewPreset={viewPreset}
                />
                <OrbitControls enableZoom={false} enablePan={false} />
              </Canvas>
            )}
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-theme-overlay border border-theme-border px-3 py-1 font-sans text-fluid-label uppercase tracking-[0.1em] text-theme-text">
              {isMobile || isLowPower ? "Studio Ring Preview" : "Live 3D Preview · Drag to rotate"}
            </span>
            {!isMobile && !isLowPower && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5" role="group" aria-label="3D ring camera angles">
                {(
                  [
                    { id: "studio", label: "3/4 Studio" },
                    { id: "profile", label: "Profile" },
                    { id: "top", label: "Top Cut" },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setViewPreset(preset.id)}
                    className={cn(
                      "rounded-chip border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors backdrop-blur-sm",
                      viewPreset === preset.id
                        ? "border-theme-accent bg-theme-emerald text-theme-champagne-soft"
                        : "border-theme-border bg-theme-overlay text-theme-text hover:border-theme-accent"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="pb-4 border-b border-theme-border flex items-center justify-between gap-2 text-xs text-theme-soft">
              <span>Built to exact stone dimensions</span>
              <span className="font-semibold text-theme-accent-text uppercase tracking-[0.12em]">Ships in 10–14 Days</span>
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
                        ? "border-theme-accent bg-theme-elevated text-theme-accent-text font-semibold"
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
                    className="btn-luxury-sheen min-h-[48px] bg-theme-accent text-theme-accent-fg hover:opacity-95 font-semibold gap-2 shadow-md"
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
