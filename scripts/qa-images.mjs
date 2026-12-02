#!/usr/bin/env node
/**
 * Build-Time Image, Shape Registry & Homepage Safeguards Gate:
 * Fails the build if:
 *  - Any banned placeholder URL appears in src/
 *  - Any Design Lab or placeholder asset is missing on disk
 *  - Any canonical diamond shape lacks a valid local image, misses alt text,
 *    references a missing file on disk, or lacks a matching diamond filter result
 *  - Any published product in POPULAR_STYLES or DIAMONDS lacks a valid image/alt
 *    or fails admin publish rules
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");
const BANNED_PATTERNS = ["picsum.photos", "via.placeholder.com", "placeholder.com"];
const issues = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      const content = fs.readFileSync(full, "utf8");
      for (const pat of BANNED_PATTERNS) {
        if (content.includes(pat)) {
          issues.push(`Banned placeholder URL "${pat}" found in ${path.relative(ROOT, full)}`);
        }
      }
    }
  }
}

walk(SRC_DIR);

const expectedAssets = [
  "public/images/placeholders/aurea-studio-placeholder.webp",
  "public/models/design-lab/gems/round.glb",
  "public/models/design-lab/heads/halo.glb",
  "public/models/design-lab/bands/solitaire.glb",
  "public/images/design-lab/thumbs/gems/round.svg",
  "public/images/design-lab/thumbs/heads/halo.svg",
  "public/images/design-lab/thumbs/bands/solitaire.svg",
  "public/images/design-lab/thumbs/swatches/white.svg",
];

for (const rel of expectedAssets) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    issues.push(`Missing expected asset: ${rel}`);
  }
}

// Compile & verify shape registry + product images + filter coverage
const OUT_DIR = "/tmp/aurea-qa-check";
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
      baseUrl: ROOT,
      paths: { "@/*": ["src/*"] },
      rootDir: path.join(ROOT, "src"),
      outDir: path.join(OUT_DIR, "out"),
    },
    files: [
      path.join(ROOT, "src/lib/shapes.ts"),
      path.join(ROOT, "src/lib/images.ts"),
      path.join(ROOT, "src/lib/data.ts"),
      path.join(ROOT, "src/lib/emerald-content.ts"),
      path.join(ROOT, "src/lib/home-data.ts"),
      path.join(ROOT, "src/lib/homepage-sections.ts"),
    ],
  }),
  "utf8"
);

const tscBin = path.join(ROOT, "node_modules", ".bin", "tsc");
execFileSync(tscBin, ["-p", tsconfigPath], { stdio: "pipe" });
const libOut = path.join(OUT_DIR, "out", "lib");
const { DIAMOND_SHAPES } = require(path.join(libOut, "shapes.js"));
const { canPublishAdminProduct, getImage } = require(path.join(libOut, "images.js"));
const { DIAMONDS, SHAPES } = require(path.join(libOut, "data.js"));
const { POPULAR_STYLES } = require(path.join(libOut, "home-data.js"));
const { resolveHomepageSections } = require(path.join(libOut, "homepage-sections.js"));

for (const shape of DIAMOND_SHAPES) {
  if (!shape.localImage || !shape.localImage.trim()) {
    issues.push(`Shape "${shape.id}" lacks a localImage path.`);
  } else if (shape.localImage.startsWith("/")) {
    const abs = path.join(ROOT, "public", shape.localImage.replace(/^\//, ""));
    if (!fs.existsSync(abs)) {
      issues.push(`Missing shape image on disk for "${shape.id}": ${shape.localImage}`);
    }
  }
  if (!shape.alt || !shape.alt.trim()) {
    issues.push(`Shape "${shape.id}" has empty alt text.`);
  }
  if (!SHAPES.includes(shape.id)) {
    issues.push(`Registry shape "${shape.id}" has no matching filter entry in data.SHAPES.`);
  }
  if (!DIAMONDS.some((d) => d.shape.toLowerCase() === shape.queryShape.toLowerCase())) {
    issues.push(`Registry shape "${shape.id}" yields 0 diamonds for /diamonds?shape=${shape.queryShape}.`);
  }
}

for (const diamond of DIAMONDS) {
  const pub = canPublishAdminProduct({ id: diamond.id, shape: diamond.shape, image: diamond.image });
  if (!pub.ok) {
    issues.push(`Diamond ${diamond.id} (${diamond.shape}) failed publish check: ${pub.reason}`);
  }
  if (diamond.image.startsWith("/") && !fs.existsSync(path.join(ROOT, "public", diamond.image.replace(/^\//, "")))) {
    issues.push(`Diamond ${diamond.id} missing local file: ${diamond.image}`);
  }
}

for (const item of POPULAR_STYLES) {
  const pub = canPublishAdminProduct({
    id: item.id,
    name: item.name,
    shape: item.shape,
    category: item.category,
    image: item.image,
    imagePending: item.imagePending,
  });
  if (!pub.ok) {
    issues.push(`Homepage product ${item.id} (${item.name}) failed publish check: ${pub.reason}`);
  }
  const resolved = getImage(item);
  if (!resolved.alt || !resolved.alt.trim()) {
    issues.push(`Homepage product ${item.id} resolved empty alt text.`);
  }
  if (resolved.src.startsWith("/") && !fs.existsSync(path.join(ROOT, "public", resolved.src.replace(/^\//, "")))) {
    issues.push(`Homepage product ${item.id} missing local image: ${resolved.src}`);
  }
}

const activeSections = resolveHomepageSections();
if (activeSections.length === 0) {
  issues.push("No homepage sections resolved cleanly.");
}

if (issues.length > 0) {
  console.error("[qa-images] FAILED:\n" + issues.map((i) => `  - ${i}`).join("\n"));
  process.exit(1);
}

console.log(
  `[qa-images] PASSED: ${DIAMOND_SHAPES.length} shapes, ${DIAMONDS.length} diamonds, ${POPULAR_STYLES.length} featured products, ${activeSections.length} homepage sections verified.`
);
