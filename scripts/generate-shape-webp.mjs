#!/usr/bin/env node
/**
 * Generates uniform 400x400 studio WebP plates for all 10 canonical diamond shapes
 * plus an 800x800 branded neutral studio placeholder in /public/images/placeholders/.
 * Uses headless Chrome Canvas 2D so every shape displays its distinct facet architecture
 * (step cuts for Emerald/Asscher, brilliant stars for Round/Oval/Pear/Marquise/Heart,
 * radiant/cushion/princess cuts) on identical emerald-velvet studio lighting.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SHAPES_DIR = path.join(process.cwd(), "public", "images", "shapes");
const PLACEHOLDER_DIR = path.join(process.cwd(), "public", "images", "placeholders");
fs.mkdirSync(SHAPES_DIR, { recursive: true });
fs.mkdirSync(PLACEHOLDER_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForPort(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`${url}/json/version`);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error("Timeout waiting for CDP");
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.addEventListener("open", res, { once: true });
      this.ws.addEventListener("error", rej, { once: true });
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

const RENDER_FN = `((kind) => {
  const isPlaceholder = kind === "placeholder";
  const size = isPlaceholder ? 800 : 400;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;

  // Consistent velvet studio backdrop (deep emerald radial vignette)
  const bg = ctx.createRadialGradient(cx, cy * 0.88, size * 0.04, cx, cy, size * 0.72);
  if (isPlaceholder) {
    bg.addColorStop(0, "#14503F");
    bg.addColorStop(0.55, "#0B2E26");
    bg.addColorStop(1, "#071A15");
  } else {
    bg.addColorStop(0, "#124235");
    bg.addColorStop(0.52, "#0B2E26");
    bg.addColorStop(1, "#071A15");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle ambient rim glow behind stone
  const halo = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.38);
  halo.addColorStop(0, "rgba(255,255,255,0.22)");
  halo.addColorStop(0.48, "rgba(201,170,107,0.12)");
  halo.addColorStop(1, "rgba(7,26,21,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  if (isPlaceholder) {
    ctx.strokeStyle = "rgba(201,170,107,0.55)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 88, cy - 42);
    ctx.lineTo(cx + 88, cy - 42);
    ctx.lineTo(cx + 128, cy + 8);
    ctx.lineTo(cx, cy + 120);
    ctx.lineTo(cx - 128, cy + 8);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 128, cy + 8);
    ctx.lineTo(cx + 128, cy + 8);
    ctx.moveTo(cx - 88, cy - 42);
    ctx.lineTo(cx - 46, cy + 8);
    ctx.lineTo(cx, cy + 120);
    ctx.lineTo(cx + 46, cy + 8);
    ctx.lineTo(cx + 88, cy - 42);
    ctx.stroke();

    ctx.fillStyle = "#E8D9B5";
    ctx.font = "500 34px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("AUREA", cx, cy + 185);
    ctx.fillStyle = "rgba(232,217,181,0.7)";
    ctx.font = "500 13px sans-serif";
    ctx.fillText("STUDIO PREVIEW PENDING", cx, cy + 214);
    return c.toDataURL("image/webp", 0.92);
  }

  // Contact shadow underneath cut diamond
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + size * 0.29, size * 0.22, size * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  function traceShape(s) {
    const sc = s * (size / 400);
    ctx.beginPath();
    if (kind === "round") {
      ctx.arc(cx, cy, 118 * sc, 0, Math.PI * 2);
    } else if (kind === "oval") {
      ctx.ellipse(cx, cy, 88 * sc, 128 * sc, 0, 0, Math.PI * 2);
    } else if (kind === "princess") {
      const r = 104 * sc;
      const rad = 10 * sc;
      ctx.roundRect(cx - r, cy - r, r * 2, r * 2, rad);
    } else if (kind === "cushion") {
      const r = 110 * sc;
      const rad = 36 * sc;
      ctx.roundRect(cx - r, cy - r, r * 2, r * 2, rad);
    } else if (kind === "emerald" || kind === "radiant") {
      const w = 84 * sc;
      const h = 122 * sc;
      const b = kind === "emerald" ? 26 * sc : 22 * sc;
      ctx.moveTo(cx - w + b, cy - h);
      ctx.lineTo(cx + w - b, cy - h);
      ctx.lineTo(cx + w, cy - h + b);
      ctx.lineTo(cx + w, cy + h - b);
      ctx.lineTo(cx + w - b, cy + h);
      ctx.lineTo(cx - w + b, cy + h);
      ctx.lineTo(cx - w, cy + h - b);
      ctx.lineTo(cx - w, cy - h + b);
      ctx.closePath();
    } else if (kind === "asscher") {
      const r = 110 * sc;
      const b = 34 * sc;
      ctx.moveTo(cx - r + b, cy - r);
      ctx.lineTo(cx + r - b, cy - r);
      ctx.lineTo(cx + r, cy - r + b);
      ctx.lineTo(cx + r, cy + r - b);
      ctx.lineTo(cx + r - b, cy + r);
      ctx.lineTo(cx - r + b, cy + r);
      ctx.lineTo(cx - r, cy + r - b);
      ctx.lineTo(cx - r, cy - r + b);
      ctx.closePath();
    } else if (kind === "pear") {
      ctx.moveTo(cx, cy - 126 * sc);
      ctx.bezierCurveTo(cx + 52 * sc, cy - 55 * sc, cx + 96 * sc, cy - 6 * sc, cx + 96 * sc, cy + 44 * sc);
      ctx.bezierCurveTo(cx + 96 * sc, cy + 96 * sc, cx + 52 * sc, cy + 126 * sc, cx, cy + 126 * sc);
      ctx.bezierCurveTo(cx - 52 * sc, cy + 126 * sc, cx - 96 * sc, cy + 96 * sc, cx - 96 * sc, cy + 44 * sc);
      ctx.bezierCurveTo(cx - 96 * sc, cy - 6 * sc, cx - 52 * sc, cy - 55 * sc, cx, cy - 126 * sc);
      ctx.closePath();
    } else if (kind === "marquise") {
      ctx.moveTo(cx, cy - 134 * sc);
      ctx.bezierCurveTo(cx + 82 * sc, cy - 58 * sc, cx + 82 * sc, cy + 58 * sc, cx, cy + 134 * sc);
      ctx.bezierCurveTo(cx - 82 * sc, cy + 58 * sc, cx - 82 * sc, cy - 58 * sc, cx, cy - 134 * sc);
      ctx.closePath();
    } else if (kind === "heart") {
      ctx.moveTo(cx, cy + 114 * sc);
      ctx.bezierCurveTo(cx - 130 * sc, cy + 36 * sc, cx - 124 * sc, cy - 90 * sc, cx - 52 * sc, cy - 102 * sc);
      ctx.bezierCurveTo(cx - 18 * sc, cy - 108 * sc, cx - 4 * sc, cy - 82 * sc, cx, cy - 66 * sc);
      ctx.bezierCurveTo(cx + 4 * sc, cy - 82 * sc, cx + 18 * sc, cy - 108 * sc, cx + 52 * sc, cy - 102 * sc);
      ctx.bezierCurveTo(cx + 124 * sc, cy - 90 * sc, cx + 130 * sc, cy + 36 * sc, cx, cy + 114 * sc);
      ctx.closePath();
    }
  }

  // Main diamond crystalline base fill
  ctx.save();
  traceShape(1.0);
  const bodyGrad = ctx.createLinearGradient(cx - 110, cy - 120, cx + 110, cy + 120);
  bodyGrad.addColorStop(0, "#FFFFFF");
  bodyGrad.addColorStop(0.28, "#EEF3F7");
  bodyGrad.addColorStop(0.55, "#CBD5E1");
  bodyGrad.addColorStop(0.78, "#F8FAFC");
  bodyGrad.addColorStop(1, "#94A3B8");
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.clip();

  // Internal crisp facet contrast triangles / concentric step plates
  const isStepCut = kind === "emerald" || kind === "asscher";
  if (isStepCut) {
    const rings = [0.84, 0.68, 0.52, 0.34];
    rings.forEach((rScale, i) => {
      traceShape(rScale);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.68)" : "rgba(148,163,184,0.34)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.88)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    });
    // Diagonal corner step lines
    ctx.strokeStyle = "rgba(100,116,139,0.45)";
    ctx.lineWidth = 1.2;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 24, cy + dy * (kind === "emerald" ? 40 : 32));
      ctx.lineTo(cx + dx * 92, cy + dy * (kind === "emerald" ? 120 : 108));
      ctx.stroke();
    });
  } else {
    // Radial brilliant / crushed-ice pavilion fire planes
    const slices = kind === "radiant" || kind === "princess" || kind === "cushion" ? 12 : 16;
    for (let i = 0; i < slices; i++) {
      const a1 = (i / slices) * Math.PI * 2;
      const a2 = ((i + 1) / slices) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * 165, cy + Math.sin(a1) * 165);
      ctx.lineTo(cx + Math.cos(a2) * 165, cy + Math.sin(a2) * 165);
      ctx.closePath();
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(255,255,255,0.72)"
          : i % 3 === 1
          ? "rgba(203,213,225,0.42)"
          : "rgba(100,116,139,0.22)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    // Crisp crown table facet
    traceShape(0.56);
    const tblGrad = ctx.createLinearGradient(cx - 50, cy - 60, cx + 60, cy + 50);
    tblGrad.addColorStop(0, "rgba(255,255,255,0.88)");
    tblGrad.addColorStop(0.5, "rgba(241,245,249,0.52)");
    tblGrad.addColorStop(1, "rgba(255,255,255,0.82)");
    ctx.fillStyle = tblGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Subtle fire dispersion glints (cool sapphire + warm amber optical fire)
  const glints = [
    [cx - 32, cy - 38, 9, "rgba(255,255,255,0.95)"],
    [cx + 38, cy - 22, 6, "rgba(224,242,254,0.85)"],
    [cx - 18, cy + 44, 5, "rgba(254,243,199,0.78)"],
  ];
  for (const [gx, gy, gr, col] of glints) {
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Outer silhouette specular rim
  traceShape(1.0);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  return c.toDataURL("image/webp", 0.92);
})`;

const SHAPES = [
  "round", "princess", "emerald", "oval", "pear",
  "cushion", "radiant", "marquise", "asscher", "heart",
];

async function main() {
  const port = 9232;
  const userDataDir = `/tmp/aurea-gen-webp-${Date.now()}`;
  const proc = spawn(
    CHROME_BIN,
    [`--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`, "--headless=new", "about:blank"],
    { stdio: "ignore" }
  );

  try {
    await waitForPort(`http://127.0.0.1:${port}`);
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const cdp = new CDP((targets.find((t) => t.type === "page") ?? targets[0]).webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Runtime.enable");

    for (const s of SHAPES) {
      const dataUrl = await cdp.eval(`(${RENDER_FN})("${s}")`);
      const b64 = dataUrl.split(",")[1];
      const outPath = path.join(SHAPES_DIR, `shape-${s}.webp`);
      fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
      console.log("Generated", path.relative(process.cwd(), outPath));
    }

    const phUrl = await cdp.eval(`(${RENDER_FN})("placeholder")`);
    const phOut = path.join(PLACEHOLDER_DIR, "aurea-studio-placeholder.webp");
    fs.writeFileSync(phOut, Buffer.from(phUrl.split(",")[1], "base64"));
    console.log("Generated", path.relative(process.cwd(), phOut));

    cdp.close();
  } finally {
    proc.kill("SIGTERM");
    await sleep(200);
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5 }); } catch {}
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
