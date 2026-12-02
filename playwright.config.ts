import { defineConfig } from "@playwright/test";
import fs from "node:fs";

const LOCAL_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const useLocalChrome = !process.env.CI && fs.existsSync(LOCAL_CHROME);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  snapshotPathTemplate: "{testDir}/__snapshots__/{arg}{ext}",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3001",
    headless: true,
    launchOptions: useLocalChrome
      ? {
          executablePath: LOCAL_CHROME,
          args: ["--enable-webgl", "--use-angle=swiftshader-webgl", "--enable-unsafe-swiftshader"],
        }
      : {},
  },
});
