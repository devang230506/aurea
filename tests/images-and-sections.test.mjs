import test, { before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const OUT_DIR = "/tmp/images-sections-test";

let shapesMod;
let imagesMod;
let sectionsMod;
let homeDataMod;
let dataMod;
let socialProofMod;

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
        path.join(root, "src/lib/images.ts"),
        path.join(root, "src/lib/emerald-content.ts"),
        path.join(root, "src/lib/home-data.ts"),
        path.join(root, "src/lib/homepage-sections.ts"),
        path.join(root, "src/lib/data.ts"),
      ],
    }),
    "utf8"
  );
  execFileSync(tscBin, ["-p", tsconfigPath], { stdio: "pipe" });
  const libOut = path.join(OUT_DIR, "out", "lib");
  shapesMod = require(path.join(libOut, "shapes.js"));
  imagesMod = require(path.join(libOut, "images.js"));
  sectionsMod = require(path.join(libOut, "homepage-sections.js"));
  homeDataMod = require(path.join(libOut, "home-data.js"));
  dataMod = require(path.join(libOut, "data.js"));
  socialProofMod = require(path.join(libOut, "social-proof.js"));
});

test("all 10 canonical shapes exist on disk as local WebP files with alt text", () => {
  const required = [
    "Round", "Princess", "Emerald", "Oval", "Pear",
    "Cushion", "Radiant", "Marquise", "Asscher", "Heart",
  ];
  assert.deepEqual(
    shapesMod.DIAMOND_SHAPES.map((s) => s.id),
    required
  );
  for (const s of shapesMod.DIAMOND_SHAPES) {
    assert.ok(s.alt.trim().length > 10, `Alt text too short for ${s.id}`);
    const full = path.join(process.cwd(), "public", s.localImage.replace(/^\//, ""));
    assert.ok(fs.existsSync(full), `Missing local shape WebP: ${s.localImage}`);
    assert.ok(shapesMod.findCanonicalShape(s.slug), `Slug lookup failed for ${s.slug}`);
  }
});

test("getImage resolves item -> shape -> category -> placeholder and blocks cross-shape mismatch", () => {
  const own = imagesMod.getImage({ title: "Ring", image: "https://example.com/custom.webp" });
  assert.equal(own.source, "item");
  assert.equal(own.src, "https://example.com/custom.webp");

  const mismatch = imagesMod.getImage({
    title: "Radiant Diamond",
    shape: "Radiant",
    image: "/images/shapes/shape-emerald.webp",
  });
  assert.equal(mismatch.source, "shape");
  assert.equal(mismatch.src, "/images/shapes/shape-radiant.webp");

  const pending = imagesMod.getImage({
    title: "Supplier Emerald",
    shape: "Emerald",
    image: "https://example.com/bad.jpg",
    imagePending: true,
  });
  assert.equal(pending.source, "shape");
  assert.equal(pending.src, "/images/shapes/shape-emerald.webp");

  const cat = imagesMod.getImage({ title: "Hoop Earrings", category: "Earrings" });
  assert.equal(cat.source, "category");

  const ph = imagesMod.getImage({ title: "Mystery Piece" });
  assert.equal(ph.source, "placeholder");
  assert.equal(ph.src, imagesMod.BRAND_PLACEHOLDER_IMAGE);
});

test("admin publish rule, supplier imagePending exclusion & D009 Radiant shape alignment hold", () => {
  assert.equal(imagesMod.canPublishAdminProduct({ title: "No Img" }).ok, false);
  assert.equal(
    imagesMod.canPublishAdminProduct({ title: "Pending", image: "https://x.com/a.webp", imagePending: true }).ok,
    false
  );
  assert.equal(
    imagesMod.canPublishAdminProduct({
      title: "Cross Shape",
      shape: "Princess",
      image: "/images/shapes/shape-emerald.webp",
    }).ok,
    false
  );
  assert.equal(
    imagesMod.canPublishAdminProduct({
      title: "Valid",
      shape: "Emerald",
      image: "/images/shapes/shape-emerald.webp",
    }).ok,
    true
  );

  const normalized = imagesMod.normalizeSupplierProduct({ title: "Supplier Stone" });
  assert.equal(normalized.imagePending, true);
  assert.equal(imagesMod.isEligibleForHomepage(normalized), false);

  const d009 = dataMod.DIAMONDS.find((d) => d.id === "D009");
  assert.equal(d009.shape, "Radiant");
  assert.equal(d009.image, "/images/shapes/shape-radiant.webp");
  assert.ok(homeDataMod.POPULAR_STYLES.length >= 20);
});

test("resolveHomepageSections guarantees continuous numbers and hides failing sections without fallback", () => {
  const full = sectionsMod.resolveHomepageSections(sectionsMod.HOMEPAGE_SECTION_REGISTRY);
  assert.equal(full.length, 10);
  full.forEach((sec, idx) => {
    assert.equal(sec.sectionNumber, String(idx + 1).padStart(2, "0"));
  });

  const simulated = sectionsMod.resolveHomepageSections(
    sectionsMod.HOMEPAGE_SECTION_REGISTRY.map((cfg) =>
      cfg.id === "atelier-edit" ? { ...cfg, getPrimaryCount: () => 0 } : cfg
    )
  );
  assert.equal(simulated.length, 9);
  assert.deepEqual(
    simulated.map((s) => s.sectionNumber),
    ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
  );

  const fallbackSec = sectionsMod.resolveHomepageSections(
    sectionsMod.HOMEPAGE_SECTION_REGISTRY.map((cfg) =>
      cfg.id === "curated-silhouettes" ? { ...cfg, getPrimaryCount: () => 0 } : cfg
    )
  );
  assert.equal(fallbackSec[0].id, "curated-silhouettes");
  assert.equal(fallbackSec[0].usedFallback, true);
  assert.equal(fallbackSec[0].sectionNumber, "01");
});

test("social proof exposes samples only in development and requires source URLs in production", () => {
  const production = socialProofMod.getVisibleSocialProof(true);
  const development = socialProofMod.getVisibleSocialProof(false);
  assert.equal(production.length, 0);
  assert.equal(development.filter((entry) => entry.type === "review").length, 3);
  assert.equal(development.filter((entry) => entry.type === "press").length, 0);
  assert.ok(development.filter((entry) => entry.type === "review").every((entry) => !entry.verified));
});
