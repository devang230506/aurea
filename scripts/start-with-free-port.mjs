#!/usr/bin/env node
import fs from "node:fs";
import net from "node:net";
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";

const [, , mode = "dev", ...extraArgs] = process.argv;

if (mode !== "dev" && mode !== "start") {
  console.error(`Unsupported mode "${mode}". Use "dev" or "start".`);
  process.exit(1);
}

const basePort = Number.parseInt(process.env.PORT || "3000", 10);
const maxPort = basePort + 100;

function getLatestMtimeMs(paths) {
  let latest = 0;

  const visit = (targetPath) => {
    if (!fs.existsSync(targetPath)) return;
    const stat = fs.statSync(targetPath);
    if (stat.mtimeMs > latest) {
      latest = stat.mtimeMs;
    }
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(targetPath)) {
        if (entry === "node_modules" || entry === ".next") continue;
        visit(path.join(targetPath, entry));
      }
    }
  };

  for (const rel of paths) {
    visit(path.resolve(process.cwd(), rel));
  }
  return latest;
}

function isProductionBuildStale(buildIdPath) {
  if (!fs.existsSync(buildIdPath)) return "missing";
  const buildMtime = fs.statSync(buildIdPath).mtimeMs;
  const sourceMtime = getLatestMtimeMs([
    "src",
    "tailwind.config.ts",
    "next.config.mjs",
    "package.json",
  ]);
  return sourceMtime > buildMtime ? "stale" : null;
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();

    server.once("error", () => {
      resolve(false);
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    // Bind default dual-stack address to match Next.js server binding
    server.listen(port);
  });
}

async function findAvailablePort(startPort, endPort) {
  for (let port = startPort; port <= endPort; port += 1) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found between ${startPort} and ${endPort}.`);
}

async function main() {
  const nextBin = path.resolve(process.cwd(), "node_modules", ".bin", "next");

  if (mode === "start") {
    const buildIdPath = path.resolve(process.cwd(), ".next", "BUILD_ID");
    const staleReason = isProductionBuildStale(buildIdPath);
    if (staleReason) {
      console.log(
        `[port-manager] Production build in ".next" is ${staleReason}. Running "next build" first...`
      );
      const buildResult = spawnSync(nextBin, ["build"], { stdio: "inherit" });
      if (buildResult.status !== 0) {
        process.exit(buildResult.status ?? 1);
      }
    }
  }

  const chosenPort = await findAvailablePort(basePort, maxPort);

  if (chosenPort !== basePort) {
    console.log(
      `[port-manager] Port ${basePort} is already in use. Automatically switching to port ${chosenPort}.`
    );
  }

  const args = [mode, "-p", String(chosenPort), ...extraArgs];

  const child = spawn(nextBin, args, {
    stdio: "inherit",
    env: { ...process.env, PORT: String(chosenPort) },
  });

  const forwardSignal = (signal) => {
    if (!child.killed) {
      child.kill(signal);
    }
  };

  process.on("SIGINT", () => forwardSignal("SIGINT"));
  process.on("SIGTERM", () => forwardSignal("SIGTERM"));

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(`[port-manager] ${err.message}`);
  process.exit(1);
});
