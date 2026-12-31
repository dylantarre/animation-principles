#!/usr/bin/env node
/**
 * Static motion auditor for Disney's 12 Animation Principles (v2.0.1).
 * Zero external dependencies (Node >= 18).
 *
 * Scans CSS/SCSS/LESS, HTML (including <style> and inline <script>), and JS/TS/JSX/TSX/Vue/Svelte for:
 *   - transition: all / Tailwind transition-all (single-line and multi-line)
 *   - layout/paint-thrashing properties in CSS transitions, @keyframes, WAAPI el.animate(), GSAP, Motion
 *   - linear easing on spatial UI transitions/animations
 *   - excessive UI transition durations (> 800ms)
 *   - deprecated APIs (framer-motion import, useAnimation, CSS motion-path)
 *   - missing prefers-reduced-motion guards (ignoring comments!)
 *
 * Usage:
 *   node audit-motion.mjs <file-or-dir> [...] [--json] [--strict]
 */

import fs from "node:fs";
import path from "node:path";

const EXTS = new Set([".css", ".scss", ".less", ".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".svelte-kit", "coverage"]);

const LAYOUT_PROPS = [
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "margin-top",
  "margin-left",
  "margin-right",
  "margin-bottom",
  "padding",
  "padding-top",
  "padding-left",
  "padding-right",
  "padding-bottom",
  "border-width",
  "font-size",
  "box-shadow",
];

const JS_LAYOUT_PROPS = [
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "marginTop",
  "marginLeft",
  "marginRight",
  "marginBottom",
  "padding",
  "paddingTop",
  "paddingLeft",
  "paddingRight",
  "paddingBottom",
  "borderWidth",
  "fontSize",
  "boxShadow",
];

function collectFiles(target, out = []) {
  if (!fs.existsSync(target)) {
    throw new Error(`Path not found: ${target}`);
  }
  const st = fs.statSync(target);
  if (st.isFile()) {
    if (EXTS.has(path.extname(target).toLowerCase())) out.push(target);
    return out;
  }
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) collectFiles(full, out);
    else if (EXTS.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

/** Replace comments with spaces while preserving line numbers (newlines). */
function stripCommentsPreservingLines(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:\\"'])\/\/[^\n]*/g, (m, p1) => p1 + " ".repeat(m.length - p1.length));
}

function lineNumberAt(content, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

function auditFile(filePath) {
  const rawContent = fs.readFileSync(filePath, "utf8");
  const content = stripCommentsPreservingLines(rawContent);
  const rawLines = rawContent.split(/\r?\n/);
  const lines = content.split(/\r?\n/);
  const ext = path.extname(filePath).toLowerCase();
  const findings = [];
  const seen = new Set();

  const add = (line, severity, rule, snippet, message) => {
    const key = `${line}:${rule}:${message}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({
      file: filePath,
      line,
      severity,
      rule,
      snippet: (snippet || rawLines[line - 1] || "").trim().replace(/\s+/g, " ").slice(0, 120),
      message,
    });
  };

  let hasMotionDeclarations = false;
  const hasInterpolateSize = /interpolate-size\s*:\s*allow-keywords/i.test(content);
  const hasReducedMotionGuard =
    /@media[^{]*prefers-reduced-motion|matchMedia\s*\([^)]*prefers-reduced-motion|reducedMotion\s*=\s*["']user["']|useReducedMotion\s*\(|accessibilityReduceMotion|gsap\.matchMedia\s*\(/i.test(
      content
    );

  // --- A. Multi-line CSS transition / transition-property declarations ---
  const transRe = /\btransition(?:-property)?\s*:\s*([^;{}]+)/gi;
  let tm;
  while ((tm = transRe.exec(content)) !== null) {
    hasMotionDeclarations = true;
    const decl = tm[1];
    const startLine = lineNumberAt(content, tm.index);
    const snippet = tm[0];

    if (/(^|[,\s])all(?=$|[,\s])/i.test(decl)) {
      add(startLine, "error", "no-transition-all", snippet, "Avoid `transition: all`; list compositor properties explicitly (transform, opacity).");
    }

    for (const prop of LAYOUT_PROPS) {
      const propRe = new RegExp(`(^|[,\\s])${prop}(?=$|[,\\s])`, "i");
      if (propRe.test(decl)) {
        if (prop === "height" && hasInterpolateSize) continue;
        add(
          startLine,
          "error",
          "no-layout-paint-transition",
          snippet,
          `Transitioning \`${prop}\` causes layout/paint thrashing; prefer \`transform\`, \`opacity\`, or a shadow pseudo-element.`
        );
      }
    }

    if (/(^|[,\s])filter(?=$|[,\s])/i.test(decl)) {
      add(startLine, "warn", "avoid-filter-transition", snippet, "Animating `filter` (especially blur) triggers heavy GPU/paint work; prefer backdrop `opacity`.");
    }

    const durMatches = [...decl.matchAll(/(\d+(?:\.\d+)?)\s*(ms|s)\b/gi)];
    for (const dm of durMatches) {
      const val = parseFloat(dm[1]);
      const ms = dm[2].toLowerCase() === "s" ? val * 1000 : val;
      if (ms > 800) {
        add(startLine, "warn", "excessive-ui-duration", snippet, `Transition duration ${dm[0]} exceeds 800ms; routine UI controls should stay <= 360ms.`);
      }
    }

    if (/\blinear\b(?!\s*\()/i.test(decl) && !/spin|rotat|marquee|progress|ticker/i.test(snippet)) {
      add(
        startLine,
        "warn",
        "no-linear-spatial-ease",
        snippet,
        "Avoid `linear` easing for UI entrances/exits (feels robotic); use `cubic-bezier(0.22, 1, 0.36, 1)` or spring `linear(...)`."
      );
    }
  }

  // --- B. Multi-line CSS animation / animation-timing-function linear check ---
  const animRe = /\banimation(?:-timing-function)?\s*:\s*([^;{}]+)/gi;
  let am;
  while ((am = animRe.exec(content)) !== null) {
    hasMotionDeclarations = true;
    const decl = am[1];
    const startLine = lineNumberAt(content, am.index);
    const tailWindow = content.slice(am.index, am.index + 240);
    const isAllowedLinear =
      /spin|rotat|marquee|progress|ticker|scroll|view\(\)|animation-timeline/i.test(decl) ||
      /animation-timeline\s*:/i.test(tailWindow);
    if (/\blinear\b(?!\s*\()/i.test(decl) && !isAllowedLinear) {
      add(
        startLine,
        "warn",
        "no-linear-spatial-ease",
        am[0],
        "Avoid `linear` easing for spatial animations (feels robotic); use ease-out/ease-in or spring `linear(...)`."
      );
    }
  }

  // --- C. Line-by-line checks (@keyframes depth, Tailwind, deprecated APIs) ---
  let inKeyframes = false;
  let braceDepth = 0;
  let keyframesStartDepth = 0;

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    const trimmed = line.trim();
    if (!trimmed) return;

    if (/@keyframes\s+[\w-]+/i.test(line)) {
      inKeyframes = true;
      keyframesStartDepth = braceDepth;
      hasMotionDeclarations = true;
    }
    const lineInKeyframes = inKeyframes;
    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;
    braceDepth += opens - closes;
    if (inKeyframes && braceDepth <= keyframesStartDepth && closes > 0) {
      inKeyframes = false;
    }

    if (/\bclass(?:Name)?\s*=\s*["'`][^"'`]*\btransition-all\b/i.test(line)) {
      hasMotionDeclarations = true;
      add(lineNo, "error", "no-transition-all", rawLines[idx], "Avoid Tailwind `transition-all`; use `transition-transform`, `transition-opacity`, or `transition-colors`.");
    }

    if (lineInKeyframes) {
      for (const prop of LAYOUT_PROPS) {
        const kfPropRe = new RegExp(`(^|[{;\\s])${prop}\\s*:`, "i");
        if (kfPropRe.test(line)) {
          add(
            lineNo,
            "error",
            "no-layout-paint-keyframe",
            rawLines[idx],
            `Animating \`${prop}\` inside @keyframes causes layout/paint jank; use \`transform\` or \`opacity\`.`
          );
        }
      }
      if (/\bfilter\s*:\s*blur\(/i.test(line)) {
        add(lineNo, "warn", "avoid-blur-keyframe", rawLines[idx], "Per-frame `filter: blur()` in @keyframes drops frames on mobile; use `opacity` staging instead.");
      }
    }

    // Deprecated APIs
    if (/from\s+["']framer-motion["']/i.test(line)) {
      add(lineNo, "warn", "deprecated-framer-motion", rawLines[idx], 'Migrate import from `"framer-motion"` to `"motion/react"` (`npm install motion`).');
    }
    if (/\buseAnimation\s*\(/i.test(line)) {
      add(lineNo, "warn", "deprecated-useAnimation", rawLines[idx], "`useAnimation()` is deprecated in Motion; replace with `useAnimate()`.");
    }
    if (/\bmotion-path\s*:/i.test(line)) {
      add(lineNo, "error", "deprecated-motion-path", rawLines[idx], "CSS `motion-path` is obsolete; use standard `offset-path`.");
    }
  });

  // --- D. JS / HTML inline <script> WAAPI, Motion, and GSAP layout/paint checks ---
  const isScriptBearing = [".js", ".jsx", ".ts", ".tsx", ".html", ".htm", ".vue", ".svelte"].includes(ext);
  if (isScriptBearing) {
    // 1. WAAPI el.animate([...], ...)
    const waapiRe = /\.animate\s*\(\s*(\[[\s\S]*?\]|\{[\s\S]*?\})/g;
    let wm;
    while ((wm = waapiRe.exec(content)) !== null) {
      hasMotionDeclarations = true;
      const block = wm[1];
      const baseLine = lineNumberAt(content, wm.index);
      for (const prop of JS_LAYOUT_PROPS) {
        const keyRe = new RegExp(`(?:^|[{,\\s])${prop}\\s*:`, "m");
        if (keyRe.test(block)) {
          add(
            baseLine,
            "error",
            "no-layout-paint-js",
            wm[0],
            `WAAPI \`.animate()\` mutates \`${prop}\`, causing layout/paint thrashing; prefer \`transform\`, \`opacity\`, or \`clipPath\`.`
          );
        }
      }
      if (/filter\s*:\s*["'`][^"'`]*blur\(/i.test(block)) {
        add(baseLine, "warn", "avoid-blur-js", wm[0], "Animating `filter: blur()` via WAAPI triggers heavy repaints; use `opacity` staging instead.");
      }
    }

    // 2. GSAP & React Motion animate={{ ... }} / gsap.to(..., { ... })
    const libAnimRe = /(?:(?:animate|whileHover|whileTap)\s*=\s*\{\{([\s\S]*?)\}\}|gsap\.(?:to|from|fromTo)\s*\([^,]+,\s*\{([\s\S]*?)\})/g;
    let lm;
    while ((lm = libAnimRe.exec(content)) !== null) {
      hasMotionDeclarations = true;
      const block = lm[1] || lm[2] || "";
      const baseLine = lineNumberAt(content, lm.index);
      for (const prop of JS_LAYOUT_PROPS) {
        const keyRe = new RegExp(`(?:^|[{,\\s])${prop}\\s*:`, "m");
        if (keyRe.test(block)) {
          add(
            baseLine,
            "error",
            "no-layout-paint-js",
            lm[0],
            `Animating \`${prop}\` in JS/React triggers layout or paint thrashing; prefer \`x\`/\`y\`/\`scale\`/\`opacity\` or FLIP (\`layout\` / \`Flip\`).`
          );
        }
      }
      if (/filter\s*:\s*["'`][^"'`]*blur\(/i.test(block)) {
        add(baseLine, "warn", "avoid-blur-js", lm[0], "Animating `filter: blur()` drops frames on mobile; use backdrop `opacity` instead.");
      }
    }
  }

  // --- E. Missing prefers-reduced-motion check (comment-stripped!) ---
  const animationDecls = (content.match(/@keyframes\b|transition\s*:|gsap\.(?:to|from|timeline)\b|<motion\.|\.animate\s*\(/g) || []).length;
  if ((hasMotionDeclarations || animationDecls >= 2) && !hasReducedMotionGuard) {
    const firstIdx = content.search(/@keyframes\b|transition\s*:|gsap\.(?:to|from|timeline)\b|<motion\.|\.animate\s*\(/);
    add(
      firstIdx >= 0 ? lineNumberAt(content, firstIdx) : 1,
      "warn",
      "missing-reduced-motion",
      path.basename(filePath),
      "No active `prefers-reduced-motion` guard found in file with animations (add `@media (prefers-reduced-motion: reduce)`, `matchMedia`, `<MotionConfig reducedMotion=\"user\">`, or `gsap.matchMedia()`)."
    );
  }

  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const targets = args.filter((a) => !a.startsWith("--"));

  if (targets.length === 0 || flags.has("--help") || flags.has("-h")) {
    console.log("Usage: node audit-motion.mjs <file-or-dir> [...] [--json] [--strict]");
    process.exit(targets.length === 0 ? 2 : 0);
  }

  const files = [];
  for (const t of targets) collectFiles(t, files);

  const allFindings = [];
  for (const f of files) {
    allFindings.push(...auditFile(f));
  }

  const errors = allFindings.filter((f) => f.severity === "error");
  const warnings = allFindings.filter((f) => f.severity === "warn");

  if (flags.has("--json")) {
    console.log(JSON.stringify({ filesScanned: files.length, errors: errors.length, warnings: warnings.length, findings: allFindings }, null, 2));
  } else {
    if (allFindings.length === 0) {
      console.log(`PASS: ${files.length} file(s) scanned, 0 motion issues found.`);
    } else {
      for (const f of allFindings) {
        const tag = f.severity === "error" ? "ERROR" : "WARN ";
        console.log(`${f.file}:${f.line} [${tag}] ${f.rule} — ${f.message}`);
        console.log(`    ${f.snippet}`);
      }
      console.log(`\nSummary: ${files.length} file(s) scanned — ${errors.length} error(s), ${warnings.length} warning(s).`);
    }
  }

  if (errors.length > 0 || (flags.has("--strict") && warnings.length > 0)) {
    process.exit(1);
  }
}

main();
