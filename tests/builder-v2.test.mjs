import test, { before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const OUT_DIR = "/tmp/builder-v2-test";

let bv2;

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
        path.join(root, "src/lib/shapes.ts"),
        path.join(root, "src/lib/data.ts"),
        path.join(root, "src/lib/utils.ts"),
        path.join(root, "src/lib/design-lab/catalog.ts"),
        path.join(root, "src/lib/design-lab/compatibility.ts"),
        path.join(root, "src/lib/design-lab/schema.ts"),
        path.join(root, "src/lib/design-lab/pricing.ts"),
        path.join(root, "src/lib/design-lab/builder-v2.ts"),
      ],
    }),
    "utf8"
  );
  execFileSync(tscBin, ["-p", tsconfigPath], { stdio: "pipe" });
  bv2 = require(path.join(OUT_DIR, "out/lib/design-lab/builder-v2.js"));
});

test("UNIFIED_METAL_OPTIONS contains zero invalid Platinum/Silver yellow or rose variants", () => {
  for (const m of bv2.UNIFIED_METAL_OPTIONS) {
    if (m.grade === "Platinum") assert.equal(m.color, "White");
    if (m.grade === "Silver") assert.equal(m.color, null);
  }
});

test("URL encode/decode round-trips cleanly and sanitizes invalid head/shape pairs", () => {
  const encoded = bv2.encodeBuilderV2Params(
    bv2.sanitizeBuilderV2State({
      headSlug: "halo",
      metalSlug: "platinum",
      sideType: "Natural",
      sideColor: "Pink",
      shape: "Oval",
      step: 2,
    })
  );
  assert.equal(encoded.get("builder"), "v2");
  assert.equal(encoded.get("head"), "halo");
  assert.equal(encoded.get("metal"), "platinum");
  assert.equal(encoded.get("side"), "natural-pink");

  const restored = bv2.decodeBuilderV2Params(encoded);
  assert.equal(restored.headSlug, "halo");
  assert.equal(restored.metalSlug, "platinum");
  assert.equal(restored.sideType, "Natural");
  assert.equal(restored.sideColor, "Pink");
  assert.equal(restored.shape, "Oval");
  assert.equal(restored.step, 2);

  // Invalid combination (6-Prongs + Princess) auto-resolves to standard-prongs
  const sanitized = bv2.sanitizeBuilderV2State({
    headSlug: "6-prongs",
    shape: "Princess",
  });
  assert.equal(sanitized.headSlug, "standard-prongs");
});

test("Pure pricing keeps diamond price 0 until chosen and computes exact deltas & INR GST", () => {
  const preDiamond = bv2.calculateBuilderV2Pricing(bv2.DEFAULT_BUILDER_V2_STATE, "USD");
  assert.equal(preDiamond.hasDiamond, false);
  assert.equal(preDiamond.diamondPrice, 0);
  assert.equal(preDiamond.totalPrice, preDiamond.settingPrice);

  const inrPricing = bv2.calculateBuilderV2Pricing(bv2.DEFAULT_BUILDER_V2_STATE, "INR");
  assert.equal(inrPricing.gstRatePct, 3);
  assert.equal(inrPricing.gstAmountUsd, Math.round((inrPricing.totalPrice * 3) / 100));

  const delta14k = bv2.computeOptionDeltaUsd(bv2.DEFAULT_BUILDER_V2_STATE, {
    metalSlug: "14k-yellow",
  });
  assert.ok(delta14k < 0);

  const withStone = bv2.calculateBuilderV2Pricing(
    { ...bv2.DEFAULT_BUILDER_V2_STATE, diamondId: "D001" },
    "USD"
  );
  assert.equal(withStone.hasDiamond, true);
  assert.equal(withStone.diamondPrice, 1240);
  assert.equal(withStone.totalPrice, withStone.settingPrice + 1240);
});
