#!/usr/bin/env node
/**
 * Steps a web animation frame by frame, then writes a contact sheet and a motion trace.
 * No npm dependencies. Needs Node 22+ and Chrome or Chromium.
 *
 * Time is virtual: the page's clock, timers, requestAnimationFrame, CSS animations,
 * transitions and WAAPI all advance together in 1/60 s steps. A 70 ms press is captured
 * as reliably as a 2 s sequence, and two runs give the same frames.
 *
 *   node capture-frames.mjs <url-or-html-file> [options]
 *
 *   --do "<action>"     Repeatable, run in order: click:SEL  hover:SEL  focus:SEL
 *                       press:KEY  scroll:Y  wait:MS   (capture starts at the last action;
 *                       with none, capture starts at page load)
 *   --duration 800      Milliseconds to record        --frames 8     Images per row
 *   --at 0,80,160       Exact times instead of even spacing
 *   --clip SEL          Crop to one element           --pad 24       Space around the crop
 *   --width 800 --height 600                          --out motion.png
 *   --trace SEL         Element(s) to measure (default: whatever moves most)
 *   --json FILE         Full per-frame measurements   --no-reduced   Skip the second row
 *   --chrome PATH       Browser binary                --chrome-arg X Extra flag (repeatable)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const STEP = 1000 / 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };

function parseArgs(argv) {
  const o = { target: null, actions: [], duration: 800, frames: 8, at: null, clip: null, pad: 24, width: 800, height: 600, out: "motion.png", trace: null, json: null, reduced: true, chrome: process.env.CHROME_PATH, chromeArgs: [] };
  const num = { "--duration": "duration", "--frames": "frames", "--pad": "pad", "--width": "width", "--height": "height" };
  const str = { "--clip": "clip", "--out": "out", "--trace": "trace", "--json": "json", "--chrome": "chrome" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") return { help: true };
    if (a === "--no-reduced") { o.reduced = false; continue; }
    if (!a.startsWith("--")) { o.target ??= a; continue; }
    const v = argv[++i];
    if (v === undefined) die(`${a} needs a value.`, 2);
    if (num[a]) {
      o[num[a]] = Number(v);
      if (!Number.isFinite(o[num[a]]) || o[num[a]] < 0) die(`${a} needs a number, got "${v}".`, 2);
    } else if (str[a]) o[str[a]] = v;
    else if (a === "--do") o.actions.push(v);
    else if (a === "--trigger") o.actions.push(`click:${v}`);
    else if (a === "--chrome-arg") o.chromeArgs.push(v);
    else if (a === "--at") o.at = v.split(",").map(Number).filter((n) => n >= 0).sort((x, y) => x - y);
    else die(`Unknown option ${a}. Run with --help.`, 2);
  }
  o.frames = Math.min(16, Math.max(2, o.frames));
  return o;
}

function findChrome(explicit) {
  if (explicit) return fs.existsSync(explicit) ? explicit : null;
  const list = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome", "/usr/local/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const root of [path.join(os.homedir(), "Library/Caches/ms-playwright"), path.join(os.homedir(), ".cache/ms-playwright")]) {
    if (!fs.existsSync(root)) continue;
    for (const d of fs.readdirSync(root).filter((n) => n.startsWith("chromium")).sort().reverse()) {
      for (const sub of fs.readdirSync(path.join(root, d))) {
        const base = path.join(root, d, sub);
        list.push(path.join(base, "chrome"), path.join(base, "chrome-headless-shell"), path.join(base, "Chromium.app/Contents/MacOS/Chromium"), path.join(base, "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"));
      }
    }
  }
  return list.find((p) => fs.existsSync(p)) ?? null;
}

// Runs in the page before any of its own scripts.
function installClock() {
  const real = { raf: window.requestAnimationFrame.bind(window), timeout: window.setTimeout.bind(window) };
  const epoch = Date.now();
  const NativeDate = Date;
  let now = 0, nextId = 1;
  let frames = new Map();
  const timers = new Map();
  const started = new WeakMap();
  const done = new WeakSet();
  const call = (fn, ...args) => { try { typeof fn === "function" ? fn(...args) : (0, eval)(String(fn)); } catch (e) { real.timeout(() => { throw e; }); } };

  performance.now = () => now;
  window.Date = class extends NativeDate {
    constructor(...a) { a.length ? super(...a) : super(epoch + now); }
    static now() { return epoch + now; }
  };
  window.requestAnimationFrame = (fn) => { frames.set(nextId, fn); return nextId++; };
  window.cancelAnimationFrame = (id) => { frames.delete(id); };
  const add = (repeat) => (fn, ms = 0, ...args) => {
    const every = Math.max(repeat ? 1 : 0, Number(ms) || 0);
    timers.set(nextId, { fn, args, at: now + every, every: repeat ? every : null });
    return nextId++;
  };
  window.setTimeout = add(false);
  window.setInterval = add(true);
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };

  const syncAnimations = () => {
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline || done.has(a)) continue; // scroll timelines follow scroll
      if (!started.has(a)) {
        if (a.playState === "paused") continue; // paused by the page on purpose
        const t0 = Number(a.currentTime) || 0;
        started.set(a, { at: now, from: t0 < 500 ? 0 : t0 }); // under 500 ms is real time that slipped by before we caught it
        a.pause();
      }
      const s = started.get(a);
      if (a.playState === "running") a.pause();
      const t = s.from + (now - s.at) * (a.playbackRate || 1);
      const end = a.effect?.getComputedTiming().endTime ?? Infinity;
      if (t >= end && a.playbackRate > 0) { done.add(a); a.finish(); } else a.currentTime = Math.max(0, t);
    }
  };
  // Give promises, React's scheduler and observers a real turn between virtual steps.
  const settle = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => real.timeout(r, 0); c.port2.postMessage(0); });

  window.__motion = {
    get now() { return now; },
    async advance(ms) {
      const end = now + ms;
      while (now < end - 0.001) {
        now = Math.min(end, now + 1000 / 60);
        for (let guard = 0; guard < 1000; guard++) {
          const due = [...timers].filter(([, t]) => t.at <= now + 0.001).sort((a, b) => a[1].at - b[1].at)[0];
          if (!due) break;
          const [id, t] = due;
          t.every === null ? timers.delete(id) : (t.at += t.every);
          call(t.fn, ...t.args);
        }
        const batch = frames; frames = new Map();
        for (const fn of batch.values()) call(fn, now);
        syncAnimations();
        await settle();
        syncAnimations();
      }
    },
    async sync() { await settle(); syncAnimations(); },
    paint: () => new Promise((r) => real.raf(() => real.raf(r))),
    measure(selector) {
      const all = selector ? document.querySelectorAll(selector) : document.querySelectorAll("body *");
      const out = [];
      for (const el of all) {
        if (out.length >= 1500) break;
        if (["SCRIPT", "STYLE", "DEFS", "META", "LINK", "TITLE"].includes(el.tagName.toUpperCase())) continue;
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        el.__mid ??= nextId++;
        const cls = typeof el.className === "string" ? el.className : el.getAttribute("class") || "";
        const label = el.tagName.toLowerCase() + (el.id ? `#${el.id}` : cls.trim() ? `.${cls.trim().split(/\s+/)[0]}` : "");
        const hidden = cs.visibility === "hidden" || cs.display === "none" || (!r.width && !r.height);
        const m = cs.transform === "none" ? null : new DOMMatrix(cs.transform);
        out.push({ id: el.__mid, label, depth: (() => { let d = 0, p = el; while ((p = p.parentElement)) d++; return d; })(), x: r.x + r.width / 2, y: r.y + r.height / 2, bottom: r.bottom, w: r.width, h: r.height, o: hidden ? 0 : Number(cs.opacity), rot: m ? (Math.atan2(m.b, m.a) * 180) / Math.PI : 0 });
      }
      return out;
    },
  };
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0; this.waiting = new Map(); this.handlers = new Map(); this.errors = [];
    this.ready = new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = () => no(new Error("Could not connect to Chrome.")); });
    this.ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { const p = this.waiting.get(m.id); this.waiting.delete(m.id); m.error ? p?.no(new Error(m.error.message)) : p?.ok(m.result); }
      else { if (m.method === "Runtime.exceptionThrown") this.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); this.handlers.get(m.method)?.(); }
    };
  }
  async send(method, params = {}) { await this.ready; const id = ++this.id; return new Promise((ok, no) => { this.waiting.set(id, { ok, no }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  once(method, ms) { return new Promise((ok, no) => { const t = setTimeout(() => no(new Error(`Page did not finish loading in ${ms / 1000} s.`)), ms); this.handlers.set(method, () => { clearTimeout(t); this.handlers.delete(method); ok(); }); }); }
  async run(expression) {
    const r = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
}

async function launch(bin, o) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "motion-"));
  const root = process.getuid?.() === 0;
  const proc = spawn(bin, ["--headless=new", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--force-color-profile=srgb", ...(root ? ["--no-sandbox"] : []), ...o.chromeArgs, `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const close = async () => {
    const gone = new Promise((r) => proc.once("exit", r));
    if (proc.exitCode === null) { proc.kill(); await Promise.race([gone, sleep(1500)]); if (proc.exitCode === null) proc.kill("SIGKILL"); }
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  };
  try {
    const port = await new Promise((ok, no) => {
      let log = "";
      const t = setTimeout(() => no(new Error(`Chrome did not start in 30 s.\n${log}`)), 30000);
      proc.stderr.on("data", (c) => { log += c; const m = log.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/); if (m) { clearTimeout(t); ok(m[1]); } });
      proc.once("exit", (c) => { clearTimeout(t); no(new Error(`Chrome exited (${c}).\n${log}`)); });
    });
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    return { cdp: new CDP(pages.find((p) => p.type === "page").webSocketDebuggerUrl), close };
  } catch (e) { await close(); throw e; }
}

async function act(cdp, action) {
  const i = action.indexOf(":");
  const kind = action.slice(0, i), arg = action.slice(i + 1);
  if (kind === "wait") return cdp.run(`__motion.advance(${Number(arg)})`);
  if (kind === "scroll") { await cdp.run(`(scrollTo({ top: ${Number(arg)}, behavior: "instant" }), __motion.paint())`); return cdp.run("__motion.sync()"); }
  if (kind === "press") {
    const code = { Enter: 13, Escape: 27, Tab: 9, " ": 32, Space: 32, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 }[arg];
    const key = arg === "Space" ? " " : arg;
    const p = { key, code: arg, windowsVirtualKeyCode: code ?? key.toUpperCase().charCodeAt(0) };
    await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", ...p, ...(key === "Enter" ? { text: "\r" } : key.length === 1 ? { text: key } : {}) });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...p });
    return cdp.run("__motion.sync()");
  }
  if (!["click", "hover", "focus"].includes(kind)) throw new Error(`Unknown action "${action}". Use click, hover, focus, press, scroll or wait.`);
  const pt = await cdp.run(`(() => { const e = document.querySelector(${JSON.stringify(arg)}); if (!e) return null; e.scrollIntoView({ block: "nearest", behavior: "instant" }); if (${kind === "focus"}) e.focus({ focusVisible: true }); const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, blocked: hit && !e.contains(hit) && !hit.contains(e) ? hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : hit.classList[0] ? '.' + hit.classList[0] : '') : null }; })()`);
  if (pt?.blocked && kind !== "focus") console.log(`NOTE: ${pt.blocked} covers ${arg}, so the ${kind} landed on that instead.`);
  if (pt) delete pt.blocked;
  if (!pt) throw new Error(`${kind}: no element matches ${arg}`);
  if (kind !== "focus") await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...pt });
  if (kind === "click") {
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", ...pt, button: "left", clickCount: 1 });
    await cdp.run("__motion.sync()");
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...pt, button: "left", clickCount: 1 });
  }
  return cdp.run("__motion.sync()");
}

async function record(cdp, url, o, reduced) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: o.width, height: o.height, deviceScaleFactor: 2, mobile: false });
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
  await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
  const loaded = cdp.once("Page.loadEventFired", 30000);
  loaded.catch(() => {});
  const nav = await cdp.send("Page.navigate", { url });
  if (nav.errorText) throw new Error(`Could not open ${url}: ${nav.errorText}`);
  await loaded;
  await cdp.run("document.fonts.ready.then(() => __motion.sync())");
  if (o.actions.length) await cdp.run("__motion.advance(1000)"); // let load-in motion finish first
  for (const a of o.actions) await act(cdp, a);

  const times = o.at ?? Array.from({ length: o.frames }, (_, i) => (i * o.duration) / (o.frames - 1));
  const end = Math.max(times.at(-1), o.at ? 0 : o.duration);
  let clip;
  if (o.clip) {
    const r = await cdp.run(`(() => { const e = document.querySelector(${JSON.stringify(o.clip)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
    if (!r) throw new Error(`--clip: no element matches ${o.clip}`);
    const x = Math.max(0, r.x - o.pad), y = Math.max(0, r.y - o.pad);
    clip = { x, y, width: r.x + r.width + o.pad - x, height: r.y + r.height + o.pad - y, scale: 1 };
  }
  const shots = [], trace = [];
  const selector = o.trace ? JSON.stringify(o.trace) : "null";
  let t = 0, next = 0;
  for (;;) {
    trace.push({ t: Math.round(t), els: await cdp.run(`__motion.measure(${selector})`) });
    while (next < times.length && times[next] <= t + STEP / 2) {
      await cdp.run("__motion.paint()");
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png", ...(clip ? { clip, captureBeyondViewport: true } : {}) });
      shots.push({ t: Math.round(t), data }); next++;
    }
    if (t >= end - 0.5) break;
    await cdp.run(`__motion.advance(${STEP})`);
    t += STEP;
  }
  return { shots, trace, aspect: clip ? clip.height / clip.width : o.height / o.width };
}

/** Per-element summary: how far, how long, how fast, and anything suspicious. */
function summarize(trace) {
  const tracks = new Map();
  for (const f of trace) for (const e of f.els) {
    if (!tracks.has(e.id)) tracks.set(e.id, { label: e.label, depth: e.depth, p: [] });
    tracks.get(e.id).p.push({ t: f.t, ...e });
  }
  const rows = [];
  for (const { label, depth, p } of tracks.values()) {
    const seen = p.filter((s) => s.o > 0.01 && s.w > 0);
    if (seen.length < 2) continue;
    const range = (k) => Math.max(...seen.map((s) => s[k])) - Math.min(...seen.map((s) => s[k]));
    const dx = range("x"), dy = range("bottom"), dw = range("w"), dh = range("h"), rot = range("rot");
    const dop = Math.max(...p.map((s) => s.o)) - Math.min(...p.map((s) => s.o));
    const travel = Math.hypot(dx, dy);
    if (travel < 0.5 && dw < 0.5 && dh < 0.5 && dop < 0.02 && rot < 0.5) continue;
    const speed = p.slice(1).map((s, i) => ({ t: s.t, v: Math.hypot(s.x - p[i].x, s.bottom - p[i].bottom) + Math.abs(s.w - p[i].w) / 2 + Math.abs(s.h - p[i].h) / 2 + Math.abs(s.o - p[i].o) * 20 + Math.abs(s.rot - p[i].rot) / 4 }));
    const moving = speed.filter((s) => s.v > 0.05);
    if (!moving.length) continue;
    const first = moving[0].t - STEP, last = moving.at(-1).t;
    const peak = moving.reduce((a, b) => (b.v > a.v ? b : a));
    const notes = [];
    const spatial = p.slice(1).map((s, i) => Math.hypot(s.x - p[i].x, s.bottom - p[i].bottom)).filter((v) => v > 0.05);
    if (travel > 12 && spatial.length > 5) {
      const mean = spatial.reduce((a, b) => a + b) / spatial.length;
      if (Math.sqrt(spatial.reduce((a, b) => a + (b - mean) ** 2, 0) / spatial.length) / mean < 0.08) notes.push("constant speed");
    }
    if (last >= p.at(-1).t - 1) notes.push("still moving at the end of the recording");
    // A near stop partway through a one-way move reads as a hitch.
    if (dy > 24) {
      const top = Math.min(...p.map((s) => s.bottom)), floor = Math.max(...p.map((s) => s.bottom));
      for (let i = 2; i < p.length - 1; i++) {
        const a = p[i - 1].bottom - p[i - 2].bottom, b = p[i].bottom - p[i - 1].bottom, c = p[i + 1].bottom - p[i].bottom;
        // Slows to almost nothing, then speeds up again in the same direction, away from both ends.
        const mid = p[i].bottom > top + dy * 0.12 && p[i].bottom < floor - dy * 0.04;
        const near = p.slice(Math.max(0, i - 6), i + 7).map((s, j, w) => (j ? s.bottom - w[j - 1].bottom : 0)).slice(1);
        const oneWay = near.every((v) => v >= -0.05) || near.every((v) => v <= 0.05);
        if (mid && oneWay && Math.abs(b) < 0.25 * Math.max(...near.map(Math.abs)) && Math.abs(a) >= Math.abs(b) && Math.abs(c) >= Math.abs(b) && Math.max(...near.map(Math.abs)) > dy * 0.02) { notes.push(`near stop mid-move at ${p[i].t} ms`); break; }
      }
    }
    rows.push({ label, depth, travel, dx, dy, scale: [Math.min(...seen.map((s) => s.w)), Math.max(...seen.map((s) => s.w)), Math.min(...seen.map((s) => s.h)), Math.max(...seen.map((s) => s.h))], rot, opacity: [p[0].o, p.at(-1).o], start: Math.max(0, Math.round(first)), end: last, peakAt: peak.t, notes, weight: travel + dw + dh + dop * 40 + rot });
  }
  return rows.sort((a, b) => b.weight - a.weight || a.depth - b.depth);
}

