import { test, expect } from "@playwright/test";

const HEADS = [
  "Standard Prongs", "6 Prongs", "Claw Prongs", "6 Claw Prongs", "Halo",
  "Hidden Halo", "Prongs with Diamonds", "Bezel", "Tulip",
];
const METALS = [
  { id: "Silver", color: "" },
  { id: "10K", color: "Yellow" },
  { id: "14K", color: "Yellow" },
  { id: "18K", color: "Yellow" },
  { id: "Platinum", color: "White" },
];

test.describe("V2 ring viewer feature gate", () => {
  test("query flag opts in while the default URL stays on the legacy viewer", async ({ page }) => {
    await page.goto("/design-lab");
    await expect(page.locator("[data-viewer-root]").first()).toHaveAttribute("data-viewer-version", "legacy");
    await page.goto("/design-lab?viewer=v2&hs=Bezel&hm=Platinum&hc=White");
    await expect(page.locator("[data-viewer-root]").first()).toHaveAttribute("data-viewer-version", "v2");
  });

  test("a denied browser fullscreen request does not leave the viewer in fixed positioning", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLElement.prototype.requestFullscreen = () => Promise.reject(new Error("fullscreen denied"));
    });
    await page.goto("/design-lab?viewer=v2");
    const viewer = page.locator("[data-viewer-root]").first();
    await page.getByRole("button", { name: "Open fullscreen" }).click();
    await expect(viewer).not.toHaveClass(/fixed/);
  });
});

for (const head of HEADS) {
  for (const metal of METALS) {
    test(`fixed-camera visual · ${head} · ${metal.id}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1024, height: 900 });
      const params = new URLSearchParams({ viewer: "v2", hs: head, hm: metal.id, sh: "Round", ct: "1.5", dc: "White" });
      if (metal.color) params.set("hc", metal.color);
      await page.goto(`/design-lab?${params.toString()}`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-viewer-root]").first()).toHaveAttribute("data-viewer-version", "v2");
      const loadButton = page.getByRole("button", { name: "Load Interactive 3D" });
      if (await loadButton.isVisible().catch(() => false)) await loadButton.click();
      const canvas = page.locator("[data-viewer-root] canvas").first();
      await expect(canvas).toBeVisible();
      await page.getByRole("tab", { name: "Inspect" }).click();
      await expect(page.getByText(/Preparing 3D showcase/)).toBeHidden({ timeout: 20_000 });
      await page.addStyleTag({ content: "header { display: none !important }" });
      await expect(page.locator("[data-viewer-root]").first()).toHaveScreenshot(`${head.toLowerCase().replaceAll(" ", "-")}-${metal.id.toLowerCase()}.png`, {
        animations: "disabled",
        maxDiffPixelRatio: 0.025,
        threshold: 0.2,
      });
    });
  }
}

for (const shape of ["Emerald", "Oval", "Pear", "Cushion"] as const) {
  test(`fixed-camera gem shape visual · ${shape}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1024, height: 900 });
    const params = new URLSearchParams({ viewer: "v2", sh: shape, ct: "1.5", dc: "White", hs: "Standard Prongs", hm: "18K", hc: "Yellow" });
    await page.goto(`/design-lab?${params.toString()}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-viewer-root]").first()).toHaveAttribute("data-viewer-version", "v2");
    const loadButton = page.getByRole("button", { name: "Load Interactive 3D" });
    if (await loadButton.isVisible().catch(() => false)) await loadButton.click();
    const canvas = page.locator("[data-viewer-root] canvas").first();
    await expect(canvas).toBeVisible();
    await page.getByRole("tab", { name: "Inspect" }).click();
    await expect(page.getByText(/Preparing 3D showcase/)).toBeHidden({ timeout: 20_000 });
    await page.addStyleTag({ content: "header { display: none !important }" });
    await expect(page.locator("[data-viewer-root]").first()).toHaveScreenshot(`gem-${shape.toLowerCase()}.png`, {
      animations: "disabled",
      maxDiffPixelRatio: 0.025,
      threshold: 0.2,
    });
  });
}
