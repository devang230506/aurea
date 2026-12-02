import { test, expect } from "@playwright/test";

const EXPECTED_SHAPES = [
  "Round",
  "Princess",
  "Emerald",
  "Oval",
  "Pear",
  "Cushion",
  "Radiant",
  "Marquise",
  "Asscher",
  "Heart",
];

test.describe("Homepage Safeguards & Verification", () => {
  test("continuous section numbering, minimum items, zero 404/console errors, all images load, and shape links work", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
    });
    page.on("pageerror", (err) => consoleErrors.push(`[${page.url()}] ${err.message}`));
    page.on("response", (res) => {
      if (res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);

    // Continuous section numbers 01..N with no gaps & no empty frames
    const sections = await page.locator("[data-section-id]").evaluateAll((els) =>
      els.map((el) => {
        const cards = el.querySelectorAll("a, article").length;
        return {
          id: el.getAttribute("data-section-id"),
          num: el.getAttribute("data-section-number"),
          height: Math.round(el.getBoundingClientRect().height),
          cards,
          visibleOpacityZeroCount: Array.from(
            el.querySelectorAll("section, section h2, section h3, a, article")
          ).filter((d) => getComputedStyle(d).opacity === "0").length,
        };
      })
    );

    expect(sections.length).toBeGreaterThanOrEqual(8);
    sections.forEach((sec, idx) => {
      expect(sec.num).toBe(String(idx + 1).padStart(2, "0"));
      expect(sec.height).toBeGreaterThan(100);
      expect(sec.visibleOpacityZeroCount).toBe(0);
    });

    // Curated Silhouettes & Milestone Jewellery explicitly populated
    const silhouettes = sections.find((s) => s.id === "curated-silhouettes");
    const milestones = sections.find((s) => s.id === "milestone-jewellery");
    expect(silhouettes?.cards).toBeGreaterThanOrEqual(4);
    expect(milestones?.cards).toBeGreaterThanOrEqual(3);

    // Scroll full page vertically AND scroll horizontal rails while visible so lazy images decode
    const totalH = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= totalH; y += 500) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(200);
    }
    await page.locator("#diamond-shapes").scrollIntoViewIfNeeded();
    await page.locator("#diamond-shapes [role='list']").evaluate((rail) => {
      rail.scrollTo({ left: rail.scrollWidth, behavior: "instant" as ScrollBehavior });
    });
    await page.waitForTimeout(1000);

    // Every visible <img> (and all 10 shape tiles) loads cleanly with naturalWidth > 0 & non-empty alt
    const imgAudit = await page.locator("img").evaluateAll((els) =>
      (els as HTMLImageElement[])
        .filter((img) => {
          const style = getComputedStyle(img);
          if (style.display === "none" || style.opacity === "0" || img.offsetParent === null) {
            return false;
          }
          const rect = img.getBoundingClientRect();
          const inShapeStrip = Boolean(img.closest("#diamond-shapes"));
          return inShapeStrip || (rect.right > 0 && rect.left < window.innerWidth);
        })
        .map((img) => ({
          src: img.getAttribute("src") || "",
          alt: img.getAttribute("alt") || "",
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        }))
    );

    expect(imgAudit.length).toBeGreaterThan(15);
    for (const img of imgAudit) {
      expect(img.alt.trim().length, `Empty alt for ${img.src}`).toBeGreaterThan(0);
      expect(img.naturalWidth, `Failed image ${img.src}`).toBeGreaterThan(0);
    }

    // Verify all 10 shape tiles exist cleanly in Section 02 and link to valid results
    for (const shape of EXPECTED_SHAPES) {
      const tile = page.locator(`#diamond-shapes a[href*="shape=${shape}"]`);
      await tile.scrollIntoViewIfNeeded();
      await expect(tile, `Missing shape tile ${shape}`).toBeVisible();
    }

    // Verify /dev/image-check audit route renders with zero missing files
    await page.goto("/dev/image-check", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    await expect(page.locator("h1")).toContainText("Image & Shape Resolution Matrix");
    expect(await page.getByText("MISSING").count()).toBe(0);

    // Visit shapes & milestone/category/price links to verify >= 1 real item returned
    for (const url of [
      "/diamonds?shape=Emerald",
      "/diamonds?shape=Radiant",
      "/diamonds?shape=Round",
      "/diamonds?shape=Asscher",
      "/diamonds?shape=Heart",
      "/diamonds?occasion=engagement",
      "/diamonds?occasion=anniversary",
      "/diamonds?occasion=birth",
      "/diamonds?occasion=wedding",
      "/diamonds?category=earrings",
      "/diamonds?category=necklaces",
      "/diamonds?category=bracelets",
      "/diamonds?priceMax=500",
      "/diamonds?priceMax=1000",
    ]) {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(450);
      const count = await page.locator("article").count();
      expect(count, `Expected diamonds for ${url}`).toBeGreaterThanOrEqual(1);
    }

    expect(failedResponses, `HTTP errors: ${failedResponses.join(", ")}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(", ")}`).toEqual([]);
  });

  test("homepage renders content visibly with JavaScript disabled", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // BrandedLoader must not cover screen, and 01 & 05 must be visible at opacity 1
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("#category-heading")).toBeVisible();
    await expect(page.locator("#gifting-heading")).toBeVisible();

    const opacityZeroCards = await page
      .locator("#shop-by-category a, #gifting a")
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity === "0").length);
    expect(opacityZeroCards).toBe(0);

    await context.close();
  });

  test("visual layout checks across 375px, 768px and 1440px viewports", async ({ page }) => {
    for (const vp of [
      { width: 375, height: 844, name: "375" },
      { width: 768, height: 900, name: "768" },
      { width: 1440, height: 900, name: "1440" },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1000);

      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowX, `Horizontal overflow at ${vp.width}px`).toBe(false);

      await page.screenshot({
        path: `tests/e2e/__snapshots__/homepage-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
});
