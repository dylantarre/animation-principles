# Animation Principles

**Disney's 12 principles of animation, as skills for AI coding agents.** Your agent knows the names of the principles, but it still ships stiff, linear motion. These skills give it the timing, physics, and restraint to do better.

[![GitHub stars](https://img.shields.io/github/stars/dylantarre/animation-principles?style=flat&logo=github&label=stars&color=e3b341)](https://github.com/dylantarre/animation-principles/stargazers)
[![Skill installs on skills.sh](https://skills.sh/b/dylantarre/animation-principles)](https://skills.sh/dylantarre/animation-principles)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

<a href="https://dylantarre.github.io/animation-principles/examples/pips-leap.html"><img src="./assets/demos/mascot-landing.gif" width="680" alt="Pip the puffin jumps in both panes. On the left he slides up and down stiffly. On the right he crouches, stretches, leaps, and squashes on landing."></a>

*Same character, same jump. On the right: a crouch, a stretched leap, a squash that keeps its volume, and a scarf that trails behind.*

```bash
npx skills add dylantarre/animation-principles/v2
```

**[Try the live demo →](https://dylantarre.github.io/animation-principles/examples/pips-leap.html)** Click through all 12 principles, one frame at a time.

Works with Claude Code, OpenAI Codex, Google Antigravity, Cursor, OpenCode, Cline, and anything else that reads the open [Agent Skills](https://agentskills.io) format.

---

## More Before and After

### UI controls and popovers (`micro-interactions` + `web-motion-design`)
*70ms press squash → trigger-anchored spring popover (`transform-origin: 50% 0%`) → capped `+35ms` row stagger → crisp 130ms ease-in exit.*

![Button and popover before and after](./assets/demos/button-popover.gif)

### Staging and choreography (`animation-principles` + `motion-react`)
*Hero leads first → supporting rows cascade with capped overlap → secondary badge pop after container settles.*

![Staggered reveal before and after](./assets/demos/staggered-reveal.gif)

---

## Installation

```bash
# All 12 skills
npx skills add dylantarre/animation-principles/v2

# Just one
npx skills add dylantarre/animation-principles/v2 --skill video-motion-graphics

# For a specific agent
npx skills add dylantarre/animation-principles/v2 --agent codex
```

**Claude Code plugin**

```
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

**Any other agent:** point it at [AGENTS.md](./AGENTS.md), which routes each task to the right skill.

---

## Already Using v1?

**Nothing changes for you.** All 144 original skills are still here, at the same paths, and the commands you already use still work:

```bash
npx skills add dylantarre/animation-principles                          # the full collection
npx skills add dylantarre/animation-principles --skill framer-motion    # one original skill
```

v2 is a separate, smaller set in [`v2/`](./v2/skills), because 144 descriptions are more than most agents can load at startup. Nine skills carry on under the same name, so `npx skills update` brings them up to v2, with the original guide kept inside. The rest stay exactly as they were.

In Claude Code, the original set is also available as a plugin: `/plugin install animation-principles-classic@animation-principles`

Browse the originals in the [v1 index](./docs/index.md), or see the [full map](./CHANGELOG.md#v1--v2-skill-map).

| If you used | The newer version is |
|---|---|
| `motion-designer`, `character-appeal`, `timing-mastery` | [`animation-principles`](./v2/skills/animation-principles/SKILL.md) |
| `framer-motion`, `motion-one`, `popmotion`, `react-spring` | [`motion-react`](./v2/skills/motion-react/SKILL.md) |
| `after-effects`, `filmmaker` | [`video-motion-graphics`](./v2/skills/video-motion-graphics/SKILL.md) |
| `game-designer` | [`game-development`](./v2/skills/game-development/SKILL.md) |
| `css-native`, `page-transitions`, `lottie-bodymovin` | [`web-motion-design`](./v2/skills/web-motion-design/SKILL.md) |

---

## The 12 Skills

Each one is a short file that loads only when it's needed, backed by deeper reference guides.

| Skill | Focus | Modern 2026–2027 Coverage |
|-------|-------|---------------------------|
| [`animation-principles`](./v2/skills/animation-principles/SKILL.md) | Core physical craft & router | Volume-preserving squash/stretch, arcs, anticipation, industry & user-context restraint matrices, anti-slop guardrails |
| [`video-motion-graphics`](./v2/skills/video-motion-graphics/SKILL.md) | Frame-based video & film | **Remotion** (`spring`, `interpolate`), Canvas/FFmpeg, **AI video prompting** (Veo/Sora/Kling/Seedance), After Effects expressions |
| [`mobile-touch`](./v2/skills/mobile-touch/SKILL.md) | Native mobile gestures | **SwiftUI** (`KeyframeAnimator`, `.spring`, `.sensoryFeedback`), **Jetpack Compose**, **React Native Reanimated** worklets, velocity projection |
| [`web-motion-design`](./v2/skills/web-motion-design/SKILL.md) | Native web & UI surfaces | CSS `linear()` springs, `@starting-style`, `interpolate-size`, **View Transitions API**, WAAPI, D3/Chart.js, Rive, dotLottie, Anime.js v4 |
| [`micro-interactions`](./v2/skills/micro-interactions/SKILL.md) | Everyday controls (`<=300ms`) | Tactile buttons (compositor-only shadows), toggles, overlapping checkboxes, tooltips, decaying error shakes |
| [`motion-react`](./v2/skills/motion-react/SKILL.md) | React & vanilla JS Motion | Modern `motion/react` + vanilla `motion` (replaces legacy `framer-motion`, `motion-one`, `popmotion`), `layoutId`, `<MotionConfig>` |
| [`gsap-greensock`](./v2/skills/gsap-greensock/SKILL.md) | Complex timelines & SVG | All free GSAP plugins (`Flip`, `SplitText`, `MorphSVG`, `DrawSVG`, `MotionPathPlugin`), `useGSAP()`, `gsap.matchMedia()` |
| [`scroll-animations`](./v2/skills/scroll-animations/SKILL.md) | Scroll-linked motion | Native CSS **Scroll-Driven Animations** (`scroll()`, `view()`), Motion `useScroll`, GSAP ScrollTrigger (zero scroll-hijacking) |
| [`game-development`](./v2/skills/game-development/SKILL.md) | Game feel & juice | 60fps startup/active/recovery frame data, hit-stop, enemy tells vs. instant player input, Godot 4, Unity, Unreal, Canvas |
| [`3d-spatial`](./v2/skills/3d-spatial/SKILL.md) | 3D & spatial computing | Three.js / React Three Fiber / WebGPU (`sx = sz = 1/sqrt(sy)`, zero-alloc `useFrame`), Blender `bpy`, VisionOS/XR 90–120fps comfort |
| [`accessible-motion`](./v2/skills/accessible-motion/SKILL.md) | Vestibular & WCAG 2.2 safety | Production 4-strategy decision tree (Keep / Substitute / Dampen / Remove), live `matchMedia` listener, framework gating |
| [`audit-motion`](./v2/skills/audit-motion/SKILL.md) | Debugging & visual verification | Automated static linting (`audit-motion.mjs`) + headless keyframe filmstrip & reduced-motion capture (`capture-frames.mjs`) |

---

## Automated Verification Tools (Zero npm Dependencies)

Bundled inside `v2/skills/animation-principles/scripts/` (requires only Node ≥ 18 for static audit; Node ≥ 22 + local Chrome/Chromium for visual filmstrips):

```bash
# 1. Static audit for transition: all, layout/paint thrashing, linear eases,
#    deprecated framer-motion / motion-path, and missing prefers-reduced-motion
node v2/skills/animation-principles/scripts/audit-motion.mjs src/

# 2. Capture a 2-row keyframe contact sheet (default + prefers-reduced-motion: reduce)
node v2/skills/animation-principles/scripts/capture-frames.mjs ./assets/demos/demos.html \
  --out /tmp/motion-filmstrip.png --duration 600 --frames 6
```

---

## What's New in v2.0

- **About 80% less to load at startup.** 12 broad skills instead of 144 narrow ones. The originals are still here.
- **Current APIs.** `motion/react`, SwiftUI, Jetpack Compose, Reanimated, Remotion, AI video prompts, React Three Fiber, and modern CSS (`linear()`, `@starting-style`, View Transitions, scroll-driven animations).
- **Checks its own work.** A static audit and a filmstrip capture let the agent look at real frames.
- **Works across agents.** Packaged for Claude Code and tested with Codex, plus an `AGENTS.md` for everything else.

See the [changelog](./CHANGELOG.md) for the details.

---

## Star History

<a href="https://star-history.com/#dylantarre/animation-principles&amp;Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=dark">
    <img src="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=light" width="680" alt="Line chart of GitHub stars over time for dylantarre/animation-principles">
  </picture>
</a>

---

## Contributing & Credits

See [CONTRIBUTING.md](./CONTRIBUTING.md). Validate any PR locally with:

```bash
node evals/validate.mjs
```

Based on the 12 Principles of Animation codified by Ollie Johnston and Frank Thomas in *The Illusion of Life: Disney Animation* (1981). Released under the [MIT License](./LICENSE).
