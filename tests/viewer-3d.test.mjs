import test, { before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import * as THREE from "three";

const require = createRequire(import.meta.url);
const OUT_DIR = "/tmp/viewer3d-test";

let qt;
let reg;
let cacheMod;
let caratTable;
let featureFlags;
let placement;

before(() => {
  const root = process.cwd();
  const tscBin = path.join(root, "node_modules", ".bin", "tsc");
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tsconfigPath = path.join(OUT_DIR, "tsconfig.json");
  fs.writeFileSync(
    tsconfigPath,
    JSON.stringify({
      compilerOptions: {
        target: "ES2020",
        module: "commonjs",
        moduleResolution: "node",
        esModuleInterop: true,
        skipLibCheck: true,
        strict: true,
        baseUrl: root,
        paths: { "@/*": ["src/*"] },
        rootDir: path.join(root, "src"),
        outDir: path.join(OUT_DIR, "out"),
      },
      files: [
        path.join(root, "src/lib/viewer-3d/quality-tier.ts"),
        path.join(root, "src/lib/viewer-3d/context-registry.ts"),
        path.join(root, "src/lib/viewer-3d/asset-cache.ts"),
        path.join(root, "src/lib/viewer-3d/carat-mm-table.ts"),
        path.join(root, "src/lib/viewer-3d/feature-flag-resolver.ts"),
        path.join(root, "src/lib/viewer-3d/on-hand-placement.ts"),
        path.join(root, "src/lib/design-lab/catalog.ts"),
        path.join(root, "src/lib/design-lab/sizing.ts"),
      ],
    }),
    "utf8"
  );
  execFileSync(tscBin, ["-p", tsconfigPath], { stdio: "pipe" });

  qt = require(path.join(OUT_DIR, "out/lib/viewer-3d/quality-tier.js"));
  reg = require(path.join(OUT_DIR, "out/lib/viewer-3d/context-registry.js"));
  cacheMod = require(path.join(OUT_DIR, "out/lib/viewer-3d/asset-cache.js"));
  caratTable = require(path.join(OUT_DIR, "out/lib/viewer-3d/carat-mm-table.js"));
  featureFlags = require(path.join(OUT_DIR, "out/lib/viewer-3d/feature-flag-resolver.js"));
  placement = require(path.join(OUT_DIR, "out/lib/viewer-3d/on-hand-placement.js"));
});

test("detectQualityTier selects correct tier from WebGL, CPU, RAM, pointer, and FPS signals", () => {
  assert.equal(qt.detectQualityTier({ hasWebGL: false, hardwareConcurrency: 16, deviceMemory: 32 }), "fallback");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, hardwareConcurrency: 2, deviceMemory: 8 }), "low");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, hardwareConcurrency: 8, deviceMemory: 2 }), "low");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, isCoarsePointer: true, hardwareConcurrency: 8, deviceMemory: 8 }), "medium");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, hardwareConcurrency: 8, deviceMemory: 8, measuredFps: 20 }), "low");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, hardwareConcurrency: 8, deviceMemory: 8, measuredFps: 35 }), "medium");
  assert.equal(qt.detectQualityTier({ hasWebGL: true, hardwareConcurrency: 8, deviceMemory: 8, measuredFps: 60 }), "high");
});

test("getQualityPreset caps mobile DPR and scales diamond refraction settings", () => {
  const highDesktop = qt.getQualityPreset("high", false);
  const highMobile = qt.getQualityPreset("high", true);
  assert.equal(highDesktop.maxDpr, 2);
  assert.equal(highMobile.maxDpr, 1.5);
  assert.equal(highDesktop.useRefractionMaterial, true);

  const lowPreset = qt.getQualityPreset("low", false);
  assert.equal(lowPreset.useRefractionMaterial, false);
  assert.equal(lowPreset.enableShadows, false);
});

test("stepDownQualityTier and stepUpQualityTier respect fallback floor and device ceiling", () => {
  assert.equal(qt.stepDownQualityTier("high"), "medium");
  assert.equal(qt.stepDownQualityTier("medium"), "low");
  assert.equal(qt.stepDownQualityTier("low"), "fallback");
  assert.equal(qt.stepUpQualityTier("low", "medium"), "medium");
  assert.equal(qt.stepUpQualityTier("medium", "medium"), "medium");
  assert.equal(qt.stepUpQualityTier("high", "medium"), "high");
});

test("context-registry enforces 1-WebGL-context budget with priority preemption and restore", () => {
  const seen = [];
  const unsub = reg.subscribeWebGLSlot((owner) => seen.push(owner));

  assert.equal(reg.acquireWebGLSlot("home-hero", 1), true);
  assert.equal(reg.getActiveWebGLSlotOwner(), "home-hero");

  // Modal quick-view preempts inline hero viewer
  assert.equal(reg.acquireWebGLSlot("quick-view", 12), true);
  assert.equal(reg.getActiveWebGLSlotOwner(), "quick-view");

  // Releasing quick-view restores hero automatically
  reg.releaseWebGLSlot("quick-view");
  assert.equal(reg.getActiveWebGLSlotOwner(), "home-hero");

  reg.releaseWebGLSlot("home-hero");
  assert.equal(reg.getActiveWebGLSlotOwner(), null);
  unsub();

  assert.deepEqual(seen, ["home-hero", "quick-view", "home-hero", null]);
});

