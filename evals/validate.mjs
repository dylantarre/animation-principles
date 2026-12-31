#!/usr/bin/env node
/**
 * Repository validator for animation-principles v2.0:
 *  1. Validates all SKILL.md files against strict agentskills.io cross-harness spec
 *     (Claude Code, Codex, DeepSeek, Antigravity).
 *  2. Enforces startup Level 1 context budget (< 4,000 description chars total).
 *  3. Validates .claude-plugin/marketplace.json and plugin.json.
 *  4. Verifies all relative markdown links across README/AGENTS/CLAUDE/skills/evals.
 *  5. Checks every v1 skill and docs page still exists, unchanged, at its original path.
 *  6. Runs smoke tests on scripts/audit-motion.mjs against good & bad fixtures.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ALLOWED_FM_KEYS = new Set(["name", "description", "license", "compatibility", "metadata"]);
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let failures = 0;
function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures++;
}
function ok(msg) {
  console.log(`PASS: ${msg}`);
}

// 1. Validate the current skills
const skillsDir = path.join(ROOT, "v2/skills");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const skillDirs = fs.readdirSync(skillsDir).filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory()).sort();

if (skillDirs.length === 0) fail("No skill directories found in skills/");

let totalDescChars = 0;

for (const dir of skillDirs) {
  const skillFile = path.join(skillsDir, dir, "SKILL.md");
  if (!fs.existsSync(skillFile)) {
    fail(`Missing SKILL.md in v2/skills/${dir}`);
    continue;
  }
  const raw = fs.readFileSync(skillFile, "utf8");
  const lines = raw.split(/\r?\n/);
  if (lines.length > 500) {
    fail(`v2/skills/${dir}/SKILL.md exceeds 500-line ceiling (${lines.length} lines)`);
  }

  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) {
    fail(`v2/skills/${dir}/SKILL.md missing YAML frontmatter`);
    continue;
  }
  const fm = fmMatch[1];

  // Check top-level keys (strict open spec — no vendor-specific keys)
  for (const line of fm.split("\n")) {
    const km = line.match(/^([a-zA-Z0-9_-]+):/);
    if (km && !ALLOWED_FM_KEYS.has(km[1])) {
      fail(`v2/skills/${dir}/SKILL.md uses non-standard frontmatter key "${km[1]}" (breaks strict cross-harness parsers)`);
    }
  }

  // An unquoted ": " or " #" is invalid or truncated YAML, and strict installers skip the skill
  for (const line of fm.split("\n")) {
    const value = line.match(/^[a-zA-Z0-9_-]+:\s+(.*)$/)?.[1] ?? "";
    if (!/^["'|>]/.test(value) && /: | #|:$/.test(value)) fail(`v2/skills/${dir}/SKILL.md has unquoted YAML punctuation: ${line.slice(0, 60)}`);
  }

  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  if (!nameMatch) {
    fail(`v2/skills/${dir}/SKILL.md missing name`);
  } else {
    const name = nameMatch[1].trim().replace(/^["']|["']$/g, "");
    if (!NAME_RE.test(name) || name.length > 64) {
      fail(`v2/skills/${dir}/SKILL.md invalid name "${name}" (must be lowercase kebab-case <= 64 chars)`);
    }
    if (name !== dir) {
      fail(`v2/skills/${dir}/SKILL.md name "${name}" does not match directory "${dir}"`);
    }
  }

  if (!descMatch) {
    fail(`v2/skills/${dir}/SKILL.md missing description`);
  } else {
    const desc = descMatch[1].trim().replace(/^["']|["']$/g, "");
    totalDescChars += desc.length;
    if (desc.length < 40 || desc.length > 1024) {
      fail(`v2/skills/${dir}/SKILL.md description length ${desc.length} out of bounds (40..1024)`);
    }
    if (!/use when/i.test(desc)) {
      fail(`v2/skills/${dir}/SKILL.md description should include explicit "Use when..." trigger clause`);
    }
  }

  // Ensure no vendor-locked phrasing ("Claude should..." etc.) inside skill instructions
  if (/\b(?:Claude should|Tell Claude|Use Claude's)\b/i.test(raw)) {
    fail(`v2/skills/${dir}/SKILL.md contains model-specific phrasing; keep instructions harness-agnostic`);
  }
}

if (totalDescChars > 4000) {
  fail(`Total Level 1 description budget ${totalDescChars} chars exceeds 4,000-char target`);
} else {
  ok(`${skillDirs.length} skills pass strict agentskills.io spec (Level 1 budget: ${totalDescChars} chars)`);
}

// v1 compatibility: installs, updates and links from v1 must keep resolving
const compat = readJson("evals/v1-compat.json");
const failuresBefore = failures;
const sha = (text) => createHash("sha256").update(text).digest("hex");
const tree = (dir) =>
  Object.fromEntries(
    fs.readdirSync(dir, { recursive: true }).sort()
      .filter((f) => fs.statSync(path.join(dir, f)).isFile())
      .map((f) => [f, sha(fs.readFileSync(path.join(dir, f)))])
  );
for (const { path: rel, name, status, sha256, guideSha256 } of compat.skills) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail(`v1 skill removed or moved: ${rel}`);
    continue;
  }
  const raw = fs.readFileSync(full, "utf8");
  if (raw.match(/^name:\s*(.+)$/m)?.[1].trim() !== name) fail(`v1 skill renamed: ${rel}`);
  if (status === "frozen") {
    if (sha(raw) !== sha256) fail(`v1 skill changed: ${rel}`);
    continue;
  }
  const dir = path.dirname(full);
  const source = path.join(skillsDir, path.basename(dir));
  if (JSON.stringify(tree(dir)) !== JSON.stringify(tree(source))) {
    fail(`${path.dirname(rel)} is out of sync with v2. Run: node scripts/sync-v1-paths.mjs`);
  }
  const guide = path.join(dir, "references/v1-guide.md");
  if (!fs.existsSync(guide) || sha(fs.readFileSync(guide, "utf8")) !== guideSha256) fail(`v1 text missing or changed: ${rel}`);
}
for (const rel of compat.docs) {
  if (!fs.existsSync(path.join(ROOT, rel))) fail(`v1 docs page removed or moved: ${rel}`);
}
// A new skill under skills/ makes older installers stop before they reach the v1 folders
const v1Dirs = new Set(compat.skills.map((e) => path.dirname(e.path)));
for (const file of fs.readdirSync(path.join(ROOT, "skills"), { recursive: true })) {
  const dir = path.join("skills", path.dirname(file));
  if (path.basename(file) === "SKILL.md" && !v1Dirs.has(dir)) fail(`${dir}: new skills belong in v2/skills`);
}
const classic = readJson(".claude-plugin/marketplace.json").plugins.find((p) => p.name === "animation-principles-classic");
if (JSON.stringify(classic?.skills) !== JSON.stringify([...v1Dirs].map((d) => `./${d}`))) fail("marketplace.json must list every v1 skill in animation-principles-classic");

if (failures === failuresBefore) ok(`v1 compatibility: all ${compat.skills.length} skill names and ${compat.docs.length} docs pages intact at their original paths`);

// 2. Validate plugin manifests
for (const rel of [".claude-plugin/marketplace.json", "v2/.claude-plugin/plugin.json", "evals/prompts.json"]) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required manifest: ${rel}`);
    continue;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
    if (rel.endsWith("plugin.json") && (!parsed.name || !parsed.version || !parsed.description)) {
      fail(`${rel} missing required fields (name/version/description)`);
    }
    if (rel.endsWith("marketplace.json") && (!parsed.name || !Array.isArray(parsed.plugins) || parsed.plugins.length === 0)) {
      fail(`${rel} missing required fields (name/plugins)`);
    }
  } catch (err) {
    fail(`${rel} invalid JSON: ${err.message}`);
  }
}
ok("Plugin & eval JSON manifests valid");

// 3. Verify all relative markdown links & backtick reference paths
function walkMd(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(full, out);
    else if (e.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const mdFiles = walkMd(ROOT);
let linksChecked = 0;
for (const md of mdFiles) {
  const text = fs.readFileSync(md, "utf8").replace(/```[\s\S]*?```/g, "");
  const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(text)) !== null) {
    const rawTarget = m[1].trim().split(/\s+/)[0];
    if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    const cleanTarget = rawTarget.split("#")[0];
    if (!cleanTarget) continue;
    linksChecked++;
    const resolved = path.resolve(path.dirname(md), cleanTarget);
    if (!fs.existsSync(resolved)) {
      fail(`Broken link in ${path.relative(ROOT, md)} -> ${rawTarget}`);
    }
  }
  // Also validate backtick references to references/*.md and scripts/*.mjs inside SKILL.md
  if (md.endsWith("SKILL.md")) {
    const refRe = /`((?:\.\.\/)?(?:references|scripts)\/[a-zA-Z0-9._/-]+)`/g;
    let rm;
    while ((rm = refRe.exec(text)) !== null) {
      const target = rm[1];
      const resolved = path.resolve(path.dirname(md), target);
      linksChecked++;
      if (!fs.existsSync(resolved)) {
        fail(`Broken skill reference in ${path.relative(ROOT, md)} -> ${target}`);
      }
    }
  }
}
ok(`Checked ${linksChecked} local links/references across ${mdFiles.length} markdown files`);

// 4. Smoke test audit-motion.mjs on bad & good fixtures
const auditScript = path.join(ROOT, "v2/skills/animation-principles/scripts/audit-motion.mjs");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ap-eval-"));
try {
  const badCss = path.join(tmpDir, "bad.css");
  fs.writeFileSync(
    badCss,
    `/* prefers-reduced-motion comment must NOT satisfy guard */\n.card {\n  transition:\n    all 1.2s linear,\n    width 2s ease,\n    box-shadow 200ms ease;\n}\n@keyframes jank { from { height: 0; box-shadow: none; } to { height: 200px; box-shadow: 0 10px 20px #000; } }\n.arc { motion-path: path("M0 0 L10 10"); }\n`
  );
  let badJson = null;
  try {
    execFileSync(process.execPath, [auditScript, badCss, "--json"], { encoding: "utf8" });
    fail("audit-motion.mjs should exit non-zero on bad.css");
  } catch (e) {
    badJson = JSON.parse(e.stdout);
  }
  const rules = new Set((badJson?.findings || []).map((f) => f.rule));
  for (const expected of [
    "no-transition-all",
    "no-layout-paint-transition",
    "no-layout-paint-keyframe",
    "no-linear-spatial-ease",
    "excessive-ui-duration",
    "deprecated-motion-path",
    "missing-reduced-motion",
  ]) {
    if (!rules.has(expected)) {
      fail(`audit-motion.mjs missed expected rule "${expected}" on bad.css`);
    }
  }

  const badHtml = path.join(tmpDir, "bad.html");
  fs.writeFileSync(
    badHtml,
    `<!doctype html><script>el.animate([{ width: "100px" }, { width: "240px" }], { duration: 400 });</script>`
  );
  let badHtmlJson = null;
  try {
    execFileSync(process.execPath, [auditScript, badHtml, "--json"], { encoding: "utf8" });
    fail("audit-motion.mjs should exit non-zero on bad.html inline WAAPI layout animation");
  } catch (e) {
    badHtmlJson = JSON.parse(e.stdout);
  }
  const htmlRules = new Set((badHtmlJson?.findings || []).map((f) => f.rule));
  if (!htmlRules.has("no-layout-paint-js")) {
    fail('audit-motion.mjs missed "no-layout-paint-js" in inline HTML <script>');
  }

  const goodCss = path.join(tmpDir, "good.css");
  fs.writeFileSync(
    goodCss,
    `.btn { transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease-out; }\n.spinner { animation: spin 900ms linear infinite; }\n@media (prefers-reduced-motion: reduce) { .btn, .spinner { animation-duration: 0.01ms; transition-duration: 0.01ms; } }\n`
  );
  const goodOut = execFileSync(process.execPath, [auditScript, goodCss, "--json"], { encoding: "utf8" });
  const goodJson = JSON.parse(goodOut);
  if (goodJson.errors !== 0 || goodJson.warnings !== 0) {
    fail(`audit-motion.mjs reported false positives on good.css: ${JSON.stringify(goodJson.findings)}`);
  } else {
    ok("audit-motion.mjs passes true-positive and zero-false-positive smoke tests");
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`\nValidation failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nALL VALIDATIONS PASSED.");
