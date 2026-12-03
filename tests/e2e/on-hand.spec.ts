import { test, expect } from "@playwright/test";

test("On Hand try-on is opt-in and model-hand controls work locally", async ({ page }) => {
  await page.goto("/design-lab");
  await expect(page.getByRole("tab", { name: "On hand" })).toHaveCount(0);

  await page.goto("/design-lab?tryon=1");
  const onHandTab = page.getByRole("tab", { name: "On hand" });
  await expect(onHandTab).toBeVisible();
  await onHandTab.click();
  await expect(page.getByText("Illustration placeholder · not a photograph")).toBeVisible();
  await expect(page.getByRole("slider", { name: "Skin tone" })).toBeVisible();
  await expect(page.getByText("Your photo stays on your device.")).toBeVisible();
  await page.getByRole("slider", { name: "Skin tone" }).press("Home");
  await expect(page.getByRole("slider", { name: "Skin tone" })).toHaveAttribute("aria-valuetext", "Tone 1 of 7");
});
