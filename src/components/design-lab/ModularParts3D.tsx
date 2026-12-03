"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BAND_STYLES,
  DIAMOND_COLORS,
  DiamondColor,
  GemShape,
  HEAD_STYLES,
  resolveMetalHex,
} from "@/lib/design-lab/catalog";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { GemDimensionsMm, usRingSizeToDiameterMm } from "@/lib/design-lab/sizing";

// Scene unit: 1 unit = 10 mm
const MM_TO_UNIT = 0.1;

function buildComfortFitGeometry(majorRadius: number, widthMm: number): THREE.BufferGeometry {
  const radial = Math.max(0.045, widthMm * MM_TO_UNIT * 0.34);
  const halfWidth = widthMm * MM_TO_UNIT / 2;
  const profile: Array<[number, number]> = [[-radial, -halfWidth], [-radial, halfWidth]];
  for (let i = 0; i <= 14; i += 1) {
    const angle = Math.PI / 2 - (i / 14) * Math.PI;
    profile.push([radial + radial * Math.cos(angle), halfWidth * Math.sin(angle)]);
  }
  const around = 128;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= around; i += 1) {
    const angle = (i / around) * Math.PI * 2;
    const shoulderTaper = 1 - 0.24 * Math.exp(-Math.pow((angle - Math.PI / 2) / 0.38, 2));
    for (const [offset, z] of profile) {
      const radius = majorRadius + offset * shoulderTaper;
      positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, z * shoulderTaper);
    }
  }
  for (let i = 0; i < around; i += 1) {
    for (let j = 0; j < profile.length; j += 1) {
      const next = (j + 1) % profile.length;
      const a = i * profile.length + j;
      const b = i * profile.length + next;
      const c = (i + 1) * profile.length + j;
      const d = (i + 1) * profile.length + next;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function getMetalMaterialProps(color: string, viewerV2: boolean) {
  const hsl = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 });
  const metalColor = viewerV2 && hsl.s < 0.08 && hsl.l > 0.72 ? "#bcc2c9" : color;
  return {
    color: metalColor,
    metalness: viewerV2 ? 1 : 0.9,
    roughness: viewerV2 ? 0.12 : 0.19,
    envMapIntensity: viewerV2 ? 2.1 : 1.65,
  };
}

function SelectedMetalMaterial({ color, viewerV2 }: { color: string; viewerV2: boolean }) {
  if (viewerV2) {
    return <meshPhysicalMaterial {...getMetalMaterialProps(color, true)} clearcoat={0.35} clearcoatRoughness={0.18} />;
  }
  return <meshStandardMaterial color={color} metalness={0.9} roughness={0.19} envMapIntensity={1.65} />;
}

function useSwapOvershoot(triggerKey: string, reducedMotion: boolean, duration = 0.45) {
  const ref = useRef<THREE.Group>(null);
  const animRef = useRef({ elapsed: 1 });

  useEffect(() => {
    animRef.current.elapsed = reducedMotion ? 1 : 0;
  }, [triggerKey, reducedMotion]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (animRef.current.elapsed >= 1) {
      ref.current.scale.setScalar(1);
      return;
    }
    animRef.current.elapsed = Math.min(1, animRef.current.elapsed + delta / duration);
    const t = animRef.current.elapsed;
    // Slight overshoot cubic-bezier feel (1 + 0.08 * sin(t * pi))
    const s = t < 1 ? 0.88 + 0.12 * t + Math.sin(t * Math.PI) * 0.06 : 1;
    ref.current.scale.setScalar(s);
  });

  return ref;
}

function getDiamondMaterialProps(colorId: DiamondColor, lowPower: boolean, viewerV2 = false) {
  const entry = DIAMOND_COLORS.find((c) => c.id === colorId) ?? DIAMOND_COLORS[0];
  const isWhite = colorId === "White";
  const isBlack = colorId === "Black";

  if (isBlack) {
    return {
      color: "#1a1d24",
      roughness: 0.08,
      metalness: 0.65,
      transmission: 0.05,
      ior: 2.417,
      clearcoat: 1,
      iridescence: 0.4,
    };
  }

  return {
    color: entry.hex,
    attenuationColor: new THREE.Color(entry.attenuation),
    attenuationDistance: isWhite ? 10 : 0.45,
    roughness: 0.03,
    metalness: viewerV2 ? 0 : 0.18,
    ior: 2.417,
    reflectivity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    ...(viewerV2 ? {
      transmission: lowPower ? 0.18 : 0.58,
      thickness: lowPower ? 0.6 : 1.4,
      dispersion: lowPower ? 0 : 2.8,
      envMapIntensity: lowPower ? 2.4 : 3.1,
    } : {}),
    iridescence: lowPower ? 0.4 : 1.0,
    iridescenceIOR: 2.4,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 620,
    flatShading: true,
  };
}

