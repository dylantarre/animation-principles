---
name: audit-motion
description: Audit, lint, and visually verify animations via static code checks (layout thrashing, transition-all, linear easing, reduced motion) and headless keyframe filmstrips. Use when reviewing motion PRs or fixing jank. Do NOT use solely to design new animations (use animation-principles).
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Audit & Visually Verify Motion

Never self-certify animation quality by reading CSS or React code alone. Use this two-pass workflow—**static code audit** followed by **visual keyframe filmstrip review**—to diagnose jank, AI motion slop, and accessibility gaps with concrete `file:line` findings.

## Pass 1: Automated Static Audit (Zero-Guesswork Linting)

Run the bundled zero-dependency static auditor against any file or directory:

```bash
node ../animation-principles/scripts/audit-motion.mjs <target-file-or-dir>
```

*(Adjust path relative to where the skill is installed, e.g. `.agents/v2/skills/animation-principles/scripts/audit-motion.mjs` or `~/.claude/v2/skills/animation-principles/scripts/audit-motion.mjs`.)*

What the auditor flags automatically:
- **`transition: all`** (unintended reflows and property leaks)
- **Layout/paint-thrashing animations** (`width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `box-shadow`, `filter: blur`)
- **`linear` easing** on transitions/animations (unless spinner/marquee/progress/scroll-linked)
- **Excessive UI durations** (`> 800 ms` on interactive controls)
- **Deprecated APIs** (`framer-motion` import, `useAnimation()`, CSS `motion-path`)
- **Missing `prefers-reduced-motion` guard** in files defining `@keyframes` or transitions

## Pass 2: Visual Keyframe Filmstrip Verification

When a local URL or standalone HTML page is available, capture a labeled keyframe contact sheet (default + `prefers-reduced-motion: reduce` pass):

```bash
# Evenly spaced captures:
node ../animation-principles/scripts/capture-frames.mjs <url-or-html-path> \
  --out /tmp/motion-filmstrip.png \
  --duration 1200 \
  --frames 6 \
  --trigger ".play-trigger"

# Or target exact key beats (e.g. crouch, launch, apex, impact squash, settle):
node ../animation-principles/scripts/capture-frames.mjs <url-or-html-path> \
  --out /tmp/motion-filmstrip.png \
  --at 0,240,480,960,1150 \
  --trigger ".play-trigger"
```

> Tip: `--trigger` clicks roughly `wait + 150ms` after navigation (default ~300ms) and errors if the selector matches nothing. If your page autoplays on load, either omit `--trigger` or delay autoplay past `500ms` so it doesn't collide with the trigger click.

Open the generated filmstrip PNG and inspect **every frame** honestly against the 5-point visual rubric (do not rubber-stamp):

1. **Staging & Silhouette:** Does the eye immediately know where to look? Are there accidental overlaps, text clipping, or off-origin scaling glitches?
2. **Physics & Volume (if bodied/expressive):** Do landing/stretch frames preserve approximate volume (`scaleX * scaleY ≈ 1`) and stay anchored to their contact surface?
3. **Pacing & Slow-In/Slow-Out:** Is spacing unequal between evenly timed captures (closer near start/end, wider in mid-flight)? Equal spacing across all 6 frames means robotic linear motion!
4. **Overlap & Restraint:** Do child/secondary elements settle slightly after the hero without turning chaotic or dragging past `350 ms` for routine UI?
5. **Reduced-Motion Parity:** In the bottom reduced-motion row, is all spatial travel eliminated while final state/visibility remains 100% readable?

## Audit Output Format

Report findings tersely with exact `file:line`, quoted offending snippet, why it hurts motion feel/perf/a11y, and the minimal drop-in fix. Do not perform drive-by refactors of unrelated styling.

```markdown
### Motion Audit Report

- **src/components/Card.css:18** — `transition: all 0.4s linear;`
  - *Why:* `all` animates layout/paint properties unexpectedly; `linear` feels robotic; `400ms` feels sluggish for card hover.
  - *Fix:* `transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out;`

- **src/components/Modal.tsx:42** — `animate={{ filter: "blur(4px)", boxShadow: "..." }}`
  - *Why:* Per-frame blur and shadow repaints drop frames on mobile/integrated GPUs.
  - *Fix:* Animate backdrop `opacity` and a pre-rendered shadow pseudo-element's `opacity`.

- **src/styles/animations.css** — Missing `@media (prefers-reduced-motion: reduce)`
  - *Why:* 4 `@keyframes` blocks have no vestibular-safe fallback.
  - *Fix:* Substitute spatial keyframes with `120ms` opacity fade or `0.01ms` duration override.
```

## Quick Triage Cheat Sheet ("Why Does It Feel Off?")

| Symptom | Root Cause | Fix |
|---------|------------|-----|
| Feels robotic / cheap | `linear` or symmetric `ease-in-out` on entrance | Switch entrance to `cubic-bezier(0.22, 1, 0.36, 1)` or spring |
| Feels sluggish / laggy | Duration `>300 ms` on UI control, or exit slower than enter | Cut UI enter to `160–240 ms`, exit to `110–160 ms` |
| Stutters / drops frames | Animating `width`, `height`, `top`, `box-shadow`, or `blur()` | Switch to `transform`, `opacity`, `clip-path`, or `Flip` |
| Feels detached / floaty | Wrong `transform-origin` (center instead of trigger/contact) | Anchor popovers at trigger edge; ground bounces at `50% 100%` |
| Feels broken on rapid clicks | Locked `setTimeout` / keyframe restart instead of interruptible state | Switch to CSS transitions or spring physics with velocity handoff |
| Feels chaotic / busy | Everything moves at once at equal speed | Lead with hero (`+0 ms`), stagger secondary `+35–50 ms`, cap cascade `≤250 ms` |
