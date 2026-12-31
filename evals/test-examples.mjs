#!/usr/bin/env node
// Compiles or runs the code in v2/skills. Setup once: cd evals && npm install
// Anything this machine cannot check is listed at the end, never counted as passing.
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import vm from "node:vm";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const skills = path.join(here, "../v2/skills");
const work = fs.mkdtempSync(path.join(here, ".work-")); // inside evals so node_modules resolves; unique so two runs can overlap
fs.mkdirSync(work, { recursive: true });

const blocks = [];
for (const rel of fs.readdirSync(skills, { recursive: true }).filter((f) => f.endsWith(".md"))) {
  const text = fs.readFileSync(path.join(skills, rel), "utf8");
  for (const m of text.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)) blocks.push({ rel, line: text.slice(0, m.index).split("\n").length + 1, lang: m[1], code: m[2] });
}
const of = (...langs) => blocks.filter((b) => langs.includes(b.lang));
const file = (name) => blocks.filter((b) => b.rel.endsWith(name));
const tagged = (tag) => blocks.find((b) => b.code.startsWith(tag)) ?? assert.fail(`no example starts with ${tag}`);
const at = (b) => `${b.rel}:${b.line}`;

let failed = 0;
const skipped = [];
async function test(name, fn) {
  try {
    const note = await fn();
    note?.skip ? skipped.push(`${name}: ${note.skip}`) : console.log(`PASS  ${name}${note ? ` (${note})` : ""}`);
  } catch (e) { failed++; console.error(`FAIL  ${name}\n      ${String(e.stdout || "").trim() || e.message}`.slice(0, 3000)); }
}

const capture = async (page, ...args) => {
  const src = page.endsWith(".html") && fs.existsSync(page) ? page : (() => { const p = path.join(work, `p${Math.random().toString(36).slice(2)}.html`); fs.writeFileSync(p, `<!doctype html><meta charset=utf-8>${page}`); return p; })();
  const json = `${src.startsWith(work) ? src : path.join(work, path.basename(src))}.${Math.random().toString(36).slice(2)}.json`;
  const { stdout } = await run(process.execPath, [path.join(skills, "motion-audit/scripts/capture-frames.mjs"), src, "--frames", "2", "--out", `${json}.png`, "--json", json, ...args], { maxBuffer: 1e8 });
  assert.ok(!/Page errors|^NOTE/m.test(stdout), stdout);
  return JSON.parse(fs.readFileSync(json));
};
const css = (name) => file(name).filter((b) => b.lang === "css").map((b) => b.code).join("\n");
const track = (rec, key) => rec.frames.map((f) => f.els[0]?.[key]);

const typescript = () => test("TypeScript and React examples compile against the real packages", async () => {
  const list = of("tsx", "ts").filter((b) => !b.code.includes("player.step")); // the loop fragment runs below
  list.forEach((b, i) => fs.writeFileSync(path.join(work, `ex${i}.${b.lang}`), `// ${at(b)}\n${b.code}${/^(import|export)\b/m.test(b.code) ? "" : "\nexport {};"}`));
  fs.writeFileSync(path.join(work, "globals.d.ts"), 'import type * as R from "react"; declare global { namespace React { export type FC<P = {}> = R.FC<P>; export type ReactNode = R.ReactNode } }');
  fs.writeFileSync(path.join(work, "tsconfig.json"), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, jsx: "react-jsx", module: "esnext", moduleResolution: "bundler", target: "es2022", lib: ["es2023", "dom", "dom.iterable"], skipLibCheck: true, types: ["react"], customConditions: ["react-native"] }, include: ["*.ts", "*.tsx"] }));
  await run(process.execPath, [path.join(here, "node_modules/typescript/bin/tsc"), "-p", work]);
  return `${list.length} examples`;
});

