#!/usr/bin/env node
/**
 * Headless keyframe filmstrip & reduced-motion verifier (v2.0).
 * Zero npm dependencies: talks directly to local Chrome/Chromium over CDP
 * (Node >= 22 built-in WebSocket + fetch).
 *
 * Captures two rows on one labeled contact-sheet PNG:
 *   Row 1: Normal motion across N evenly spaced timestamps
 *   Row 2: prefers-reduced-motion: reduce across the same timestamps
 *
 * Usage:
 *   node capture-frames.mjs <url-or-html-file> \
 *     [--out /tmp/motion-filmstrip.png] \
 *     [--duration 600] [--frames 6] [--trigger ".btn"] [--width 480] [--height 320]
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

function parseArgs(argv) {
  const opts = {
    target: null,
    out: "/tmp/motion-filmstrip.png",
    duration: 600,
    frames: 6,
    trigger: null,
    width: 440,
    height: 280,
    wait: 150,
    chrome: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--duration") opts.duration = Number(argv[++i]);
    else if (a === "--frames") opts.frames = Math.max(2, Math.min(12, Number(argv[++i])));
    else if (a === "--trigger") opts.trigger = argv[++i];
    else if (a === "--width") opts.width = Number(argv[++i]);
    else if (a === "--height") opts.height = Number(argv[++i]);
    else if (a === "--wait") opts.wait = Number(argv[++i]);
    else if (a === "--chrome") opts.chrome = argv[++i];
    else if (!a.startsWith("--") && !opts.target) opts.target = a;
  }
  return opts;
}

function findChrome(explicitPath) {
  if (explicitPath && fs.existsSync(explicitPath)) return explicitPath;

  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }

  // Check Playwright cached Chromium installs (macOS / Linux)
  const cacheDirs = [
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  ];
  for (const dir of cacheDirs) {
    if (!fs.existsSync(dir)) continue;
    const dirs = fs.readdirSync(dir).filter((d) => d.startsWith("chromium-")).sort().reverse();
    for (const d of dirs) {
      const macBin = path.join(dir, d, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium");
      const macArmBin = path.join(dir, d, "chrome-mac-arm64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing");
      const linuxBin = path.join(dir, d, "chrome-linux", "chrome");
      for (const b of [macArmBin, macBin, linuxBin]) {
        if (fs.existsSync(b)) return b;
      }
    }
  }
  return null;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.ws.close();
  }
}

async function launchChrome(chromePath, width, height) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ap-cdp-"));
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      `--window-size=${width},${height}`,
      `--user-data-dir=${userDataDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => reject(new Error(`Chrome startup timed out:\n${stderr}`)), 10000);
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`));
    });
  });

  const port = new URL(wsEndpoint).port;
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const pageTarget = targets.find((t) => t.type === "page") || targets[0];
  return {
    proc,
    wsUrl: pageTarget.webSocketDebuggerUrl,
    cleanup: () => {
      proc.kill("SIGKILL");
      fs.rmSync(userDataDir, { recursive: true, force: true });
    },
  };
}

async function captureRow(cdp, url, opts, reducedMotion) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: opts.width,
    height: opts.height,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: reducedMotion ? "reduce" : "no-preference" }],
  });

  await cdp.send("Page.navigate", { url });
  await sleep(opts.wait + 150);

  if (opts.trigger) {
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const el = document.querySelector(${JSON.stringify(opts.trigger)}); if (el) el.click(); })()`,
    });
  }

  const shots = [];
  const stepMs = opts.duration / (opts.frames - 1);
  const start = performance.now();

  for (let i = 0; i < opts.frames; i++) {
    const targetMs = Math.round(i * stepMs);
    const remaining = targetMs - (performance.now() - start);
    if (remaining > 4) await sleep(remaining);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    shots.push({ ms: targetMs, dataUrl: `data:image/png;base64,${data}` });
  }
  return shots;
}

async function stitchContactSheet(cdp, normalShots, reducedShots, opts) {
  const thumbW = 220;
  const thumbH = Math.round((opts.height / opts.width) * thumbW);
  const cols = opts.frames;
  const pad = 16;
  const gap = 10;
  const sheetW = pad * 2 + cols * thumbW + (cols - 1) * gap;
  const sheetH = pad * 2 + 34 + thumbH + 22 + 34 + thumbH + 22 + 12;

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0f1115; color: #e6e8ee; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; padding: ${pad}px; width: ${sheetW}px; overflow: hidden; }
  .row-title { font-size: 13px; font-weight: 600; margin-bottom: 8px; display: flex; justify-content: space-between; color: #f3f5f8; }
  .row-title span { font-weight: 400; color: #9aa3b2; font-size: 11px; }
  .grid { display: grid; grid-template-columns: repeat(${cols}, ${thumbW}px); gap: ${gap}px; margin-bottom: 18px; }
  .cell { background: #181c24; border: 1px solid #2b3140; border-radius: 6px; overflow: hidden; }
  .cell img { display: block; width: ${thumbW}px; height: ${thumbH}px; object-fit: cover; }
  .lbl { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11px; color: #9aa3b2; padding: 3px 6px; text-align: center; }
</style></head><body>
  <div class="row-title">Default Motion (prefers-reduced-motion: no-preference) <span>${opts.duration}ms &middot; ${opts.frames} frames</span></div>
  <div class="grid">${normalShots.map((s, i) => `<div class="cell"><img src="${s.dataUrl}"/><div class="lbl">f${i} &middot; ${s.ms}ms</div></div>`).join("")}</div>
  <div class="row-title">Reduced Motion (prefers-reduced-motion: reduce) <span>Verify zero spatial travel &amp; readable state</span></div>
  <div class="grid">${reducedShots.map((s, i) => `<div class="cell"><img src="${s.dataUrl}"/><div class="lbl">f${i} &middot; ${s.ms}ms</div></div>`).join("")}</div>
</body></html>`;

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: sheetW,
    height: sheetH,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await cdp.send("Page.setDocumentContent", {
    frameId: (await cdp.send("Page.getFrameTree")).frameTree.frame.id,
    html,
  });
  await sleep(120);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
  fs.writeFileSync(opts.out, Buffer.from(data, "base64"));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.target) {
    console.log("Usage: node capture-frames.mjs <url-or-html-file> [--out filmstrip.png] [--duration 600] [--frames 6] [--trigger '.btn']");
    process.exit(2);
  }
  if (typeof WebSocket === "undefined") {
    console.error("Node >= 22 (with built-in WebSocket) is required.");
    process.exit(1);
  }

  const chromePath = findChrome(opts.chrome);
  if (!chromePath) {
    console.error("No Chrome/Chromium binary found. Pass --chrome <path> or install Playwright Chromium.");
    process.exit(1);
  }

  const url = /^https?:\/\//i.test(opts.target)
    ? opts.target
    : pathToFileURL(path.resolve(opts.target)).href;

  const browser = await launchChrome(chromePath, opts.width, opts.height);
  const cdp = new CDPClient(browser.wsUrl);
  try {
    await cdp.send("Page.enable");
    const normalShots = await captureRow(cdp, url, opts, false);
    const reducedShots = await captureRow(cdp, url, opts, true);
    await stitchContactSheet(cdp, normalShots, reducedShots, opts);
    console.log(`Captured ${opts.frames * 2} frames -> ${path.resolve(opts.out)}`);
  } finally {
    cdp.close();
    browser.cleanup();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
