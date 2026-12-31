# Contributing to Animation Principles

Contributions that improve physical motion calibration, modern platform recipes, verification tooling, or evaluation cases are welcome.

## Architecture Principles (v2.0)

1. **Progressive disclosure over skill sprawl:** Keep top-level skills lean (`skills/<name>/SKILL.md`, under 500 lines) so startup Level 1 metadata stays compact across all harnesses. Put extended lookup tables, platform guides, and migration sheets in `references/*.md`.
2. **Strict `agentskills.io` frontmatter:** Use only standard keys (`name`, `description`, `license`, `compatibility`, `metadata`). `name` must be lowercase kebab-case matching the directory name. Do not add vendor-only keys.
3. **Model-agnostic phrasing:** Write direct imperative instructions that work identically on **Claude Code**, **OpenAI Codex**, **Google Antigravity**, **DeepSeek**, and other coding agents.
4. **Numbers over adjectives:** Prefer calibrated durations, spring configs, cubic-bezier curves, and explicit `Never Ship` rules over generic prose.
5. **No anti-patterns in examples:** Every code snippet must animate compositor-safe properties (`transform`, `opacity`, `clip-path`) and respect `prefers-reduced-motion`.
6. **Never break v1:** The `skills/NN-by-*/` folders and `docs/` hold v1 skills that people still install and update. Don't edit, move, rename, or delete them. The validator enforces this through `evals/v1-compat.json`.

## Validation Checklist

Run the automated validator before opening a pull request:

```bash
node evals/validate.mjs
```

If adding or updating demo animations, verify them with the bundled tools:

```bash
node v2/skills/animation-principles/scripts/audit-motion.mjs <your-file>
node v2/skills/animation-principles/scripts/capture-frames.mjs <your-demo.html> --out /tmp/filmstrip.png
```