export interface GemRefractionConfig {
  enabled: boolean;
  bounces: number;
  resolution: number;
}

/**
 * Builds a single watertight faceted diamond BufferGeometry with 0 material groups
 * so three-mesh-bvh (MeshRefractionMaterial) always builds a single-root BVH.
 */
function buildClosedFacetedDiamondGeometry(segments: number, shape?: GemShape): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  // 0: top table center
  positions.push(0, 0.44, 0);

  // 1..segments: outer table perimeter
  const angleOffset = segments === 4 ? Math.PI / 4 : 0;
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2 + angleOffset;
    positions.push(Math.cos(a) * 0.56, 0.44, Math.sin(a) * 0.56);
  }

  // segments+1 .. 2*segments: upper star/crown shoulder ring (twisted half-segment for brilliant facet breaks)
  const halfStep = Math.PI / segments;
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2 + angleOffset + halfStep;
    positions.push(Math.cos(a) * 0.82, 0.25, Math.sin(a) * 0.82);
  }

  // 2*segments+1 .. 3*segments: girdle perimeter
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2 + angleOffset;
    positions.push(Math.cos(a) * 0.96, 0.06, Math.sin(a) * 0.96);
  }

  // 3*segments+1 .. 4*segments: pavilion mid break ring
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2 + angleOffset + halfStep;
    positions.push(Math.cos(a) * 0.55, -0.36, Math.sin(a) * 0.55);
  }

  // 4*segments + 1: bottom culet tip
  const culetIdx = 4 * segments + 1;
  positions.push(0, -0.84, 0);

  const outline = (angle: number, radius: number) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    if (shape === "Princess" || shape === "Asscher" || shape === "Emerald" || shape === "Radiant") {
      const exponent = shape === "Emerald" ? 4 : shape === "Asscher" ? 3.5 : 3;
      return [Math.sign(c) * Math.pow(Math.abs(c), 2 / exponent) * radius, Math.sign(s) * Math.pow(Math.abs(s), 2 / exponent) * radius] as const;
    }
    if (shape === "Pear") {
      const taper = 0.78 + 0.22 * Math.max(0, -s);
      return [c * radius * taper, s * radius] as const;
    }
    if (shape === "Marquise") {
      const width = 0.54 + 0.46 * Math.abs(c);
      return [c * radius * width, s * radius] as const;
    }
    if (shape === "Heart") {
      const heartWidth = 0.78 + 0.22 * (1 + s) / 2;
      return [c * radius * heartWidth, s * radius] as const;
    }
    return [c * radius, s * radius] as const;
  };
  const setOutlineLoop = (start: number, ringRadius: number, y: number, phase: number) => {
    for (let i = 0; i < segments; i += 1) {
      const angle = (i / segments) * Math.PI * 2 + phase;
      const [x, z] = outline(angle, ringRadius);
      positions.push(x, y, z);
    }
    return start + segments;
  };
  // Replace the default round silhouette with a cut-specific girdle/crown/pavilion outline.
  if (shape && shape !== "Heart") {
    positions.length = 3;
    setOutlineLoop(1, 0.56, 0.44, angleOffset);
    setOutlineLoop(1 + segments, 0.82, 0.25, angleOffset + halfStep);
    setOutlineLoop(1 + segments * 2, 0.96, 0.06, angleOffset);
    setOutlineLoop(1 + segments * 3, 0.55, -0.36, angleOffset + halfStep);
    positions.push(0, -0.84, 0);
  }

  for (let i = 0; i < segments; i += 1) {
    const next = (i + 1) % segments;
    const t0 = 1 + i;
    const t1 = 1 + next;
    const s0 = 1 + segments + i;
    const s1 = 1 + segments + next;
    const g0 = 1 + segments * 2 + i;
    const g1 = 1 + segments * 2 + next;
    const p0 = 1 + segments * 3 + i;
    const p1 = 1 + segments * 3 + next;

    // Top table fan
    indices.push(0, t1, t0);
    // Crown star/bezel facets
    indices.push(t0, t1, s0);
    indices.push(t0, s0, g0);
    indices.push(t1, g1, s0);
    indices.push(g0, s0, g1);
    // Upper pavilion
    indices.push(g0, g1, p0);
    indices.push(g1, p1, p0);
    // Lower pavilion to culet
    indices.push(p0, p1, culetIdx);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.clearGroups();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Modular Gem Stone Part (gem_anchor) scaled strictly to millimeter L x W x D.
 */
function GemPart({
  shape,
  dims,
  color,
  lowPower,
  reducedMotion,
  refraction,
  viewerV2,
}: {
  shape: GemShape;
  dims: GemDimensionsMm;
  color: DiamondColor;
  lowPower: boolean;
  reducedMotion: boolean;
  refraction?: GemRefractionConfig;
  viewerV2: boolean;
}) {
  const matProps = useMemo(() => getDiamondMaterialProps(color, lowPower, viewerV2), [color, lowPower, viewerV2]);
  const swapRef = useSwapOvershoot(`${shape}-${dims.lengthMm}-${dims.widthMm}-${color}`, reducedMotion, viewerV2 ? 0.18 : 0.45);

  const sx = dims.widthMm * MM_TO_UNIT;
  const sz = dims.lengthMm * MM_TO_UNIT;
  const sy = dims.depthMm * MM_TO_UNIT;

  const isSquareCut = shape === "Princess" || shape === "Emerald" || shape === "Asscher" || shape === "Radiant";
  const useHighOpticalTransmission = Boolean(refraction?.enabled && color !== "Black" && !lowPower);

  const singleRootDiamondGeo = useMemo(() => {
    if (shape === "Heart") {
      const s = new THREE.Shape();
      s.moveTo(0, -0.42);
      s.bezierCurveTo(0.45, -0.1, 0.52, 0.35, 0.25, 0.45);
      s.bezierCurveTo(0.08, 0.5, 0, 0.35, 0, 0.24);
      s.bezierCurveTo(0, 0.35, -0.08, 0.5, -0.25, 0.45);
      s.bezierCurveTo(-0.52, 0.35, -0.45, -0.1, 0, -0.42);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.38, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 });
      geo.rotateX(Math.PI / 2);
      geo.center();
      geo.clearGroups();
      return geo;
    }
    return buildClosedFacetedDiamondGeometry(isSquareCut ? 4 : 16, viewerV2 ? shape : undefined);
  }, [shape, isSquareCut, viewerV2]);

  useEffect(() => {
    return () => {
      singleRootDiamondGeo.dispose();
    };
  }, [singleRootDiamondGeo]);

  const meshScale: [number, number, number] =
    shape === "Heart"
      ? [sx, sy, sz]
      : isSquareCut
        ? [sx * 0.56, sy * 0.72, sz * 0.56]
        : [sx * 0.54, sy * 0.72, shape === "Pear" ? sz * 0.58 : sz * 0.54];

  const opticalProps = useMemo(() => {
    if (!useHighOpticalTransmission) {
      return {
        ...matProps,
        envMapIntensity: 2.2,
        clearcoat: 1,
        metalness: viewerV2 ? 0 : 0.14,
        roughness: 0.02,
        ...(viewerV2 ? { transmission: lowPower ? 0.18 : 0.58, thickness: lowPower ? 0.6 : 1.4, dispersion: lowPower ? 0 : 2.8 } : {}),
      };
    }
    const bounceFactor = refraction?.bounces ?? 3;
    return {
      ...matProps,
      transmission: 0.9,
      thickness: 1.6,
      dispersion: bounceFactor >= 3 ? 5.6 : 3.6,
      envMapIntensity: bounceFactor >= 3 ? 2.8 : 2.1,
      specularIntensity: 1.6,
      clearcoat: 1,
      metalness: 0.02,
      roughness: 0.015,
    };
  }, [lowPower, matProps, refraction?.bounces, useHighOpticalTransmission, viewerV2]);

  return (
    <group ref={swapRef} name="gem_anchor">
      <mesh geometry={singleRootDiamondGeo} scale={meshScale} castShadow>
        <meshPhysicalMaterial {...opticalProps} />
      </mesh>
    </group>
  );
}

