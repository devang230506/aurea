#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "public", "models");
const PART_MAX_BYTES = 300 * 1024;
const PRODUCT_MAX_BYTES = 1500 * 1024;
const runOptimize = process.argv.includes("--optimize");

function collectGlbs(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectGlbs(full));
    } else if (entry.isFile() && /\.(glb|gltf)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function inspectGlb(filePath) {
  const buf = fs.readFileSync(filePath);
  const bytes = buf.byteLength;
  if (bytes < 12 || buf.readUInt32LE(0) !== 0x46546c67) {
    return { bytes, valid: false, meshes: 0, primitives: 0, textures: 0, compressed: false };
  }
  let json = {};
  let offset = 12;
  while (offset + 8 <= bytes) {
    const chunkLen = buf.readUInt32LE(offset);
    const chunkType = buf.readUInt32LE(offset + 4);
    offset += 8;
    if (chunkType === 0x4e4f534a) {
      const raw = buf.toString("utf8", offset, offset + chunkLen).replace(/\0+$/, "");
      try {
        json = JSON.parse(raw);
      } catch {
        json = {};
      }
      break;
    }
    offset += chunkLen;
  }

  const meshes = Array.isArray(json.meshes) ? json.meshes.length : 0;
  const primitives = Array.isArray(json.meshes)
    ? json.meshes.reduce((acc, m) => acc + (Array.isArray(m.primitives) ? m.primitives.length : 0), 0)
    : 0;
  const textures = Array.isArray(json.images) ? json.images.length : 0;
  const exts = Array.isArray(json.extensionsUsed) ? json.extensionsUsed : [];
  const compressed = exts.includes("KHR_draco_mesh_compression") || exts.includes("EXT_meshopt_compression");
  return { bytes, valid: true, meshes, primitives, textures, compressed };
}

function main() {
  const files = collectGlbs(MODELS_DIR);
  if (files.length === 0) {
    console.log("No GLB/GLTF files found under public/models.");
    return;
  }

  let hasFailure = false;
  let hasGltfTransform = false;
  if (runOptimize) {
    try {
      execFileSync("npx", ["--no-install", "gltf-transform", "--version"], { stdio: "ignore" });
      hasGltfTransform = true;
    } catch {
      hasGltfTransform = false;
      console.log("Note: gltf-transform CLI not installed; running byte/geometry budget audit only.");
    }
  }

  console.log(`Auditing ${files.length} glTF/GLB assets...\n`);
  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const isModularPart = rel.includes(`${path.sep}design-lab${path.sep}`);
    const budget = isModularPart ? PART_MAX_BYTES : PRODUCT_MAX_BYTES;
    const stats = inspectGlb(file);

    if (runOptimize && hasGltfTransform && stats.valid && stats.meshes > 0) {
      const tmpOut = `${file}.opt.glb`;
      try {
        execFileSync(
          "npx",
          [
            "--no-install",
            "gltf-transform",
            "optimize",
            file,
            tmpOut,
            "--compress",
            "draco",
            "--texture-compress",
            "webp",
            "--texture-size",
            "1024",
          ],
          { stdio: "inherit" }
        );
        fs.renameSync(tmpOut, file);
      } finally {
        if (fs.existsSync(tmpOut)) fs.rmSync(tmpOut);
      }
    }

    const kb = (stats.bytes / 1024).toFixed(1);
    const over = stats.bytes > budget;
    if (!stats.valid || over) hasFailure = true;
    console.log(
      `${stats.valid && !over ? "PASS" : "FAIL"}  ${rel.padEnd(44)} ${kb.padStart(7)} KB  meshes=${stats.meshes} tex=${stats.textures} draco/meshopt=${stats.compressed}`
    );
  }

  if (hasFailure) {
    process.exitCode = 1;
  } else {
    console.log("\nAll 3D assets satisfy byte and format budgets.");
  }
}

main();
