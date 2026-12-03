#!/usr/bin/env node
import { writeFile } from "node:fs/promises";

const baseUrl = new URL(process.env.BASE_URL || "http://localhost:3001");
const maxPages = 250;
const queue = [{ url: new URL("/", baseUrl).href, source: "entry point" }];
const queued = new Set(queue.map((entry) => entry.url));
const checked = new Map();
const links = new Map();

function addLink(href, source) {
  const decoded = href.replaceAll("&amp;", "&");
  let url;
  try { url = new URL(decoded, baseUrl); } catch { return; }
  if (url.origin !== baseUrl.origin || !["http:", "https:"].includes(url.protocol)) return;
  url.hash = "";
  if (/^\/(?:_next|api|images|models|favicon)/.test(url.pathname)) return;
  const normalized = url.href;
  if (!links.has(normalized)) links.set(normalized, new Set());
  links.get(normalized).add(source);
  if (!queued.has(normalized) && queued.size < maxPages) {
    queued.add(normalized);
    queue.push({ url: normalized, source });
  }
}

async function fetchHtml(url) {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
  const body = await response.text();
  return { status: response.status, finalUrl: response.url, body };
}

try {
  const sitemapUrl = new URL("/sitemap.xml", baseUrl).href;
  const sitemap = await fetchHtml(sitemapUrl);
  if (sitemap.status < 400) {
    for (const match of sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)) addLink(match[1].trim(), "sitemap.xml");
  }
} catch (error) {
  console.error(`Could not fetch sitemap: ${error.message}`);
}

while (queue.length) {
  const { url, source } = queue.shift();
  if (checked.has(url)) continue;
  try {
    const result = await fetchHtml(url);
    const title = result.body.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
    const isErrorPage = /Application error: a client-side exception|Internal Server Error/i.test(result.body) || /(?:^|\b)404(?:\b|$)/i.test(title);
    const status = isErrorPage && result.status < 400 ? "200 (error page)" : result.status;
    checked.set(url, { status, finalUrl: result.finalUrl, title, source });
    if (result.status < 400 && !isErrorPage && result.body.includes("<html")) {
      const from = new URL(url).pathname;
      for (const match of result.body.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
        addLink(match[1], from);
      }
    }
  } catch (error) {
    checked.set(url, { status: `request failed: ${error.message}`, finalUrl: url, title: "", source });
  }
}

const rows = [...checked.entries()].map(([url, result]) => {
  const resolvedPath = new URL(result.finalUrl).pathname;
  const isError = typeof result.status === "number" ? result.status >= 400 : true;
  const redirected = result.finalUrl !== url;
  const status = redirected ? `${result.status} → ${resolvedPath}` : String(result.status);
  const decision = isError ? "Broken: choose redirect, real page, or disable source link" : redirected ? `Keep redirect to ${resolvedPath}` : "Keep";
  return { route: `${new URL(url).pathname}${new URL(url).search}`, from: [...(links.get(url) || new Set([result.source]))].join("; "), status, decision, isError };
}).sort((a, b) => a.route.localeCompare(b.route));

const markdown = [
  "# Route link audit",
  "",
  `Generated from ${baseUrl.href} on ${new Date().toISOString()}. The crawler follows same-origin links from the home page and the sitemap (including nav, footer, cards, and linked pages).`,
  "",
  "| Route | Linked from | Status | Decision |",
  "| --- | --- | --- | --- |",
  ...rows.map((row) => `| \`${row.route}\` | ${row.from.replaceAll("|", "\\|")} | ${row.status} | ${row.decision} |`),
  "",
];
await writeFile(new URL("../ROUTES.md", import.meta.url), markdown.join("\n"));
console.log(`Checked ${rows.length} internal routes. Wrote ROUTES.md.`);
if (rows.some((row) => row.isError)) {
  console.error(rows.filter((row) => row.isError).map((row) => `${row.status} ${row.route} ← ${row.from}`).join("\n"));
  process.exitCode = 1;
}
