#!/usr/bin/env node
/**
 * Design Lab Asset Pipeline:
 * 1. Generates valid minimal GLB 2.0 placeholder files with named anchor nodes
 *    for all 10 gem shapes, 9 head styles, and 19 band styles.
 * 2. Generates neutral-background SVG thumbnails & color/metal swatches into
 *    public/images/design-lab/thumbs/ (ready for headless Three/Sharp WebP rasterization).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "public", "models", "design-lab");
const THUMBS_DIR = path.join(ROOT, "public", "images", "design-lab", "thumbs");

const GEM_SHAPES = [
  "round", "oval", "cushion", "princess", "emerald",
  "pear", "radiant", "marquise", "heart", "asscher",
];

const HEAD_STYLES = [
  "standard-prongs", "6-prongs", "claw-prongs", "6-claw-prongs",
  "halo", "hidden-halo", "prongs-with-diamonds", "bezel", "tulip",
];

const BAND_STYLES = [
  "solitaire", "halfway-pave", "pave-eternity", "3-way-pave", "butterfly-wing",
  "crossover-pave", "half-crossover-pave", "marquise-floral", "harmony",
  "round-cluster", "split", "euro-shank", "full-channel-pave",
  "half-channel-pave", "marquise-round-accent", "twisted-row-pave",
  "floral-radiance", "twisted", "twisted-pave",
];

const DIAMOND_SWATCHES = [
  { id: "white", hex: "#F8FAFC" },
  { id: "blue", hex: "#93C5FD" },
  { id: "pink", hex: "#F9A8D4" },
  { id: "yellow", hex: "#FDE047" },
  { id: "brown", hex: "#B45309" },
  { id: "green", hex: "#86EFAC" },
  { id: "grey", hex: "#9CA3AF" },
  { id: "orange", hex: "#FDBA74" },
  { id: "black", hex: "#1F2937" },
];

const METAL_SWATCHES = [
  { id: "silver", hex: "#D4D7DD" },
  { id: "platinum", hex: "#E6E8EC" },
  { id: "white-gold", hex: "#ECEEF2" },
  { id: "yellow-gold", hex: "#E4BE5A" },
  { id: "rose-gold", hex: "#E2A690" },
];

/**
 * Writes a valid binary glTF 2.0 (.glb) container with a single triangle mesh + named anchor node.
 */
function buildPlaceholderGlb(anchorName, partName) {
  const positions = new Float32Array([0, 0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 0]);
  const binBuffer = Buffer.from(positions.buffer);
  const binPad = (4 - (binBuffer.length % 4)) % 4;
  const paddedBin = Buffer.concat([binBuffer, Buffer.alloc(binPad)]);

  const gltfJson = {
    asset: { version: "2.0", generator: "AUREA-Placeholder-Kit" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [
      { name: partName, mesh: 0, children: [1] },
      { name: anchorName, translation: [0, 0.5, 0] },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: paddedBin.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: binBuffer.length }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: "VEC3",
        min: [-0.5, -0.5, 0],
        max: [0.5, 0.5, 0],
      },
    ],
  };

  const jsonRaw = Buffer.from(JSON.stringify(gltfJson), "utf8");
  const jsonPad = (4 - (jsonRaw.length % 4)) % 4;
  const paddedJson = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]);

  const totalLength = 12 + 8 + paddedJson.length + 8 + paddedBin.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(paddedJson.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(paddedBin.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // "BIN\0"

  return Buffer.concat([header, jsonHeader, paddedJson, binHeader, paddedBin]);
}

function writeThumbSvg(outPath, label, variant) {
  const glyph =
    variant === "gem"
      ? `<polygon points="64,22 98,48 64,106 30,48" fill="#faf9f6" stroke="#1a1a1a" stroke-width="2.5"/>`
      : variant === "head"
        ? `<circle cx="64" cy="64" r="24" fill="none" stroke="#1a1a1a" stroke-width="2.5"/><circle cx="64" cy="64" r="34" fill="none" stroke="#b8965c" stroke-width="1.5" stroke-dasharray="4 4"/>`
        : `<ellipse cx="64" cy="68" rx="34" ry="26" fill="none" stroke="#b8965c" stroke-width="5"/><circle cx="64" cy="36" r="10" fill="#faf9f6" stroke="#1a1a1a" stroke-width="2"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="14" fill="#f3f1ec"/>
  ${glyph}
  <text x="64" y="118" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#4a4a4a">${label}</text>
</svg>`;
  fs.writeFileSync(outPath, svg, "utf8");
}

function main() {
  for (const dir of [
    path.join(MODELS_DIR, "gems"),
    path.join(MODELS_DIR, "heads"),
    path.join(MODELS_DIR, "bands"),
    path.join(THUMBS_DIR, "gems"),
    path.join(THUMBS_DIR, "heads"),
    path.join(THUMBS_DIR, "bands"),
    path.join(THUMBS_DIR, "swatches"),
  ]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  for (const g of GEM_SHAPES) {
    fs.writeFileSync(path.join(MODELS_DIR, "gems", `${g}.glb`), buildPlaceholderGlb("gem_girdle_center", g));
    writeThumbSvg(path.join(THUMBS_DIR, "gems", `${g}.svg`), g, "gem");
  }

  for (const h of HEAD_STYLES) {
    fs.writeFileSync(path.join(MODELS_DIR, "heads", `${h}.glb`), buildPlaceholderGlb("gem_anchor", h));
    writeThumbSvg(path.join(THUMBS_DIR, "heads", `${h}.svg`), h, "head");
  }

  for (const b of BAND_STYLES) {
    fs.writeFileSync(path.join(MODELS_DIR, "bands", `${b}.glb`), buildPlaceholderGlb("band_top", b));
    writeThumbSvg(path.join(THUMBS_DIR, "bands", `${b}.svg`), b, "band");
  }

  for (const sw of [...DIAMOND_SWATCHES, ...METAL_SWATCHES]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="20" fill="${sw.hex}" stroke="#1a1a1a" stroke-opacity="0.2" stroke-width="2"/>
</svg>`;
    fs.writeFileSync(path.join(THUMBS_DIR, "swatches", `${sw.id}.svg`), svg, "utf8");
  }

  console.log(
    `[design-lab-assets] Generated ${GEM_SHAPES.length} gems, ${HEAD_STYLES.length} heads, ${BAND_STYLES.length} bands, and ${DIAMOND_SWATCHES.length + METAL_SWATCHES.length} SVG swatches.`
  );
}

main();
