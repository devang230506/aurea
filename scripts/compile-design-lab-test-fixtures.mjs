import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const outputDir = "/tmp/dl-test";
mkdirSync(outputDir, { recursive: true });
const configPath = `${outputDir}/tsconfig.json`;
writeFileSync(configPath, JSON.stringify({
  compilerOptions: {
    target: "ES2020",
    module: "commonjs",
    moduleResolution: "node",
    esModuleInterop: true,
    skipLibCheck: true,
    strict: true,
    baseUrl: process.cwd(),
    paths: { "@/*": ["src/*"] },
    rootDir: `${process.cwd()}/src`,
    outDir: outputDir,
  },
  files: [
    `${process.cwd()}/src/lib/design-lab/sizing.ts`,
    `${process.cwd()}/src/lib/design-lab/compatibility.ts`,
    `${process.cwd()}/src/lib/design-lab/schema.ts`,
    `${process.cwd()}/src/lib/design-lab/pricing.ts`,
    `${process.cwd()}/src/lib/data.ts`,
  ],
}), "utf8");
execFileSync(`${process.cwd()}/node_modules/.bin/tsc`, ["-p", configPath], { stdio: "inherit" });