function printTrace(title, rows, limit = 10) {
  console.log(`\n${title}`);
  if (!rows.length) return console.log("  Nothing moved.");
  // Children carried along by a parent repeat its numbers; show each distinct motion once.
  const seen = new Set(), shown = [];
  for (const r of rows) {
    const key = [r.dx, r.dy, r.start, r.end].map((n) => Math.round(n)).join();
    if (!seen.has(key)) { seen.add(key); shown.push(r); }
  }
  const n = (v) => String(Math.round(v * 10) / 10);
  for (const r of shown.slice(0, limit)) {
    const bits = [`${r.start}-${r.end} ms`, `peak speed ${r.peakAt} ms`];
    if (r.travel >= 0.5) bits.push(`moves x ${n(r.dx)} y ${n(r.dy)} px`);
    const [w0, w1, h0, h1] = r.scale;
    if (w1 - w0 >= 0.5 || h1 - h0 >= 0.5) bits.push(`size ${n(w0)}-${n(w1)} x ${n(h0)}-${n(h1)}`);
    if (r.rot >= 0.5) bits.push(`turns ${n(r.rot)} deg`);
    if (Math.abs(r.opacity[0] - r.opacity[1]) > 0.02) bits.push(`opacity ${n(r.opacity[0])} to ${n(r.opacity[1])}`);
    console.log(`  ${r.label.padEnd(22)} ${bits.join(" | ")}${r.notes.length ? `\n${" ".repeat(25)}CHECK: ${r.notes.join("; ")}` : ""}`);
  }
  if (shown.length > limit) console.log(`  ...and ${shown.length - limit} more (use --json for all)`);
}