/**
 * Modular Head Part (head_seat) scaled to stone footprint + InstancedMesh side/halo stones.
 */
function HeadPart({
  config,
  dims,
  lowPower,
  reducedMotion,
  refraction,
  viewerV2,
}: {
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  lowPower: boolean;
  reducedMotion: boolean;
  refraction?: GemRefractionConfig;
  viewerV2: boolean;
}) {
  const metalHex = resolveMetalHex(config.head.metal, config.head.metalColor);
  const headMeta = HEAD_STYLES.find((h) => h.id === config.head.style) ?? HEAD_STYLES[0];
  const swapRef = useSwapOvershoot(`${config.head.style}-${config.head.metal}-${config.head.metalColor}`, reducedMotion, viewerV2 ? 0.18 : 0.45);

  const rx = (dims.widthMm * MM_TO_UNIT) / 2;
  const rz = (dims.lengthMm * MM_TO_UNIT) / 2;
  const height = Math.max(0.28, dims.depthMm * MM_TO_UNIT * 0.85);

  const prongCount = config.head.style === "6 Prongs" || config.head.style === "6 Claw Prongs" ? 6 : 4;
  const isClaw = config.head.style.includes("Claw");
  const isBezel = config.head.style === "Bezel";
  const isHalo = config.head.style === "Halo";
  const isHiddenHalo = config.head.style === "Hidden Halo";
  const isDiamondProngs = config.head.style === "Prongs with Diamonds";

  const sideMatProps = useMemo(
    () => getDiamondMaterialProps(config.head.sideColor, lowPower, viewerV2),
    [config.head.sideColor, lowPower, viewerV2]
  );

  // InstancedMesh coordinates for Halo / Hidden Halo / Diamond Prongs
  const haloMeshRef = useRef<THREE.InstancedMesh>(null);
  const haloCount = isHalo ? 18 : isHiddenHalo ? 14 : isDiamondProngs ? prongCount * 3 : 0;

  useEffect(() => {
    const mesh = haloMeshRef.current;
    if (!mesh || haloCount === 0) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < haloCount; i += 1) {
      if (isDiamondProngs) {
        const pIdx = Math.floor(i / 3);
        const step = i % 3;
        const angle = (pIdx / prongCount) * Math.PI * 2 + Math.PI / 4;
        dummy.position.set(
          Math.cos(angle) * (rx * 1.06),
          0.08 + step * (height * 0.28),
          Math.sin(angle) * (rz * 1.06)
        );
        dummy.scale.setScalar(0.032);
      } else {
        const angle = (i / haloCount) * Math.PI * 2;
        const mult = isHalo ? 1.16 : 0.96;
        const y = isHalo ? height * 0.62 : height * 0.42;
        dummy.position.set(Math.cos(angle) * (rx * mult), y, Math.sin(angle) * (rz * mult));
        dummy.scale.setScalar(isHalo ? 0.044 : 0.03);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [haloCount, height, isDiamondProngs, isHalo, prongCount, rx, rz]);

  const metalMatProps = getMetalMaterialProps(metalHex, viewerV2);

  return (
    <group ref={swapRef} name="head_seat">
      {viewerV2 && <>
        <mesh position={[0, -height * 0.18, 0]} scale={[rx * 1.12, rz * 1.12, 1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.98, 0.025, 12, 40]} />
          <meshStandardMaterial {...metalMatProps} />
        </mesh>
        <mesh position={[0, height * 0.28, 0]} scale={[rx * 1.03, rz * 1.03, 1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.98, 0.018, 10, 40]} />
          <meshStandardMaterial {...metalMatProps} />
        </mesh>
      </>}
      {/* Gallery Seat Collar */}
      <mesh position={[0, 0.05, 0]} scale={[rx * 1.42, rz * 1.42, 1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.52, 0.046, 16, 36]} />
        <meshStandardMaterial {...metalMatProps} />
      </mesh>

      {isBezel ? (
        <mesh position={[0, height * 0.56, 0]} scale={[rx * 1.04, 1, rz * 1.04]} castShadow>
          <cylinderGeometry args={[1.0, 0.86, height * 0.68, 36, 1, true]} />
          <meshStandardMaterial {...metalMatProps} side={THREE.DoubleSide} />
        </mesh>
      ) : (
        Array.from({ length: prongCount }).map((_, idx) => {
          const angle = (idx / prongCount) * Math.PI * 2 + (prongCount === 4 ? Math.PI / 4 : 0);
          const px = Math.cos(angle) * (rx * 0.98);
          const pz = Math.sin(angle) * (rz * 0.98);
          return (
            <group key={idx} position={[px, height * 0.46, pz]} rotation={[0, -angle, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[isClaw ? 0.018 : 0.028, 0.032, height * 0.88, 12]} />
                <meshStandardMaterial {...metalMatProps} />
              </mesh>
              <mesh position={[0, height * 0.44, 0]} castShadow>
                <sphereGeometry args={[isClaw ? 0.021 : 0.031, 10, 10]} />
                <meshStandardMaterial {...metalMatProps} />
              </mesh>
              {config.head.style === "Tulip" && (
                <mesh position={[0, -height * 0.22, -0.025]} rotation={[0.35, 0, 0]}>
                  <torusGeometry args={[0.09, 0.018, 10, 20, Math.PI]} />
                  <meshStandardMaterial {...metalMatProps} />
                </mesh>
              )}
              {isHalo && (
                <mesh position={[rx * 0.1, height * 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.02, rx * 0.24, 8]} />
                  <meshStandardMaterial {...metalMatProps} />
                </mesh>
              )}
            </group>
          );
        })
      )}

      {isHalo && (
        <mesh position={[0, height * 0.6, 0]} scale={[rx * 1.16, rz * 1.16, 1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.042, 16, 48]} />
          <meshStandardMaterial {...metalMatProps} />
        </mesh>
      )}

      {isHiddenHalo && (
        <mesh position={[0, height * 0.41, 0]} scale={[rx * 0.96, rz * 0.96, 1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.026, 12, 40]} />
          <meshStandardMaterial {...metalMatProps} />
        </mesh>
      )}

      {headMeta.hasSideStones && haloCount > 0 && (
        <instancedMesh ref={haloMeshRef} args={[undefined, undefined, haloCount]}>
          {viewerV2 ? <icosahedronGeometry args={[1, 1]} /> : <octahedronGeometry args={[1, 0]} />}
          <meshPhysicalMaterial {...sideMatProps} />
        </instancedMesh>
      )}

      {/* Center Gem Seated at gem_anchor */}
      <group position={[0, height * 0.68, 0]}>
        <GemPart
          shape={config.diamond.shape}
          dims={dims}
          color={config.diamond.color}
          lowPower={lowPower}
          reducedMotion={reducedMotion}
          refraction={refraction}
          viewerV2={viewerV2}
        />
      </group>
    </group>
  );
}

/**
 * Modular Band Part with ring-size inner diameter scaling + InstancedMesh curve pavé stones.
 */
function BandPart({
  config,
  lowPower,
  reducedMotion,
  viewerV2,
}: {
  config: RingDesignConfig;
  lowPower: boolean;
  reducedMotion: boolean;
  viewerV2: boolean;
}) {
  const metalHex = resolveMetalHex(config.band.metal, config.band.metalColor);
  const bandMeta = BAND_STYLES.find((b) => b.id === config.band.style) ?? BAND_STYLES[0];
  const swapRef = useSwapOvershoot(
    `${config.band.style}-${config.band.widthMm}-${config.band.metal}-${config.band.metalColor}`,
    reducedMotion,
    viewerV2 ? 0.18 : 0.45
  );

  // Inner diameter from US size (fixed head stays anchored on band_top)
  const innerDiameterMm = usRingSizeToDiameterMm(config.ringSize);
  const innerRadius = (innerDiameterMm * MM_TO_UNIT) / 2;
  const tubeRadius = Math.max(0.06, (config.band.widthMm * MM_TO_UNIT) / 2.2);
  const majorRadius = innerRadius + tubeRadius;
  const comfortFitGeometry = useMemo(
    () => viewerV2 ? buildComfortFitGeometry(majorRadius, config.band.widthMm) : null,
    [viewerV2, majorRadius, config.band.widthMm]
  );
  useEffect(() => () => comfortFitGeometry?.dispose(), [comfortFitGeometry]);

  const isSplit = config.band.style === "Split";
  const isTwisted = config.band.style.includes("Twisted") || config.band.style.includes("Crossover");
  const isEuro = config.band.style === "Euro Shank";

  // Curve-based InstancedMesh pavé stone count scales dynamically with band ring size
  const sizeScaleCount = Math.round(bandMeta.paveCount * (innerDiameterMm / 16.5));
  const paveMeshRef = useRef<THREE.InstancedMesh>(null);
  const paveMatProps = useMemo(
    () => getDiamondMaterialProps(config.band.color, lowPower, viewerV2),
    [config.band.color, lowPower, viewerV2]
  );

  useEffect(() => {
    const mesh = paveMeshRef.current;
    if (!mesh || sizeScaleCount <= 0) return;
    const dummy = new THREE.Object3D();
    const isEternity = config.band.style.includes("Eternity") || config.band.style.includes("Full");
    const arcSpan = isEternity ? Math.PI * 1.72 : Math.PI * 0.95;

    for (let i = 0; i < sizeScaleCount; i += 1) {
      const frac = (i + 0.5) / sizeScaleCount - 0.5;
      const angle = Math.PI / 2 + frac * arcSpan;
      // Leave clearance at band_top (angle = PI/2) for the head_seat
      const safeAngle =
        Math.abs(angle - Math.PI / 2) < 0.22
          ? angle + (angle >= Math.PI / 2 ? 0.24 : -0.24)
          : angle;

      const r = majorRadius + tubeRadius * 0.96;
      const zOffset = isTwisted ? Math.sin(safeAngle * 6) * tubeRadius * 0.45 : 0;
      dummy.position.set(Math.cos(safeAngle) * r, Math.sin(safeAngle) * r, zOffset);
      dummy.rotation.set(0, 0, safeAngle - Math.PI / 2);
      dummy.scale.setScalar(Math.min(0.055, tubeRadius * 0.48));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [bandMeta.id, config.band.style, isTwisted, majorRadius, sizeScaleCount, tubeRadius]);

  return (
    <group ref={swapRef} name="band_root">
      {/* Primary Band Shank */}
      {isSplit ? (
        <>
          <mesh position={[0, 0, tubeRadius * 0.55]} castShadow receiveShadow>
            <torusGeometry args={[majorRadius, tubeRadius * 0.65, 24, 72]} />
          <SelectedMetalMaterial color={metalHex} viewerV2={viewerV2} />
          </mesh>
          <mesh position={[0, 0, -tubeRadius * 0.55]} castShadow receiveShadow>
            <torusGeometry args={[majorRadius, tubeRadius * 0.65, 24, 72]} />
          <SelectedMetalMaterial color={metalHex} viewerV2={viewerV2} />
          </mesh>
        </>
      ) : (
        <mesh scale={isEuro ? [1.04, 0.97, 1] : [1, 1, 1]} castShadow receiveShadow>
          {comfortFitGeometry ? <primitive object={comfortFitGeometry} attach="geometry" /> : <torusGeometry args={[majorRadius, tubeRadius, 28, 84]} />}
          <SelectedMetalMaterial color={metalHex} viewerV2={viewerV2} />
        </mesh>
      )}

      {isTwisted && (
        <mesh rotation={[0.08, 0, 0]} castShadow>
          <torusGeometry args={[majorRadius, tubeRadius * 0.68, 20, 72]} />
          <SelectedMetalMaterial color={metalHex} viewerV2={viewerV2} />
        </mesh>
      )}

      {/* InstancedMesh Pavé Diamonds along band curve */}
      {sizeScaleCount > 0 && (
        <instancedMesh ref={paveMeshRef} args={[undefined, undefined, sizeScaleCount]}>
          {viewerV2 ? <icosahedronGeometry args={[1, 1]} /> : <octahedronGeometry args={[1, 0]} />}
          <meshPhysicalMaterial {...paveMatProps} />
        </instancedMesh>
      )}
    </group>
  );
}

/**
 * Full Modular Ring Assembly:
 * Snaps Head onto band_top and Gem onto head_seat while keeping Head + Stone fixed as Ring Size changes.
 */
export function AssembledRing3D({
  config,
  dims,
  lowPower,
  reducedMotion,
  refraction,
  viewerV2 = false,
}: {
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  lowPower: boolean;
  reducedMotion: boolean;
  refraction?: GemRefractionConfig;
  viewerV2?: boolean;
}) {
  const innerDiameterMm = usRingSizeToDiameterMm(config.ringSize);
  const innerRadius = (innerDiameterMm * MM_TO_UNIT) / 2;
  const tubeRadius = Math.max(0.06, (config.band.widthMm * MM_TO_UNIT) / 2.2);
  const bandTopY = innerRadius + tubeRadius * 1.95;

  return (
    <group rotation={[0.16, -0.35, 0]} position={[0, -0.18, 0]}>
      <BandPart config={config} lowPower={lowPower} reducedMotion={reducedMotion} viewerV2={viewerV2} />
      <group name="band_top" position={[0, bandTopY, 0]}>
        <HeadPart
          config={config}
          dims={dims}
          lowPower={lowPower}
          reducedMotion={reducedMotion}
          refraction={refraction}
          viewerV2={viewerV2}
        />
      </group>
    </group>
  );
}