const stylesheets = () => test("CSS parses", async () => {
  const { transform } = await import("lightningcss");
  for (const b of of("css")) { const r = transform({ filename: at(b), code: Buffer.from(b.code), errorRecovery: false }); assert.equal(r.warnings.filter((w) => !/@theme/.test(w.message)).length, 0, `${at(b)} ${JSON.stringify(r.warnings)}`); }
  return `${of("css").length} examples`;
});

const tailwind = () => test("Tailwind theme and classes generate CSS", async () => {
  const { compile } = await import("@tailwindcss/node");
  const [theme] = file("tailwind-radix.md").filter((b) => b.lang === "css");
  const classes = ["ease-(--ease-out)", "transition-[transform,opacity]", "active:scale-[0.97]", "starting:opacity-0", "origin-(--radix-dropdown-menu-content-transform-origin)", "motion-safe:data-[state=open]:animate-menu-in", "motion-safe:data-[state=closed]:animate-menu-out"];
  const c = await compile(theme.code, { base: here, onDependency() {} });
  const base = c.build([]).length;
  for (const k of classes) { const one = await compile(theme.code, { base: here, onDependency() {} }); assert.ok(one.build([k]).length > base, `${k} makes no CSS`); }
});

const javascript = () => test("JavaScript examples parse", async () => {
  const { transform } = await import("esbuild");
  for (const b of of("js", "javascript")) if (!b.code.startsWith("// ae:")) await transform(b.code, { loader: "js" }).catch((e) => assert.fail(`${at(b)} ${e.message}`));
});

