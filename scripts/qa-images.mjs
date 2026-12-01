#!/usr/bin/env node
/**
 * Image & Asset QA Script:
 * - Scans src/ for banned placeholder hosts (picsum.photos, via.placeholder.com)
 * - Verifies all Design Lab GLBs and SVG thumbnails/swatches exist on disk
 */
import fs from "node:fs";
import path from "node:path";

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

if (issues.length > 0) {
  console.error("[qa-images] FAILED:\n" + issues.map((i) => `  - ${i}`).join("\n"));
  process.exit(1);
}

console.log("[qa-images] PASSED: Zero banned placeholder URLs; all Design Lab asset manifests verified.");