async function sheet(cdp, rows, aspect, out) {
  const cols = Math.min(rows[0].shots.length, 8);
  const w = aspect > 1.2 ? 190 : 250, h = Math.round(w * aspect), lines = rows.reduce((n, r) => n + Math.ceil(r.shots.length / cols), 0);
  const W = 32 + cols * w + (cols - 1) * 8, H = 24 + rows.length * 30 + lines * (h + 30);
  const cell = (s) => `<figure><img src="data:image/png;base64,${s.data}"><figcaption>${s.t} ms</figcaption></figure>`;
  const html = `<!doctype html><style>*{margin:0;box-sizing:border-box}body{background:#111;color:#ddd;font:12px system-ui;padding:12px 16px;width:${W}px}h2{font-size:13px;height:30px;line-height:30px}div{display:grid;grid-template-columns:repeat(${cols},${w}px);gap:0 8px}figure{height:${h + 30}px}img{display:block;width:${w}px;height:${h}px;outline:1px solid #333}figcaption{line-height:22px;text-align:center;color:#aaa}</style>${rows.map((r) => `<h2>${r.title}</h2><div>${r.shots.map(cell).join("")}</div>`).join("")}`;
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1.5, mobile: false });
  await cdp.send("Page.navigate", { url: "about:blank" });
  await cdp.send("Page.setDocumentContent", { frameId: (await cdp.send("Page.getFrameTree")).frameTree.frame.id, html });
  await cdp.run("Promise.all([...document.images].map((i) => i.decode())).then(() => __motion.paint())");
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, Buffer.from(data, "base64"));
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.target) {
    console.log(fs.readFileSync(new URL(import.meta.url), "utf8").match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, "").trim());
    process.exit(o.help ? 0 : 2);
  }
  if (typeof WebSocket === "undefined") die("Node 22 or newer is required.");
  const isUrl = /^[a-z]+:\/\//i.test(o.target);
  if (!isUrl && !fs.existsSync(o.target)) die(`File not found: ${o.target}`);
  const bin = findChrome(o.chrome);
  if (!bin) die("Chrome or Chromium not found. Pass --chrome PATH or set CHROME_PATH.");
  const url = isUrl ? o.target : pathToFileURL(path.resolve(o.target)).href;

  const { cdp, close } = await launch(bin, o);
  try {
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${installClock})()` });
    const normal = await record(cdp, url, o, false);
    const reduced = o.reduced ? await record(cdp, url, o, true) : null;
    const a = summarize(normal.trace), b = reduced && summarize(reduced.trace);
    printTrace("Motion", a);
    if (b) printTrace("Reduced motion", b);
    if (cdp.errors.length) console.log(`\nPage errors:\n  ${[...new Set(cdp.errors)].join("\n  ")}`);
    if (o.json) fs.writeFileSync(o.json, JSON.stringify({ normal: { summary: a, frames: normal.trace }, reduced: b && { summary: b, frames: reduced.trace } }));
    await sheet(cdp, [{ title: "Motion", shots: normal.shots }, ...(reduced ? [{ title: "Reduced motion", shots: reduced.shots }] : [])], normal.aspect, o.out);
    console.log(`\nContact sheet: ${path.resolve(o.out)}`);
  } finally {
    cdp.ws.close();
    await close();
  }
}

main().catch((e) => die(e.message));
