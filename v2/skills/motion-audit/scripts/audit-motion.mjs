#!/usr/bin/env node
/**
 * Scans CSS, Tailwind, Motion, GSAP and WAAPI code for common motion mistakes.
 * No dependencies. Node 18+.
 *
 *   node audit-motion.mjs <file-or-folder>... [--json] [--strict]
 *
 * Errors are broken code. Warnings depend on context: check before changing anything.
 * Silence a line with a comment on it, or just above it:  motion-ok: reason
 */
import fs from "node:fs";
import path from "node:path";

const STYLE = new Set([".css", ".scss", ".less", ".sass", ".pcss"]);
const MARKUP = new Set([".html", ".htm", ".vue", ".svelte", ".astro"]);
const SCRIPT = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".mts"]);
const SKIP = new Set(["node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", ".astro", "coverage", "vendor"]);
const LAYOUT = ["width", "height", "min-width", "max-width", "min-height", "max-height", "top", "right", "bottom", "left", "inset", "margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "font-size", "border-width"];
const LAYOUT_JS = new Set(LAYOUT.map((p) => p.replace(/-(.)/g, (_, c) => c.toUpperCase())));
const KEYWORDS = new Set("none inherit initial unset revert auto linear ease ease-in ease-out ease-in-out step-start step-end infinite normal reverse alternate alternate-reverse forwards backwards both running paused replace add accumulate".split(" "));
const REDUCED = /prefers-reduced-motion|reducedMotion\s*[=:]\s*["'{]|useReducedMotion|motion-(?:safe|reduce):/;

function collect(target, out) {
  const st = fs.statSync(target, { throwIfNoEntry: false });
  if (!st) { console.error(`Path not found: ${target}`); process.exit(2); }
  if (st.isFile()) out.push(target);
  else for (const e of fs.readdirSync(target, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.isSymbolicLink()) continue;
    const full = path.join(target, e.name), ext = path.extname(e.name).toLowerCase();
    if (e.isDirectory()) collect(full, out);
    else if ((STYLE.has(ext) || MARKUP.has(ext) || SCRIPT.has(ext)) && !/\.min\.(js|css)$/.test(e.name)) out.push(full);
  }
  return out;
}

/** Blanks comments, keeping positions. Knows about strings and url(//...). */
function blank(src, lineComments, strings = []) {
  let out = "", i = 0, quote = null;
  while (i < src.length) {
    const c = src[i], two = src.slice(i, i + 2);
    const wipe = (end) => { out += src.slice(i, end).replace(/[^\n]/g, " "); i = end; };
    if (quote) {
      if (c === "\\") { out += two; i += 2; continue; }
      if (c === quote || (c === "\n" && quote !== "`" && quote !== '"')) { strings.at(-1)[1] = i; quote = null; }
      out += c; i++; continue;
    }
    if (two === "/*") { const e = src.indexOf("*/", i + 2); wipe(e < 0 ? src.length : e + 2); continue; }
    if (src.startsWith("<!--", i)) { const e = src.indexOf("-->", i); wipe(e < 0 ? src.length : e + 3); continue; }
    if (lineComments && two === "//" && !/[:(]$/.test(out)) { const e = src.indexOf("\n", i); wipe(e < 0 ? src.length : e); continue; }
    if (c === "`" || c === '"' || (c === "'" && !/\w$/.test(out))) { quote = c; strings.push([i, src.length]); } // an apostrophe in text is not a string
    out += c; i++;
  }
  return out;
}

/** From an opening bracket, the index just past its match. */
function close(src, i) {
  const pair = { "{": "}", "(": ")", "[": "]" };
  const stack = [];
  for (let quote = null; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (pair[c]) stack.push(pair[c]);
    else if (c === stack.at(-1)) { stack.pop(); if (!stack.length) return i + 1; }
  }
  return src.length;
}

const splitTop = (s) => { const out = []; let depth = 0, cur = ""; for (const c of s) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) { out.push(cur.trim()); cur = ""; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; };
const ms = (t) => parseFloat(t) * (/ms$/i.test(t) ? 1 : 1000);
const times = (s) => (s.replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, " ").match(/(?<![\w.-])(?:\d*\.)?\d+m?s\b/gi) || []).map(ms);

function audit(file, project) {
  const raw = fs.readFileSync(file, "utf8");
  const ext = path.extname(file).toLowerCase();
  const strings = [];
  const src = blank(raw, ext !== ".css", strings);
  const lines = raw.split("\n");
  const starts = [0];
  for (let i = 0; i < raw.length; i++) if (raw[i] === "\n") starts.push(i + 1);
  const lineAt = (i) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; starts[m] <= i ? (lo = m) : (hi = m - 1); } return lo + 1; };
  const found = new Map();
  const add = (index, severity, rule, message) => {
    const line = lineAt(index);
    if (/motion-ok\b/.test(lines[line - 1]) || /motion-ok\b/.test(lines[line - 2] || "")) return;
    found.set(`${line}:${rule}:${message}`, { file, line, severity, rule, message, code: lines[line - 1].trim().slice(0, 140) });
  };
  if (REDUCED.test(src)) project.reduced = true;
  const moves = (i) => { project.moving ??= { file, line: lineAt(i) }; };

  // CSS, wherever it is written: stylesheets, <style>, inline styles, CSS-in-JS strings
  for (const m of src.matchAll(/(?<![\w-])(-webkit-)?transition(-property|-duration)?\s*:\s*(["'`]?)([^;{}"'`\n]*(?:\n[^;{}"'`]*?)*?)(?=\3|[;}]|$)/g)) {
    const [, , part, , value] = m;
    if (!value.trim() || value.length > 1500) continue;
    if (/^\s*(?:none|inherit|initial|unset|0s?)\s*$/.test(value)) continue;
    for (const item of splitTop(value)) {
      const words = item.replace(/\([^)]*\)/g, " ").split(/\s+/);
      const prop = part === "-duration" ? null : words[0];
      if (prop === "all") add(m.index, "warn", "transition-all", "`transition: all` also animates changes you did not plan. Name the properties.");
      if (LAYOUT.includes(prop)) add(m.index, "warn", "layout-property", `Animating \`${prop}\` recalculates layout every frame. Fine for one element now and then; otherwise use transform or a grid row.`);
      const [duration] = times(item);
      if (duration > 800) add(m.index, "warn", "slow-transition", `${duration} ms is slow for something a person is waiting on.`);
      if (["transform", "translate", "scale", "rotate", "all"].includes(prop) && duration > 0 && /(?:^|\s)linear(?!\()/.test(item)) add(m.index, "warn", "linear-movement", "Movement at constant speed looks mechanical. Use an ease-out. (Linear is fine for fades and color.)");
      if (["transform", "translate", "scale", "rotate", "all"].includes(prop) || LAYOUT.includes(prop)) moves(m.index);
    }
  }
  for (const m of src.matchAll(/(?<![\w-])motion-(?:path|offset|rotation)\s*:/g)) add(m.index, "error", "removed-motion-path", "`motion-path` was removed from browsers. Use `offset-path`.");
  for (const m of src.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    project.keyframes.add(m[1]);
    const open = m.index + m[0].length - 1, body = src.slice(open, close(src, open));
    for (const p of LAYOUT) for (const k of body.matchAll(new RegExp(`(?<=[{;\\s])${p}\\s*:`, "g"))) add(open + k.index, "warn", "layout-property", `Animating \`${p}\` in @keyframes recalculates layout every frame. Prefer transform.`);
    if (/transform|translate|scale|rotate|offset-distance/.test(body)) {
      moves(m.index);
      const stops = [...body.matchAll(/([\d.%,\s]+|from|to)\s*\{([^{}]*)\}/g)];
      const inner = stops.filter(([, at, css]) => !/^\s*(?:from|to|0%|100%)\s*$/.test(at) && /translate/.test(css));
      if (inner.length >= 2 && !/animation-timing-function/.test(body)) project.multi.push({ name: m[1], add, index: m.index });
    }
  }
  if (!SCRIPT.has(ext)) for (const m of src.matchAll(/(?<![\w-])animation(?:-name)?\s*:\s*([^;{}]+)/g)) {
    project.uses.push({ value: m[1], add, index: m.index });
    const block = src.slice(src.lastIndexOf("{", m.index), m.index);
    if (!/-name\s*:/.test(m[0]) && /animation-timeline\s*:/.test(block)) add(m.index, "error", "timeline-reset", "`animation` resets the `animation-timeline` written above it. Put `animation-timeline` after.");
  }

  // Tailwind: only inside a string, not in prose
  const quoted = (i) => strings.some(([from, to]) => from < i && i < to);
  for (const m of src.matchAll(/(?<=["'`\s:])transition-all(?=["'`\s])/g)) if (quoted(m.index)) { add(m.index, "warn", "transition-all", "`transition-all` animates every change. Use `transition-colors`, `transition-transform`, or `transition-[transform,opacity]`."); moves(m.index); }
  for (const m of src.matchAll(/(?<=["'`\s])(?:[\w-]+:)*animate-(?:bounce|spin|ping|\[)/g)) moves(m.index);

  // Animation objects in JavaScript
  if (!STYLE.has(ext)) {
    const blocks = [];
    for (const m of src.matchAll(/\b(?:initial|animate|exit|whileHover|whileTap|whileInView|whileFocus|whileDrag|variants)\s*=\s*\{\s*(?=\{)/g)) blocks.push([m.index + m[0].length, "Motion"]);
    for (const m of src.matchAll(/:\s*Variants\s*=\s*(?=\{)/g)) blocks.push([m.index + m[0].length, "Motion"]);
    for (const m of src.matchAll(/\b(?:gsap|tl|timeline|[\w$]*[tT]l|[\w$]*[tT]imeline)\s*\.\s*(?:to|from|fromTo)\s*\(|(?<=\))\s*\.\s*(?:to|from|fromTo)\s*\(/g)) blocks.push([m.index + m[0].length - 1, "GSAP"]);
    for (const m of src.matchAll(/(?<![\w$])(?:[\w$\])]\s*\??\.\s*)?animate\s*\(/g)) blocks.push([m.index + m[0].length - 1, "animate()"]);
    for (const [at, kind] of blocks) {
      const body = src.slice(at, close(src, at));
      if (body.length > 6000) continue;
      for (const k of body.matchAll(/(?<=[{,]\s*)["']?([A-Za-z]+)["']?\s*:/g)) {
        if (LAYOUT_JS.has(k[1])) add(at + k.index, "warn", "layout-property", `${kind} animates \`${k[1]}\`, which recalculates layout every frame. Prefer x, y, scale, or a layout animation.`);
      }
      if (kind === "GSAP" && /(?<=[{,\s])(?:x|y|xPercent|yPercent|scale|rotation)\s*:/.test(body) && /\bease\s*:\s*["'](?:none|linear)["']/.test(body) && !/scrub|repeat\s*:\s*-1/.test(src)) add(at, "warn", "linear-movement", "GSAP movement with no easing. Fine when scrubbed by scroll.");
      if (/(?<=[{,\s])(?:x|y|scale|rotate|rotation|transform|xPercent|yPercent)\s*:/.test(body)) moves(at);
      if (kind === "Motion" && /(?<=[{,\s])scale\s*:\s*0\s*[,}]/.test(body)) add(at, "warn", "scale-zero", "Growing from nothing looks like a glitch on most interface parts. Start near 0.95 with a fade.");
    }
    // A parent hover given as an object never reaches children that wait for a named state.
    for (const m of src.matchAll(/<(motion|m)\.(\w+)\b/g)) {
      const end = src.indexOf(`</${m[1]}.${m[2]}>`, m.index);
      if (end < 0) continue;
      const tagEnd = (() => { for (let i = m.index; i < end; i++) { if (src[i] === "{") i = close(src, i) - 1; else if (src[i] === ">") return i; } return end; })();
      const tag = src.slice(m.index, tagEnd), inside = src.slice(tagEnd, end);
      if (!/while(?:Hover|Tap)\s*=\s*\{\s*\{/.test(tag) || /while(?:Hover|Tap)\s*=\s*["']/.test(tag)) continue;
      for (const v of inside.matchAll(/variants\s*=\s*\{\s*\{[^=]*?\b(hover|tap)\s*:/g)) if (!new RegExp(`while\\w+\\s*=\\s*["']${v[1]}["']`).test(inside)) add(tagEnd + v.index, "error", "variant-never-runs", `This \`${v[1]}\` state never starts: the parent uses an object, and only a name such as whileHover="${v[1]}" reaches children.`);
    }
    for (const m of src.matchAll(/\binterpolate\s*\(\s*[^,()]+(?:\([^()]*\))?[^,()]*,\s*\[([\d\s.,-]+)\]/g)) {
      const n = m[1].split(",").map(Number);
      if (n.some((v, i) => i && v <= n[i - 1])) add(m.index, "error", "range-not-increasing", "Remotion throws unless the input range always increases.");
    }
  }
  return found;
}

function main() {
  const args = process.argv.slice(2);
  const flags = args.filter((a) => a.startsWith("-")), targets = args.filter((a) => !a.startsWith("-"));
  const unknown = flags.find((f) => !["--json", "--strict", "--help", "-h"].includes(f));
  if (unknown) { console.error(`Unknown option ${unknown}`); process.exit(2); }
  if (!targets.length || flags.includes("--help") || flags.includes("-h")) {
    console.log("Usage: node audit-motion.mjs <file-or-folder>... [--json] [--strict]");
    process.exit(targets.length || flags.length ? 0 : 2);
  }
  const files = [...new Set(targets.flatMap((t) => collect(t, [])))];
  if (!files.length) { console.error("No CSS, HTML, or JavaScript files found there."); process.exit(2); }
  const project = { reduced: false, moving: null, keyframes: new Set(), uses: [], multi: [] };
  const maps = files.map((f) => audit(f, project));

  // Checks that need the whole project
  for (const k of project.multi) {
    const used = project.uses.filter((u) => new RegExp(`(?<![\\w-])${k.name}(?![\\w-])`).test(u.value));
    if (!used.some((u) => /\blinear\b|steps\(/.test(u.value))) k.add(k.index, "warn", "stops-at-keyframes", `\`${k.name}\` has several positions and no per-keyframe easing, so it slows down at each one. Add \`animation-timing-function\` inside the keyframes.`);
  }
  if (targets.some((t) => fs.statSync(t).isDirectory()) || files.some((f) => MARKUP.has(path.extname(f)))) for (const u of project.uses) {
    if (/[$@#]|var\(|\+/.test(u.value)) continue;
    for (const item of splitTop(u.value)) {
      const names = item.replace(/[\w-]+\((?:[^()]|\([^()]*\))*\)/g, " ").replace(/!important/g, "").split(/\s+/).filter((w) => /^[a-z_-][\w-]*$/i.test(w) && !KEYWORDS.has(w.toLowerCase()));
      if (names.length === 1 && !project.keyframes.has(names[0])) u.add(u.index, "warn", "missing-keyframes", `No @keyframes \`${names[0]}\` in the scanned files, so this animation may do nothing.`);
    }
  }
  const findings = maps.flatMap((m) => [...m.values()]);
  if (project.moving && !project.reduced) findings.push({ ...project.moving, severity: "warn", rule: "no-reduced-motion", message: "Nothing in the scanned files handles prefers-reduced-motion. One shared solution is enough.", code: "" });
  findings.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "error" ? -1 : 1));
  const errors = findings.filter((f) => f.severity === "error").length, warnings = findings.length - errors;

  if (flags.includes("--json")) console.log(JSON.stringify({ files: files.length, errors, warnings, findings }, null, 2));
  else {
    for (const f of findings) console.log(`${f.severity.toUpperCase()} ${path.relative(process.cwd(), f.file) || f.file}:${f.line}  ${f.rule}\n  ${f.message}${f.code ? `\n  > ${f.code}` : ""}\n`);
    console.log(findings.length ? `${files.length} files: ${errors} errors, ${warnings} warnings.` : `${files.length} files: nothing found. This does not mean it looks right. Capture it.`);
  }
  process.exit(errors || (flags.includes("--strict") && warnings) ? 1 : 0);
}
main();
