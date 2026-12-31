# Animation Principles v2.0

**Disney's 12 Principles of Animation for AI coding and design agents.**

Works out of the box with **Claude Code**, **OpenAI Codex**, **Antigravity**, **DeepSeek** coding agents, Cursor, and any harness supporting the open [`agentskills.io`](https://agentskills.io) + `AGENTS.md` standard.

[![Skills](https://img.shields.io/badge/skills-12_progressive-blue)](#the-12-skills)
[![Context Budget](https://img.shields.io/badge/L1_metadata-~3.4KB-brightgreen)](#whats-new-in-v20)
[![Spec](https://img.shields.io/badge/spec-agentskills.io-purple)](https://agentskills.io)
[![License](https://img.shields.io/badge/license-MIT-yellow)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

---

## Before & After

Frontier LLMs already know the textbook names of Disney's 12 principles, yet by default they still ship linear translates, `scale(0)` popovers from center, `transition: all`, and simultaneous flat fades. **Animation Principles v2.0** gives agents calibrated physics, volume-preserving squash/stretch, modern 2026–2027 APIs, anti-slop guardrails, and automated visual verification.

### 1. Bodied / Mascot Motion (`animation-principles`)
*Anticipation crouch → stretched parabolic arc → contact-anchored volume-preserving squash (`sx · sy = 1`) → overlapping ears & reactive ground shadow.*

![Mascot jump before and after](./assets/demos/mascot-landing.gif)

### 2. Tactile UI Controls & Popovers (`micro-interactions` + `web-motion-design`)
*70ms press squash → trigger-anchored spring popover (`transform-origin: 50% 0%`) → capped `+35ms` row stagger → crisp 130ms ease-in exit.*

![Button and popover before and after](./assets/demos/button-popover.gif)

### 3. Choreography & Staging (`animation-principles` + `motion-react`)
*Hero leads first → supporting rows cascade with capped overlap → secondary badge pop after container settles.*

![Staggered reveal before and after](./assets/demos/staggered-reveal.gif)

*(Interactive demos: [examples/pips-leap.html](./examples/pips-leap.html) · [assets/demos/demos.html](./assets/demos/demos.html))*

---

## Installation

### Universal CLI (`skills.sh` — Claude Code, Codex, Antigravity, Cursor & more)

```bash
# Install all 12 skills (recommended — only ~3.4KB total Level 1 metadata)
npx skills add dylantarre/animation-principles

# Or install a single skill selectively
npx skills add dylantarre/animation-principles --skill video-motion-graphics
```

### Claude Code (Native Plugin Marketplace)

```bash
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

### OpenAI Codex

```bash
npx skills add dylantarre/animation-principles --agent codex
# Or copy skills/ into .agents/skills/ (or $CODEX_HOME/skills/)
```

### Google Antigravity

```bash
# Antigravity discovers .agents/skills/*/SKILL.md and root AGENTS.md automatically
git clone https://github.com/dylantarre/animation-principles.git /tmp/ap \
  && mkdir -p .agents/skills && cp -R /tmp/ap/skills/* .agents/skills/
```

### DeepSeek (OpenCode, Cline, Roo Code, Aider & API Agents)

All 12 skills use the **strict vendor-neutral `agentskills.io` frontmatter subset** plus a root [AGENTS.md](./AGENTS.md) with zero model-specific phrasing, crisp numeric calibration tables, and unambiguous DO/DON'T rules:

```bash
# Copy into .agents/skills/ for OpenCode / Roo / Cline, or attach AGENTS.md + target SKILL.md
npx skills add dylantarre/animation-principles
```

---

## The 12 Skills

v2.0 replaces v1's 144 overlapping files (18.4 KB of startup metadata that triggered context truncation and routing collisions) with **12 flat, progressive-disclosure skills**—backed by 14 on-demand `references/` guides and 2 zero-dependency verification scripts.

| Skill | Focus | Modern 2026–2027 Coverage |
|-------|-------|---------------------------|
| [`animation-principles`](./skills/animation-principles/SKILL.md) | Core physical craft & router | Volume-preserving squash/stretch, arcs, anticipation, industry & user-context restraint matrices, anti-slop guardrails |
| [`video-motion-graphics`](./skills/video-motion-graphics/SKILL.md) | Frame-based video & film | **Remotion** (`spring`, `interpolate`), Canvas/FFmpeg, **AI video prompting** (Veo/Sora/Kling/Seedance), After Effects expressions |
| [`mobile-touch`](./skills/mobile-touch/SKILL.md) | Native mobile gestures | **SwiftUI** (`KeyframeAnimator`, `.spring`, `.sensoryFeedback`), **Jetpack Compose**, **React Native Reanimated** worklets, velocity projection |
| [`web-motion-design`](./skills/web-motion-design/SKILL.md) | Native web & UI surfaces | CSS `linear()` springs, `@starting-style`, `interpolate-size`, **View Transitions API**, WAAPI, D3/Chart.js, Rive, dotLottie, Anime.js v4 |
| [`micro-interactions`](./skills/micro-interactions/SKILL.md) | Everyday controls (`<=300ms`) | Tactile buttons (compositor-only shadows), toggles, overlapping checkboxes, tooltips, decaying error shakes |
| [`motion-react`](./skills/motion-react/SKILL.md) | React & vanilla JS Motion | Modern `motion/react` + vanilla `motion` (replaces legacy `framer-motion`, `motion-one`, `popmotion`), `layoutId`, `<MotionConfig>` |
| [`gsap-greensock`](./skills/gsap-greensock/SKILL.md) | Complex timelines & SVG | All free GSAP plugins (`Flip`, `SplitText`, `MorphSVG`, `DrawSVG`, `MotionPathPlugin`), `useGSAP()`, `gsap.matchMedia()` |
| [`scroll-animations`](./skills/scroll-animations/SKILL.md) | Scroll-linked motion | Native CSS **Scroll-Driven Animations** (`scroll()`, `view()`), Motion `useScroll`, GSAP ScrollTrigger (zero scroll-hijacking) |
| [`game-development`](./skills/game-development/SKILL.md) | Game feel & juice | 60fps startup/active/recovery frame data, hit-stop, enemy tells vs. instant player input, Godot 4, Unity, Unreal, Canvas |
| [`3d-spatial`](./skills/3d-spatial/SKILL.md) | 3D & spatial computing | Three.js / React Three Fiber / WebGPU (`sx = sz = 1/sqrt(sy)`, zero-alloc `useFrame`), Blender `bpy`, VisionOS/XR 90–120fps comfort |
| [`accessible-motion`](./skills/accessible-motion/SKILL.md) | Vestibular & WCAG 2.2 safety | Production 4-strategy decision tree (Keep / Substitute / Dampen / Remove), live `matchMedia` listener, framework gating |
| [`audit-motion`](./skills/audit-motion/SKILL.md) | Debugging & visual verification | Automated static linting (`audit-motion.mjs`) + headless keyframe filmstrip & reduced-motion capture (`capture-frames.mjs`) |

---

## Automated Verification Tools (Zero npm Dependencies)

Bundled inside `skills/animation-principles/scripts/` (requires only Node ≥ 18 for static audit; Node ≥ 22 + local Chrome/Chromium for visual filmstrips):

```bash
# 1. Static audit for transition: all, layout/paint thrashing, linear eases,
#    deprecated framer-motion / motion-path, and missing prefers-reduced-motion
node skills/animation-principles/scripts/audit-motion.mjs src/

# 2. Capture a 2-row keyframe contact sheet (default + prefers-reduced-motion: reduce)
node skills/animation-principles/scripts/capture-frames.mjs ./assets/demos/demos.html \
  --out /tmp/motion-filmstrip.png --duration 600 --frames 6
```

---

## What's New in v2.0

- **81% less startup context bloat:** Collapsed 144 templated files (18,394 chars of Level 1 descriptions) into 12 flat skills (~3,400 chars) + 14 on-demand `references/` modules.
- **Strict cross-harness compatibility:** Validated against `agentskills.io`, Claude Code plugin manifests, `AGENTS.md` (Codex / Antigravity / DeepSeek), and fixed the 12 broken `04-by-skill-level` slugs from v1.
- **2026–2027 API overhaul:** Replaced `framer-motion`/`motion-one`/`popmotion` with `motion/react`, replaced UIKit/XML views with SwiftUI/Compose/Reanimated, added Remotion + AI video direction, modern CSS (`linear()`, `@starting-style`, `interpolate-size`, View Transitions, `scroll()`/`view()`), Three.js/R3F, and removed `boxShadow`/`filter: blur()` anti-patterns.
- **Benchmarks & validation:** Added [`evals/prompts.json`](./evals/prompts.json), [`evals/rubric.md`](./evals/rubric.md), and `node evals/validate.mjs`.

See [CHANGELOG.md](./CHANGELOG.md) for the complete v1 → v2 skill migration map.

---

## Contributing & Credits

See [CONTRIBUTING.md](./CONTRIBUTING.md). Validate any PR locally with:

```bash
node evals/validate.mjs
```

Based on the 12 Principles of Animation codified by Ollie Johnston and Frank Thomas in *The Illusion of Life: Disney Animation* (1981). Released under the [MIT License](./LICENSE).