test("asset-cache enforces LRU cap of 6 and calls .dispose() on evicted geometry and material", () => {
  cacheMod.clearViewerAssetCache();

  const makeMockModel = () => {
    const group = new THREE.Group();
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    let geoDisposed = 0;
    let matDisposed = 0;
    const origGeoDispose = geo.dispose.bind(geo);
    const origMatDispose = mat.dispose.bind(mat);
    geo.dispose = () => {
      geoDisposed += 1;
      origGeoDispose();
    };
    mat.dispose = () => {
      matDisposed += 1;
      origMatDispose();
    };
    group.add(new THREE.Mesh(geo, mat));
    return {
      group,
      getDisposed: () => ({ geoDisposed, matDisposed }),
    };
  };

  const models = [];
  for (let i = 0; i < 6; i += 1) {
    const m = makeMockModel();
    models.push(m);
    cacheMod.setCachedModelScene(`/models/m-${i}.glb`, m.group);
  }
  assert.equal(cacheMod.getViewerCacheSize(), 6);

  // Touch m-0 so m-1 becomes the least recently used entry
  const hit = cacheMod.getCachedModelScene("/models/m-0.glb");
  assert.ok(hit !== null);

  // Insert 7th entry -> must evict m-1 (not m-0) and dispose its GPU resources
  const seventh = makeMockModel();
  cacheMod.setCachedModelScene("/models/m-6.glb", seventh.group);

  assert.equal(cacheMod.getViewerCacheSize(), 6);
  assert.ok(cacheMod.getCachedModelScene("/models/m-0.glb") !== null);
  assert.equal(cacheMod.getCachedModelScene("/models/m-1.glb"), null);
  assert.deepEqual(models[1].getDisposed(), { geoDisposed: 1, matDisposed: 1 });
  assert.deepEqual(models[0].getDisposed(), { geoDisposed: 0, matDisposed: 0 });

  cacheMod.clearViewerAssetCache();
  assert.equal(cacheMod.getViewerCacheSize(), 0);
  assert.deepEqual(models[0].getDisposed(), { geoDisposed: 1, matDisposed: 1 });
});

test("viewer V2 flag is opt-in by query or public environment flag", () => {
  assert.equal(featureFlags.resolveViewerFeatureFlag("viewer", "", false), false);
  assert.equal(featureFlags.resolveViewerFeatureFlag("viewer", "?viewer=v2", false), true);
  assert.equal(featureFlags.resolveViewerFeatureFlag("viewer", "?viewer=legacy", false), false);
  assert.equal(featureFlags.resolveViewerFeatureFlag("tryon", "?tryon=1", false), true);
  assert.equal(featureFlags.resolveViewerFeatureFlag("tryon", "", true), true);
});

test("approximate carat-to-mm table has dimension rows for every supported gem shape", () => {
  for (const [shape, rows] of Object.entries(caratTable.VIEWER_CARAT_TO_MM_TABLE)) {
    assert.equal(rows.length, 7, `${shape} should have seven approximate carat stops`);
    assert.ok(rows.every((row) => row.lengthMm > 0 && row.widthMm > 0 && row.depthMm > 0));
  }
  assert.equal(caratTable.getViewerGemDimensionsMm("Round", 1).widthMm, 6.5);
  assert.ok(caratTable.getViewerGemDimensionsMm("Pear", 2).lengthMm > caratTable.getViewerGemDimensionsMm("Pear", 2).widthMm);
});

test("V2 head and band material sources follow their independent selected metals", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "src/components/design-lab/ModularParts3D.tsx"), "utf8");
  assert.match(source, /resolveMetalHex\(config\.head\.metal, config\.head\.metalColor\)/);
  assert.match(source, /resolveMetalHex\(config\.band\.metal, config\.band\.metalColor\)/);
  assert.match(source, /metalness: viewerV2 \? 1 : 0\.9/);
  assert.match(source, /roughness: viewerV2 \? 0\.12 : 0\.19/);
  assert.match(source, /comfortFitGeometry\?\.dispose\(\)/);
});

test("try-on placement maps client coordinates into canvas space and keeps drag offsets", () => {
  const local = placement.toCanvasPoint(420, 350, 400, 300);
  assert.deepEqual(local, { x: 20, y: 50 });
  assert.deepEqual(
    placement.moveHandPlacement({ x: 40, y: 30 }, { x: 80, y: 60 }, { x: 0.5, y: 0.5, scale: 1, rotation: 0 }, 200, 150),
    { x: 0.7, y: 0.7, scale: 1, rotation: 0 }
  );
  assert.equal(placement.moveHandPlacement({ x: 0, y: 0 }, { x: -200, y: 300 }, { x: 0.5, y: 0.5, scale: 1, rotation: 0 }, 200, 150).x, 0.05);
});

test("try-on pinch transforms clamp scale and preserve center placement", () => {
  const result = placement.transformHandPlacement({ x: 0.4, y: 0.6, scale: 1, rotation: 0.1 }, 100, 240, 0.2, 0.7);
  assert.deepEqual({ x: result.x, y: result.y, scale: result.scale }, { x: 0.4, y: 0.6, scale: 1.8 });
  assert.ok(Math.abs(result.rotation - 0.6) < 1e-9);
});

test("try-on requests a top-view transparent ring snapshot", () => {
  const adapter = fs.readFileSync(path.join(process.cwd(), "src/components/product-viewer-3d/ViewerFeatureAdapter.tsx"), "utf8");
  assert.match(adapter, /view: "top", size: 768, transparent: true/);
});
