# Changelog

All notable changes to the **Animation Principles** skill repository are documented here.

## [2.0.0] - 2026-12-30

A complete architectural and technical overhaul for the 2026–2027 multi-agent ecosystem (**Claude Code**, **OpenAI Codex**, **Google Antigravity**, **DeepSeek** coding agents, and `skills.sh`).

### Breaking / Structural Changes
- **Collapsed 144 overlapping nested skills into 12 flat progressive-disclosure skills (`skills/<name>/SKILL.md`)** plus 14 on-demand `references/` modules and 2 zero-dependency verification scripts.
  - Reduces Level 1 startup metadata from **18,394 chars** (which overflowed context budgets and caused silent truncation/routing collisions) down to **~3,400 chars**.
  - Eliminated 144 verbatim duplicate markdown files in `docs/`.
- **Fixed 12 spec-violating skill names** from v1 (`04-by-skill-level/*` previously used spaces and capitals, breaking `agentskills.io` validation and `skills.sh` slugs).

### Added
- **Cross-harness packaging:**
  - `.claude-plugin/marketplace.json` and `.claude-plugin/plugin.json` for native Claude Code `/plugin marketplace add`.
  - Root `AGENTS.md` for Codex, Antigravity, DeepSeek harnesses (OpenCode, Cline, Roo), and Claude Code fallback.
  - Strict vendor-neutral `agentskills.io` YAML frontmatter across all 12 skills.
- **Automated Verification Scripts (`skills/animation-principles/scripts/`):**
  - `audit-motion.mjs`: Zero-dependency static auditor catching `transition: all`, layout/paint-thrashing properties, `linear` UI eases, excessive durations, deprecated APIs (`framer-motion`, `useAnimation`, `motion-path`), and missing `prefers-reduced-motion` guards.
  - `capture-frames.mjs`: Zero-dependency Chrome CDP headless keyframe filmstrip generator producing a 2-row contact sheet (default motion + `prefers-reduced-motion: reduce`).
- **New `audit-motion` skill** for structured PR reviews, jank triage, and visual frame verification.
- **Visual before/after demos** (`assets/demos/mascot-landing.gif`, `button-popover.gif`, `staggered-reveal.gif`, and interactive `demos.html`).
- **Evaluation suite (`evals/`):** 12 benchmark prompts (`evals/prompts.json`), 5-axis rubric (`evals/rubric.md`), and automated repo validator (`evals/validate.mjs`).
- **Localized Chinese README** (`README.zh-CN.md`).

### Modernized (2026–2027 Tech Overhaul)
- **`video-motion-graphics`:** Added Remotion (`spring`, `interpolate`, deterministic frame rules), Canvas/FFmpeg encoding, and AI video prompt direction (Veo, Sora, Kling, Seedance) alongside expanded After Effects expressions.
- **`mobile-touch`:** Replaced legacy UIKit (`UIView.animate`) and Android XML views with SwiftUI (`KeyframeAnimator`, `.spring`, `matchedGeometryEffect`, `.sensoryFeedback`), Jetpack Compose (`SpringSpec`, `graphicsLayer`), React Native Reanimated worklets, and velocity projection math.
- **`motion-react`:** Consolidated legacy `framer-motion`, `motion-one`, and `popmotion` into modern `motion/react` + vanilla `motion`, replaced deprecated `useAnimation` with `useAnimate`, added `<MotionConfig reducedMotion="user">`, and removed `boxShadow`/`filter: blur()` anti-patterns.
- **`web-motion-design`:** Fixed deprecated `motion-path` → `offset-path`; added CSS `linear()` spring curves, `@starting-style`, `interpolate-size`, View Transitions API, WAAPI, plus consolidated UI element, D3/Chart.js data viz, Rive, dotLottie, and Anime.js v4 references.
- **`gsap-greensock`:** Updated for 100% free GSAP plugins (`Flip`, `SplitText`, `MorphSVG`, `DrawSVG`, `MotionPathPlugin`), `useGSAP()` React cleanup, and `gsap.matchMedia()` reduced motion.
- **`scroll-animations`:** Led with native CSS Scroll-Driven Animations (`animation-timeline: scroll() / view()`) + progressive `@supports` enhancement.
- **`3d-spatial`:** Added React Three Fiber / Three.js / WebGPU with true 3D volume conservation (`sx = sz = 1/sqrt(sy)`) and zero-allocation `useFrame` damping.
- **`accessible-motion`:** Rewritten from pedagogy into a production 4-strategy decision tree (Keep / Substitute / Dampen / Remove) with live `MediaQueryList` listeners and `0.01ms` lifecycle safety.

### v1 → v2 Skill Migration Map

| v1 Category / Skill | v2 Location |
|---------------------|-------------|
| `01-by-domain/video-motion-graphics`, `09/after-effects`, `03/filmmaker` | `skills/video-motion-graphics/` |
| `01-by-domain/mobile-touch` | `skills/mobile-touch/` |
| `01-by-domain/web-motion-design`, `page-transitions`, `data-visualization`, `09/css-native`, `rive-animations`, `lottie-bodymovin`, `anime-js` | `skills/web-motion-design/` + `references/` |
| `01-by-domain/micro-interactions`, `05/hover-interactions`, `feedback-indicators`, `loading-states` | `skills/micro-interactions/` |
| `09/framer-motion`, `motion-one`, `popmotion`, `react-spring` | `skills/motion-react/` |
| `09/gsap-greensock` | `skills/gsap-greensock/` |
| `05/scroll-animations` | `skills/scroll-animations/` |
| `01/game-development`, `03/game-designer` | `skills/game-development/` |
| `01/3d-spatial` | `skills/3d-spatial/` |
| `01/accessible-motion`, `12/accessibility-issues`, `motion-sickness` | `skills/accessible-motion/` |
| `12/implementation-debugging`, `performance-optimization`, `timing-calibration` | `skills/audit-motion/` |
| `02-by-thinking-style`, `02-by-user-context`, `04-by-skill-level`, `06-by-emotional-outcome`, `07-by-ui-element`, `08-by-industry`, `10-by-time-scale`, `11-by-principle-focus`, `universal-*` | Distilled into `skills/animation-principles/references/` and `skills/web-motion-design/references/ui-element-recipes.md` |

---

## [1.0.0] - 2025-12-30

- Initial release of 144 skills across 12 categories teaching Disney's 12 Principles of Animation.
