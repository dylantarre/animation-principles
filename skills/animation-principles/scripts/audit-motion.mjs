#!/usr/bin/env node
/**
 * Static motion auditor for Disney's 12 Animation Principles (v2.0).
 * Zero external dependencies (Node >= 18).
 *
 * Usage:
 *   node audit-motion.mjs <file-or-dir> [--json] [--strict]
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

function lineNumberAt(content, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

function auditFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const ext = path.extname(filePath).toLowerCase();
  const findings = [];

  const add = (line, severity, rule, snippet, message) => {
    findings.push({ file: filePath, line, severity, rule, snippet: snippet.trim().slice(0, 120), message });
  };

  let inKeyframes = false;
  let braceDepth = 0;
  let keyframesStartDepth = 0;
  let hasKeyframesOrTransition = false;
  const hasReducedMotionGuard =
    /prefers-reduced-motion|reducedMotion|useReducedMotion|accessibilityReduceMotion|gsap\.matchMedia/i.test(content);
  const hasInterpolateSize = /interpolate-size\s*:\s*allow-keywords/i.test(content);

  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const line = rawLine;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      return;
    }

    // Track @keyframes block depth in CSS/HTML/Vue/Svelte
    if (/@keyframes\s+[\w-]+/i.test(line)) {
      inKeyframes = true;
      keyframesStartDepth = braceDepth;
      hasKeyframesOrTransition = true;
    }
    const lineInKeyframes = inKeyframes;
    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;
    braceDepth += opens - closes;
    if (inKeyframes && braceDepth <= keyframesStartDepth && closes > 0) {
      inKeyframes = false;
    }

    // 1. transition: all / Tailwind transition-all
    if (/\btransition\s*:\s*all\b/i.test(line) || /\btransition-property\s*:\s*all\b/i.test(line)) {
      hasKeyframesOrTransition = true;
      add(lineNo, "error", "no-transition-all", line, "Avoid `transition: all`; list compositor properties explicitly (transform, opacity).");
    }
    if (/\bclass(?:Name)?\s*=\s*["'`][^"'`]*\btransition-all\b/i.test(line)) {
      hasKeyframesOrTransition = true;
      add(lineNo, "error", "no-transition-all", line, "Avoid Tailwind `transition-all`; use `transition-transform`, `transition-opacity`, or `transition-colors`.");
    }

    // 2. Layout / paint-thrashing properties inside CSS transition declarations
    const transMatch = line.match(/\btransition(?:-property)?\s*:\s*([^;}{]+)/i);
    if (transMatch) {
      hasKeyframesOrTransition = true;
      const decl = transMatch[1].toLowerCase();
      for (const prop of LAYOUT_PROPS) {
        const propRe = new RegExp(`(^|[,\\s])${prop}(?=$|[,\\s])`, "i");
        if (propRe.test(decl)) {
          if (prop === "height" && hasInterpolateSize) continue;
          add(
            lineNo,
            "error",
            "no-layout-paint-transition",
            line,
            `Transitioning \`${prop}\` causes layout/paint thrashing; prefer \`transform\`, \`opacity\`, or a shadow pseudo-element.`
          );
        }
      }
      if (/\bfilter\b/i.test(decl)) {
        add(lineNo, "warn", "avoid-filter-transition", line, "Animating `filter` (especially blur) triggers heavy GPU/paint work; prefer backdrop `opacity`.");
      }

      // Check excessive UI transition duration (>800ms)
      const durMatches = [...decl.matchAll(/(\d+(?:\.\d+)?)\s*(ms|s)\b/gi)];
      for (const dm of durMatches) {
        const val = parseFloat(dm[1]);
        const ms = dm[2].toLowerCase() === "s" ? val * 1000 : val;
        if (ms > 800) {
          add(lineNo, "warn", "excessive-ui-duration", line, `Transition duration ${dm[0]} exceeds 800ms; routine UI controls should stay <= 360ms.`);
        }
      }
    }

    // 3. Layout/paint properties mutated inside @keyframes
    if (lineInKeyframes) {
      for (const prop of LAYOUT_PROPS) {
        const kfPropRe = new RegExp(`(^|[{;\\s])${prop}\\s*:`, "i");
        if (kfPropRe.test(line)) {
          add(
            lineNo,
            "error",
            "no-layout-paint-keyframe",
            line,
            `Animating \`${prop}\` inside @keyframes causes layout/paint jank; use \`transform\` or \`opacity\`.`
          );
        }
      }
      if (/\bfilter\s*:\s*blur\(/i.test(line)) {
        add(lineNo, "warn", "avoid-blur-keyframe", line, "Per-frame `filter: blur()` in @keyframes drops frames on mobile; use `opacity` staging instead.");
      }
    }

    // 4. JS/React Motion or GSAP animating boxShadow / filter blur / top / left / width / height
    if ([".js", ".jsx", ".ts", ".tsx"].includes(ext)) {
      if (/(?:animate\s*=\s*\{\{|gsap\.(?:to|from|fromTo)\s*\()/i.test(line)) {
        hasKeyframesOrTransition = true;
      }
      if (/\b(?:boxShadow|filter\s*:\s*["'`]blur\()/i.test(line) && /(animate|whileHover|whileTap|gsap\.|keyframes|variants)/i.test(content)) {
        add(
          lineNo,
          "error",
          "no-paint-thrash-js",
          line,
          "Animating `boxShadow` or `filter: blur()` in JS/React triggers repaints every frame; animate a pseudo-element's `opacity`."
        );
      }
    }

    // 5. `linear` easing on transitions/animations (skip spinners, marquees, progress, scroll-linked, CSS linear() function)
    const isLinearKeyword =
      /\b(?:transition(?:-timing-function)?|animation(?:-timing-function)?)\s*:[^;]*\blinear\b(?!\s*\()/i.test(line);
    const isAllowedLinearContext =
      /spin|rotat|marquee|progress|ticker|scroll|view\(\)|animation-timeline/i.test(line) ||
      /animation-timeline\s*:/i.test(lines[idx + 1] || "") ||
      /animation-timeline\s*:/i.test(lines[idx + 2] || "");
    if (isLinearKeyword && !isAllowedLinearContext) {
      add(
        lineNo,
        "warn",
        "no-linear-spatial-ease",
        line,
        "Avoid `linear` easing for UI entrances/exits (feels robotic); use `cubic-bezier(0.22, 1, 0.36, 1)` or spring `linear(...)`."
      );
    }

    // 6. Deprecated APIs
    if (/from\s+["']framer-motion["']/i.test(line)) {
      add(lineNo, "warn", "deprecated-framer-motion", line, 'Migrate import from `"framer-motion"` to `"motion/react"` (`npm install motion`).');
    }
    if (/\buseAnimation\s*\(/i.test(line)) {
      add(lineNo, "warn", "deprecated-useAnimation", line, "`useAnimation()` is deprecated in Motion; replace with `useAnimate()`.");
    }
    if (/\bmotion-path\s*:/i.test(line)) {
      add(lineNo, "error", "deprecated-motion-path", line, "CSS `motion-path` is obsolete; use standard `offset-path`.");
    }
  });

  // 7. File-level missing prefers-reduced-motion check when significant motion is declared
  const animationDecls = (content.match(/@keyframes\b|transition\s*:|gsap\.(?:to|from|timeline)\b|<motion\./g) || []).length;
  if ((hasKeyframesOrTransition || animationDecls >= 2) && !hasReducedMotionGuard) {
    const firstIdx = content.search(/@keyframes\b|transition\s*:|gsap\.(?:to|from|timeline)\b|<motion\./);
    add(
      firstIdx >= 0 ? lineNumberAt(content, firstIdx) : 1,
      "warn",
      "missing-reduced-motion",
      path.basename(filePath),
      "No `prefers-reduced-motion` guard found in file with animations (add `@media (prefers-reduced-motion: reduce)`, `<MotionConfig reducedMotion=\"user\">`, or `gsap.matchMedia()`)."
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
