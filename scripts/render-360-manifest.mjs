#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "viewer-3d");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

const RING_FRAMES = [
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85",
];

const MANIFEST = {
  generatedAt: new Date().toISOString(),
  version: 1,
  products: {
    "solitaire-ring": {
      slug: "solitaire-ring",
      name: "Cathedral Solitaire Ring",
      modelUrl: "/models/design-lab/bands/solitaire.glb",
      poster: RING_FRAMES[0],
      frames: RING_FRAMES,
      defaultCamera: { pos: [2.4, 1.85, 2.7], target: [0, 0.35, 0] },
    },
    "oval-cathedral": {
      slug: "oval-cathedral",
      name: "Oval Cathedral Hidden Halo",
      modelUrl: "/models/design-lab/bands/halfway-pave.glb",
      poster: RING_FRAMES[1],
      frames: RING_FRAMES,
      defaultCamera: { pos: [2.4, 1.85, 2.7], target: [0, 0.35, 0] },
    },
    "emerald-halo": {
      slug: "emerald-halo",
      name: "Emerald Bezel Solitaire",
      modelUrl: "/models/design-lab/bands/euro-shank.glb",
      poster: RING_FRAMES[2],
      frames: RING_FRAMES,
      defaultCamera: { pos: [2.4, 1.85, 2.7], target: [0, 0.35, 0] },
    },
  },
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(MANIFEST, null, 2)}\n`, "utf8");
console.log(`Wrote 3D viewer manifest to ${path.relative(ROOT, MANIFEST_PATH)}`);
