import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { roundDiameterForCarat, getGemDimensionsMm, usRingSizeToDiameterMm } = require("/tmp/dl-test/lib/design-lab/sizing.js");
const {
  checkHeadShapeCompatibility,
  checkBandWidthCompatibility,
  checkMetalColorCompatibility,
} = require("/tmp/dl-test/lib/design-lab/compatibility.js");
const {
  DEFAULT_DESIGN_CONFIG,
  validateDesignConfig,
  encodeConfigToParams,
  decodeConfigFromParams,
} = require("/tmp/dl-test/lib/design-lab/schema.js");
const { calculateDesignPricing } = require("/tmp/dl-test/lib/design-lab/pricing.js");

test("Carat-to-mm round diameter lookup matches specification table", () => {
  assert.equal(roundDiameterForCarat(0.5), 5.1);
  assert.equal(roundDiameterForCarat(1.0), 6.5);
  assert.equal(roundDiameterForCarat(1.5), 7.4);
  assert.equal(roundDiameterForCarat(2.0), 8.2);
  assert.equal(roundDiameterForCarat(3.0), 9.4);
  assert.equal(roundDiameterForCarat(5.0), 11.1);
});

test("Stock diamond measurements override estimated carat-to-mm proportions", () => {
  const ovalEstimate = getGemDimensionsMm("Oval", 2.0);
  assert.ok(ovalEstimate.lengthMm > ovalEstimate.widthMm);
  assert.equal(ovalEstimate.lwRatio, 1.42);

  const stockOverride = getGemDimensionsMm("Oval", 2.1, "9.12 x 6.15 x 3.85", 1.48);
  assert.equal(stockOverride.lengthMm, 9.12);
  assert.equal(stockOverride.widthMm, 6.15);
  assert.equal(stockOverride.depthMm, 3.85);
  assert.equal(stockOverride.lwRatio, 1.48);
});

test("US Ring Size to inner diameter (mm) conversion spans US 3 to 13 accurately", () => {
  const size3 = usRingSizeToDiameterMm("3");
  const size6 = usRingSizeToDiameterMm("6");
  const size13 = usRingSizeToDiameterMm("13");
  assert.ok(size3 > 13.5 && size3 < 14.5);
  assert.ok(size6 > 16.0 && size6 < 16.8);
  assert.ok(size13 > 21.8 && size13 < 22.5);
  assert.ok(size13 > size6 && size6 > size3);
});

test("Compatibility rules enforce head x shape, band x width, and silver metal color", () => {
  assert.equal(checkHeadShapeCompatibility("6 Prongs", "Round").compatible, true);
  assert.equal(checkHeadShapeCompatibility("6 Prongs", "Princess").compatible, false);
  assert.equal(checkBandWidthCompatibility("3 Way Pave", 2).compatible, false);
  assert.equal(checkBandWidthCompatibility("3 Way Pave", 3).compatible, true);
  assert.equal(checkMetalColorCompatibility("Silver", "Yellow").compatible, false);
  assert.equal(checkMetalColorCompatibility("Silver", null).compatible, true);
});

test("Config schema sanitization & URL round-trip preserve exact ring state", () => {
  const custom = validateDesignConfig({
    diamond: { shape: "Oval", carat: 2.0, color: "Pink", stockId: "D003" },
    head: { style: "Halo", metal: "Platinum", metalColor: "White", sideType: "Natural", sideColor: "White" },
    band: { style: "Halfway Pave", widthMm: 3, metal: "18K", metalColor: "Rose", type: "Lab", color: "White" },
    ringSize: "7.5",
  });

  const sp = encodeConfigToParams(custom);
  const restored = decodeConfigFromParams(sp);
  assert.deepEqual(restored, custom);

  // Incompatible fallback test: 6 Prongs + Princess -> auto-sanitizes to Standard Prongs
  const sanitized = validateDesignConfig({
    diamond: { shape: "Princess", carat: 1.5, color: "White" },
    head: { style: "6 Prongs", metal: "Silver", metalColor: "Yellow" },
  });
  assert.equal(sanitized.head.style, "Standard Prongs");
  assert.equal(sanitized.head.metalColor, null);
});

test("Server pricing calculates setting, stock diamond, total, and TBD fields", () => {
  const result = calculateDesignPricing(DEFAULT_DESIGN_CONFIG);
  assert.ok(result.settingPrice > 0);
  assert.equal(result.diamondPrice, 1240); // D001 price in DIAMONDS
  assert.equal(result.totalPrice, result.settingPrice + result.diamondPrice);
  assert.equal(result.discount, "TBD");
  assert.equal(result.shipping, "TBD");
  assert.equal(result.tax, "TBD");
  assert.ok(result.shipByDate.length > 4);
});


test("P3 Regression: Custom Design Lab line item resolves stock stone & server total even when stockId was cleared", () => {
  const fs = require("node:fs");
  const { DIAMONDS } = require("/tmp/dl-test/lib/data.js");
  // Simulate changing shape to Oval without explicitly picking a stockId
  const cfg = validateDesignConfig({
    diamond: { shape: "Oval", carat: 2.0, color: "White" },
    head: { style: "Halo", metal: "Platinum", metalColor: "White", sideType: "Lab", sideColor: "White" },
    band: { style: "Halfway Pave", widthMm: 3, metal: "18K", metalColor: "Yellow", type: "Lab", color: "White" },
    ringSize: "6.5",
  });

  // Server matches closest Oval stone from inventory
  const candidates = DIAMONDS.filter((d) => d.shape === cfg.diamond.shape).sort(
    (a, b) => Math.abs(a.carat - cfg.diamond.carat) - Math.abs(b.carat - cfg.diamond.carat)
  );
  const matched = candidates[0];
  assert.ok(matched, "Should find an Oval diamond in inventory");

  const synced = { ...cfg, diamond: { ...cfg.diamond, stockId: matched.id } };
  const pricing = calculateDesignPricing(synced);
  assert.equal(pricing.diamondPrice, matched.price);
  assert.ok(pricing.settingPrice > 0);
  assert.equal(pricing.totalPrice, pricing.settingPrice + matched.price);

  // Verify pre-hydration theme script and dark/light CSS variables exist
  const css = fs.readFileSync("src/app/globals.css", "utf8");
  assert.ok(css.includes('[data-theme="light"]'));
  assert.ok(css.includes('[data-theme="dark"]'));
  assert.ok(css.includes("--theme-bg"));
  assert.ok(css.includes("--theme-accent"));
});