const swift = () => test("SwiftUI examples compile", async () => {
  if (process.platform !== "darwin") return { skip: "needs a Mac with Xcode" };
  const sdk = (() => { try { return execFileSync("xcrun", ["--sdk", "iphonesimulator", "--show-sdk-path"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } })();
  if (!sdk) return { skip: "needs Xcode with the iOS SDK" };
  const files = of("swift").map((b, i) => { const p = path.join(work, `ex${i}.swift`); fs.writeFileSync(p, `// ${at(b)}\n${b.code}`); return p; });
  await run("xcrun", ["swiftc", "-typecheck", "-sdk", sdk, "-target", "arm64-apple-ios18.0-simulator", ...files]).catch((e) => assert.fail(e.stderr));
  return `${files.length} examples`;
});

const blender = () => test("Blender example runs", async () => {
  const bin = [process.env.BLENDER, "/Applications/Blender.app/Contents/MacOS/Blender", "/usr/bin/blender"].find((p) => p && fs.existsSync(p));
  if (!bin) return { skip: "needs Blender" };
  const script = path.join(work, "blender.py");
  fs.writeFileSync(script, `${tagged("# test: blender").code}
obj = bpy.context.scene.objects.get("Cube") or bpy.context.object
bounce_drop(obj)
scene = bpy.context.scene
z, volume = [], []
for f in range(1, 26):
    scene.frame_set(f); z.append(obj.location.z); volume.append(obj.scale.x * obj.scale.y * obj.scale.z)
drops = [a - b for a, b in zip(z[:12], z[1:13])]
assert all(b > a for a, b in zip(drops, drops[1:])), drops
assert abs(z[12]) < 1e-4 and abs(z[24]) < 1e-4, z
assert all(abs(volume[f - 1] - 1) < 0.01 for f in (12, 15, 20, 25)), volume
print("BLENDER-OK", bpy.app.version_string)
`);
  const { stdout, stderr } = await run(bin, ["--background", "--factory-startup", "--python-exit-code", "1", "--python", script], { maxBuffer: 1e8 });
  const v = stdout.match(/BLENDER-OK (.*)/)?.[1];
  assert.ok(v, stdout + stderr);
  return `${v}; the 5.x branch is written from its documentation`;
});

const remotion = () => test("Remotion: motion is correct at every frame", async () => {
  const { build } = await import("esbuild");
  const src = of("tsx").filter((b) => b.rel.endsWith("remotion.md")).slice(0, 2).map((b, i) => { const p = path.join(work, `film${i}.tsx`); fs.writeFileSync(p, b.code); return p; });
  const entry = path.join(work, "film.tsx");
  fs.writeFileSync(entry, `import { renderToStaticMarkup } from "react-dom/server"; import * as R from "remotion"; import { Internals } from "remotion"; import { Title } from ${JSON.stringify(src[0])}; import { Drop } from ${JSON.stringify(src[1])};
    export const stub = (frame, C, props) => { globalThis.__frame = frame; return renderToStaticMarkup(<C {...props} />); }; export { Title, Drop };`);
  // The hooks are replaced with plain values; spring() and interpolate() are Remotion's own.
  const hooks = { name: "hooks", setup(b) { b.onResolve({ filter: /^remotion$/ }, (a) => (a.importer.endsWith("shim.js") ? undefined : { path: path.join(work, "shim.js") })); } };
  fs.writeFileSync(path.join(work, "shim.js"), `export { spring, interpolate, Easing, Internals } from "remotion"; import { createElement } from "react"; export const useCurrentFrame = () => globalThis.__frame; export const useVideoConfig = () => ({ fps: 30, durationInFrames: 90, width: 1920, height: 1080 }); export const AbsoluteFill = (p) => createElement("div", p);`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: path.join(work, "film.cjs"), jsx: "automatic", plugins: [hooks], logLevel: "error" });
  const { default: film } = await import(pathToFileURL(path.join(work, "film.cjs")));
  const y = [], sq = [];
  for (let f = 0; f < 90; f++) {
    film.stub(f, film.Title, { text: "Every single word lands softly here today" });
    const [, ty, sx, sy] = film.stub(f, film.Drop, { children: "x" }).match(/translateY\(([-\d.e]+)px\) scale\(([\d.]+), ([\d.]+)\)/).map(Number);
    y.push(ty); sq.push(sy); assert.ok(Math.abs(sx * sy - 1) < 1e-6, "volume");
  }
  const contact = Math.round(0.35 * 30), speed = y.slice(1, contact + 1).map((v, i) => v - y[i]);
  assert.ok(speed.every((v, i) => !i || v > speed[i - 1]), `slows before impact: ${speed}`);
  assert.ok(Math.min(...sq) < 0.8 && Math.abs(sq[89] - 1) < 0.01, "squashes, then settles");
});

const canvas = () => test("Game examples: same jump at any frame rate, and the camera returns", async () => {
  const { transform } = await import("esbuild");
  const load = async (tag) => { const { code } = await transform(tagged(tag).code, { loader: "ts" }); return import(`data:text/javascript,${encodeURIComponent(code)}`); };
  const { Jumper } = await load("// test: jump"), { Camera } = await load("// test: camera");
  const jump = (dt, release) => { const p = new Jumper(); p.press(); let top = 0, t = 0; do { p.step(dt); t += dt; top = Math.max(top, p.y); if (release && t > release) { p.release(); release = 0; } } while (p.y > 0 && t < 5); return { top, t, p }; };
  const a = jump(1 / 30), b = jump(1 / 240);
  assert.ok(Math.abs(b.top - 120) < 1, `height ${b.top}`); assert.ok(Math.abs(a.top - b.top) < 2 && Math.abs(a.t - b.t) < 0.05, "depends on frame rate");
  assert.ok(jump(1 / 120, 0.08).top < 75, "a short tap should jump lower");
  const early = new Jumper(); early.y = 5; early.vy = -200; early.sinceGround = 1; early.press(); for (let i = 0; i < 12; i++) early.step(1 / 120); assert.ok(early.vy > 0, "buffered jump");
  const c = new Camera(); c.kick(1, 0, 4); let peak = 0; for (let i = 0; i < 120; i++) { c.step(1 / 120); peak = Math.max(peak, c.x); } assert.ok(peak > 2 && peak < 6 && Math.abs(c.x) < 0.05, `kick ${peak}`);
});

const math = () => test("Gesture math matches the numbers in the text", async () => {
  const { transform } = await import("esbuild");
  const { code } = await transform(file("gestures-haptics.md").filter((b) => b.lang === "ts").map((b) => b.code).join("\n"), { loader: "ts" });
  const g = await import(`data:text/javascript,${encodeURIComponent(code)}`);
  assert.equal(Math.round(g.rubberBand(100, 800)), 51); assert.ok(g.rubberBand(1e9, 800) < 800); assert.equal(Math.round(g.project(0, 1000)), 499); assert.equal(Math.round(g.project(0, 1000, 0.99)), 99);
});

const aftereffects = () => test("After Effects expressions (simulated)", async () => {
  const expr = (tag, ctx) => vm.runInNewContext(tagged(`// ae: ${tag}`).code, { Math, thisComp: { frameDuration: 1 / 30, layer: ctx.layer }, add: (a, b) => (Array.isArray(a) ? a.map((v, i) => v + b[i]) : a + b), sub: (a, b) => a.map((v, i) => v - b[i]), mul: (a, s) => (Array.isArray(a) ? a.map((v) => v * s) : a * s), length: (v) => Math.hypot(...v), ...ctx });
  const keyed = (t, arriving) => ({ time: t, value: [100, 0], numKeys: 2, nearestKey: (x) => ({ index: x > 0.5 ? 2 : 1 }), key: (i) => ({ index: i, time: i - 1 }), velocityAtTime: () => arriving });
  assert.ok(expr("overshoot", keyed(1.1, [400, 0]))[0] > 105); assert.ok(Math.abs(expr("overshoot", keyed(3, [400, 0]))[0] - 100) < 0.1); assert.deepEqual([...expr("overshoot", keyed(1.1, [0, 0]))], [100, 0]);
  const s = expr("stretch", { value: [100, 100, 100], transform: { position: { velocity: [1200, 0] } } }); assert.ok(s[0] > 100 && Math.abs(s[0] * s[1] - 1e4) < 1e-6 && s[2] === 100);
  const rot = Object.assign(Object.create({ valueOf: () => 90 }), { valueAtTime: () => 60 }); assert.equal(expr("trail", { value: 5, time: 1, hasParent: true, parent: { transform: { rotation: rot } } }), -25);
  const p = { valueAtTime: (t) => [t * 100, 0] }; const leader = { index: 1, transform: { position: p } }; const out = expr("follow", { value: [500, 40], time: 1, index: 3, layer: () => leader }); assert.ok(out[0] > 580 && out[0] < 600 && out[1] === 40);
});

const character = () => test("Character jump: weight, volume, and overlap", async () => {
  const r = await capture(path.join(skills, "animation-principles/examples/character-jump.html"), "--do", "click:#go", "--duration", "1500", "--trace", "#lift", "--width", "520", "--height", "560");
  const y = track(r.normal, "bottom"), floor = y[0], top = Math.min(...y), peak = y.indexOf(top);
  const land = y.findIndex((v, i) => i > peak && v > floor - 1), fall = y.slice(peak, land - 1).map((v, i) => y[peak + i + 1] - v);
  assert.ok(floor - top > 80); assert.ok(fall.every((v, i) => !i || v >= fall[i - 1] - 0.3), `slows while falling: ${fall}`);
  assert.ok(r.normal.summary.every((s) => !s.notes.some((n) => n.startsWith("near stop"))));
  assert.equal(r.reduced.summary.length, 0, "reduced motion should not travel");
});

const cssJump = () => test("CSS jump: no stall in mid-air", async () => {
  const body = `<style>body{padding:200px}.body{width:80px;height:90px;background:coral}.w:not(.go) *{animation:none!important}${css("characters.md")}</style><div class=w><div class=lift><div class=body></div></div></div><button id=go onclick="document.querySelector('.w').classList.add('go')">go</button>`;
  const r = await capture(body, "--do", "click:#go", "--duration", "1000", "--trace", ".body");
  assert.ok(r.normal.summary[0].dy > 90); assert.deepEqual(r.normal.summary[0].notes, []); assert.equal(r.reduced.summary.length, 0);
});

const ui = `<style>:root{--button-hover:#eee}body{margin:0;padding:60px;font:16px system-ui}.menu{position:fixed;inset:300px auto auto 60px;margin:0;width:200px;height:180px;border:1px solid}.box{display:inline-block;width:24px;height:24px}${css("components.md")}</style>
<button class=button id=m popovertarget=menu>Menu</button><div class=menu id=menu popover>Items</div>
<button id=d onclick="document.querySelector('dialog').showModal()">Dialog</button><dialog class=dialog><button id=x onclick="this.closest('dialog').close()">Close</button></dialog>
<button id=f onclick="document.querySelector('.fold').toggleAttribute('data-open')">Fold</button><div class=fold><div><p style="margin:0;height:140px">Text</p></div></div>
<label id=c><input type=checkbox><span class=box><svg viewBox="0 0 24 24"><path class=tick pathLength=1 d="M5 12l5 5 9-10" stroke=red fill=none /></svg></span></label>
<ul id=list style="padding:0"><li id=a>a</li><li id=b>b</li></ul><button id=r onclick="removeAndClose(list,a)">Remove</button><script>${file("components.md").filter((b) => b.lang === "js").map((b) => b.code).join("\n")}</script>`;
const js_ = (name, fn) => file(name).find((b) => b.lang === "js" && b.code.includes(`function ${fn}`)).code;
const components = [
  test_("menu opens from its corner, then rests at full size", async () => { const r = await capture(ui, "--do", "click:#m", "--duration", "300", "--trace", "#menu"); const w = track(r.normal, "w"), o = track(r.normal, "o"); assert.ok(o[0] < 0.2 && o.at(-1) === 1 && w[1] < w.at(-1) - 1, `${o} ${w}`); assert.ok(new Set(track(r.reduced, "w").slice(1)).size === 1); }),
  test_("menu closes with an exit", async () => { const r = await capture(ui, "--do", "click:#m", "--do", "wait:500", "--do", "click:#m", "--duration", "250", "--trace", "#menu"); const o = track(r.normal, "o"); assert.ok(o.some((v) => v > 0.05 && v < 0.95) && o.at(-1) === 0, `${o}`); }),
  test_("dialog enters and leaves", async () => { const a = await capture(ui, "--do", "click:#d", "--duration", "350", "--trace", "dialog"), b = await capture(ui, "--do", "click:#d", "--do", "wait:500", "--do", "click:#x", "--duration", "300", "--trace", "dialog"); const i = track(a.normal, "o"), o = track(b.normal, "o"); assert.ok(i[0] < 0.2 && i.at(-1) === 1 && o.some((v) => v > 0.05 && v < 0.95) && o.at(-1) === 0, `${i} / ${o}`); }),
  test_("accordion reaches its real height both ways", async () => { const r = await capture(ui, "--do", "click:#f", "--duration", "350", "--trace", ".fold"); const h = track(r.normal, "h"); assert.ok(h[0] < 1 && h[4] > 5 && h[4] < 139 && Math.abs(h.at(-1) - 140) < 1, `${h}`); }),
  test_("check pops once and returns to size", async () => { const r = await capture(ui, "--do", "click:#c", "--duration", "400", "--trace", ".box"); const w = track(r.normal, "w"); assert.ok(Math.max(...w) > 25.5 && Math.abs(w.at(-1) - 24) < 0.1, `${w}`); }),
  test_("list closes the gap", async () => { const r = await capture(ui, "--do", "click:#r", "--duration", "350", "--trace", "#b"); const y = track(r.normal, "bottom"); assert.ok(y[0] - y.at(-1) > 10 && y.some((v) => v < y[0] - 2 && v > y.at(-1) + 2), `${y}`); assert.equal(r.reduced.summary.length, 0); }),
  test_("highlight glides between items and appears in place", async () => {
    const page = `<style>#g{position:relative;width:200px}#g button{position:relative;display:block;width:200px;height:40px;border:0;background:none}${css("components.md")}</style><div id=g><button id=i1>One</button><button id=i2>Two</button></div><script>${js_("components.md", "glideHighlight")};glideHighlight(document.querySelector("#g"),"button")</script>`;
    const [move, first] = await Promise.all([capture(page, "--do", "hover:#i1", "--do", "wait:300", "--do", "hover:#i2", "--duration", "250", "--trace", ".glow"), capture(page, "--do", "hover:#i2", "--duration", "150", "--trace", ".glow", "--no-reduced")]);
    const y = track(move.normal, "bottom"), f = track(first.normal, "bottom"), o = track(first.normal, "o"); assert.ok(Math.abs(y.at(-1) - y[0]) > 20 && y.some((v) => v > y[0] + 3 && v < y.at(-1) - 3), `glide ${y}`); assert.ok(new Set(f).size === 1 && o[0] < 0.3 && o.at(-1) === 1, `in place ${f} / ${o}`); assert.equal(new Set(track(move.reduced, "bottom")).size, 1);
  }),
  test_("deleted row closes, and comes back when undone, even halfway", async () => {
    const page = `<style>${css("components.md")}</style><button id=t onclick="document.querySelector('.row').toggleAttribute('data-gone')">x</button><div class=row><div><p style="margin:0;height:50px">Task</p></div></div>`;
    const go = (...a) => capture(page, ...a, "--duration", "400", "--trace", ".row");
    const [gone, back, half] = await Promise.all([go("--do", "click:#t"), go("--do", "click:#t", "--do", "wait:600", "--do", "click:#t"), go("--do", "click:#t", "--do", "wait:120", "--do", "click:#t")]);
    for (const mode of ["normal", "reduced"]) { const e = (r) => r[mode].frames.at(-1).els[0]; assert.ok(!e(gone) || e(gone).h < 1 || e(gone).o === 0, `${mode} closes`); for (const r of [back, half]) assert.ok(e(r).h === 50 && e(r).o === 1, `${mode} returns: ${JSON.stringify(e(r))}`); }
    assert.ok(track(half.normal, "h")[0] > 1, "reverses from where it is");
  }),
  test_("sending to sent never goes blank or changes height", async () => {
    const page = `<style>${css("components.md")}</style><button id=s onclick="document.querySelector('.swap').toggleAttribute('data-done')">Go</button><div class=swap><h2 class=before>Sending</h2><h2 class=after>Sent</h2></div>`;
    const r = await capture(page, "--do", "click:#s", "--duration", "250", "--trace", ".swap, .before, .after", "--no-reduced"); const n = r.normal.frames.map((f) => f.els);
    for (const e of n) assert.ok(e[1].o + e[2].o > 0.9, `blank: ${e[1].o} ${e[2].o}`); assert.equal(new Set(n.map((e) => e[0].h)).size, 1); assert.ok(n[0][1].o > 0.8 && n.at(-1)[2].o === 1);
  }),
];
function test_(name, fn) { return () => test(`Components: ${name}`, fn); }

const scroll = () => test("Scroll: reveal once, progress, and parallax with no gap", async () => {
  const js = file("scroll.md").find((b) => b.lang === "js").code;
  const page = `<style>body{margin:0}.frame{height:300px;margin-top:900px}${css("scroll.md")}</style><div class=progress></div><div class=frame><img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"></div><p data-reveal id=p>Hi</p><div style="height:2000px"></div><script>${js}</script>`;
  const r = await capture(page, "--do", "scroll:900", "--duration", "600", "--trace", "#p"); const o = track(r.normal, "o"); assert.ok(o[0] < 0.3 && o.at(-1) === 1, `${o}`); assert.equal(track(r.reduced, "o")[0], 1);
  for (const pair of [[500, 750], [1000, 1150]]) await Promise.all(pair.map(async (y) => { const [b, a] = (await capture(page, "--do", `scroll:${y}`, "--at", "0", "--trace", ".frame, .frame img", "--no-reduced")).normal.frames[0].els; assert.ok(a.h > b.h && a.bottom >= b.bottom - 0.5 && a.bottom - a.h <= b.bottom - b.h + 0.5, `gap at scroll ${y}`); }));
  const w = await Promise.all([0, 1300].map((y) => capture(page, "--do", `scroll:${y}`, "--at", "0", "--trace", ".progress", "--no-reduced"))); assert.ok(w[0].normal.frames[0].els[0].w < 1 && w[1].normal.frames[0].els[0].w > 200);
});

const motion = () => test("Motion: child follows parent hover; removed item exits and the gap closes", async () => {
  const { build } = await import("esbuild");
  const ex = file("motion-react.md").filter((b) => b.lang === "tsx"); const pick = (n) => { const b = ex.find((b) => b.code.includes(n)); const p = path.join(work, `${n}.tsx`); fs.writeFileSync(p, b.code); return JSON.stringify(p); };
  const entry = path.join(work, "motion-entry.tsx");
  fs.writeFileSync(entry, `import { useState } from "react"; import { createRoot } from "react-dom/client"; import { NextButton } from ${pick("NextButton")}; import { Notes } from ${pick("Notes")}; import { Tabs } from ${pick("Tabs")};
  function App() { const [n, set] = useState([{ id: "a", text: "a" }, { id: "b", text: "b" }]); const [t, setT] = useState("One"); return <><NextButton /><Tabs items={["One", "Two two"]} value={t} onChange={setT} /><Notes notes={n} onRemove={(id) => set(n.filter((x) => x.id !== id))} /></>; }
  createRoot(document.getElementById("root")!).render(<App />);`);
  await build({ entryPoints: [entry], bundle: true, format: "iife", outfile: path.join(work, "motion.js"), jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
  const page = `<body style="padding:40px"><div id=root></div><script src="${pathToFileURL(path.join(work, "motion.js"))}"></script>`;
  const [h, l, t] = await Promise.all([capture(page, "--do", "hover:#root > button", "--duration", "600", "--trace", "#root > button span"), capture(page, "--do", "click:li:first-child button", "--duration", "700", "--trace", "li:last-child"), capture(page, "--do", "click:[role=tab]:last-child", "--duration", "600", "--trace", ".marker")]);
  assert.ok(h.normal.summary[0]?.dx > 2, "arrow did not move"); assert.ok(l.normal.summary[0]?.dy > 10 && l.normal.summary[0].end > 100, "gap did not close smoothly"); assert.ok(t.normal.summary[0]?.dx > 10 && t.normal.summary[0].end > 100, "marker did not travel");
});

const audit = (code, ext = "css") => { const d = fs.mkdtempSync(path.join(work, "a")); fs.writeFileSync(path.join(d, `f.${ext}`), code); try { return JSON.parse(execFileSync(process.execPath, [path.join(skills, "motion-audit/scripts/audit-motion.mjs"), d, "--json"], { encoding: "utf8" })); } catch (e) { return JSON.parse(e.stdout); } };
const scanner = () => test("Code scanner: finds real problems, stays quiet on good code", async () => {
  const calm = "@media (prefers-reduced-motion: reduce) { * { transition: none } }";
  const bad = [
    ["transition-all", "a { transition:\n all .2s }"], ["slow-transition", "a { transition: opacity 1.2s }"], ["linear-movement", "a { transition: transform 200ms linear }"], ["layout-property", "@keyframes g { to { height: 9px } }"],
    ["removed-motion-path", "a { motion-path: none }"], ["missing-keyframes", "a { animation: 160ms ease-in both fade-out }"], ["timeline-reset", "a { animation-timeline: view(); animation: x linear }"], ["no-reduced-motion", "a { transition: transform 1ms }", ""],
    ["stops-at-keyframes", "a{animation:j 1s} @keyframes j { 30% { transform: translateY(-9px) } 60% { transform: translateY(-2px) } }"],
    ["transition-all", 'const a = <a className={cn("p-2 transition-all duration-300")} />', "", "tsx"], ["layout-property", 'tl.to(".b", { width: 200, duration: 1 })', "", "ts"], ["layout-property", 'gsap.fromTo(".b", { opacity: 0 }, { height: 300 })', "", "js"],
    ["layout-property", "const a = <motion.div initial={{ height: 0 }} />", "", "tsx"], ["layout-property", 'animate(".c", { height: 3 })', "", "js"], ["transition-all", 'const a = <a style={{ transition: "all 0.3s" }} />', "", "tsx"], ["scale-zero", "const a = <motion.div initial={{ scale: 0 }} />", "", "tsx"],
    ["variant-never-runs", "const a = <motion.button whileHover={{ y: -1 }}><motion.i variants={{ hover: { rotate: 8 } }} /></motion.button>", "", "tsx"], ["range-not-increasing", "interpolate(pop, [0.85, 1.03, 1], [1, 2, 1])", "", "tsx"], ["transition-all", "a { background: url(//x.com/a.png); transition: all 1ms }"],
  ];
  for (const [rule, code, extra = calm, ext] of bad) assert.ok(audit(`${code}\n${extra}`, ext).findings.some((f) => f.rule === rule), `missed ${rule}: ${code}`);
  const good = [
    "a { transition: opacity .2s linear, color 150ms linear }", "a { transition: opacity 150ms ease-out 1s }", "a { transition: transform 200ms linear(0, 1.1, 1) }", "a { transition: transform 0s linear 120ms }", ".s { animation: spin 1s linear infinite } @keyframes spin { to { transform: rotate(1turn) } }",
    "a { transition: transform 1ms; } /* transition: all 1s */", "/* motion-ok: one row */\na { transition: height 1ms }", "a { max-width: 3px; transition-property: opacity }", "a { transition: var(--t) }", "a { animation: var(--a) }",
  ];
  for (const code of good) assert.deepEqual(audit(`${code}\n${calm}`).findings.map((f) => f.rule), [], code);
  for (const [code, ext] of [['const s = { width: 3 }; el.setAttribute("a", "b"); // transition: all', "js"], ["const a = <motion.div animate={{ x: 3 }} transition={{ duration: 0.2 }} />; const c = <MotionConfig reducedMotion=\"user\" />", "tsx"], ["const t = <p>Don't use transition-all here</p>", "tsx"]]) assert.deepEqual(audit(code, ext).findings.map((f) => f.rule), [], code);
  return `${bad.length} problems found, ${good.length + 3} clean cases quiet`;
});

const examples = () => test("The skills pass their own scanner", async () => {
  const d = path.join(work, "own"); fs.mkdirSync(d);
  blocks.filter((b) => ["css", "js", "tsx"].includes(b.lang)).forEach((b, i) => fs.writeFileSync(path.join(d, `${i}-${path.basename(b.rel, ".md")}-${b.line}.${b.lang}`), b.code));
  const out = JSON.parse(await run(process.execPath, [path.join(skills, "motion-audit/scripts/audit-motion.mjs"), d, "--json"]).then((r) => r.stdout, (e) => e.stdout));
  assert.deepEqual(out.findings.map((f) => `${path.basename(f.file)}:${f.line} ${f.rule}`), []);
});

const queue = [typescript, stylesheets, tailwind, javascript, swift, blender, remotion, canvas, math, aftereffects, scanner, examples, character, cssJump, ...components, scroll, motion];
const only = process.argv[2]; // node test-examples.mjs swift
if (only) queue.splice(0, queue.length, ...queue.filter((f) => f.name.toLowerCase().includes(only) || (only === "components" && components.includes(f))));
const lanes = Math.min(4, os.cpus().length);
await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) await queue.shift()(); }));
for (const lang of ["kotlin", "gdscript", "csharp"]) if (of(lang).length) skipped.push(`${of(lang).length} ${lang} example(s): no compiler here, and the text says so`);
console.log(`\nNOT CHECKED\n  ${skipped.join("\n  ")}`);
fs.rmSync(work, { recursive: true, force: true });
console.log(failed ? `\n${failed} failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
