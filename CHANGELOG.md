# Changelog

All notable changes to the **Animation Principles** skill repository are documented here.

## [2.0.0] - 2026-12-30

A complete architectural and technical overhaul for the 2026–2027 multi-agent ecosystem (**Claude Code**, **OpenAI Codex**, **Google Antigravity**, **DeepSeek** coding agents, and `skills.sh`).

### Compatibility

**No breaking changes.** Every v1 skill name, file path, and docs page still works.

- All 144 v1 skills stay at their original paths. 135 are unchanged apart from a `metadata.internal` flag, which keeps them out of the default install while leaving them installable with `--skill <name>`.
- Nine skills keep their name and path and now carry v2 content: `3d-spatial`, `accessible-motion`, `game-development`, `gsap-greensock`, `micro-interactions`, `mobile-touch`, `scroll-animations`, `video-motion-graphics`, and `web-motion-design`. Each one keeps its v1 text in `references/v1-guide.md`, and still triggers on everything it did in v1.
- `INSTALL_INTERNAL_SKILLS=1 npx skills add dylantarre/animation-principles --skill '*'` installs the full set.
- `evals/validate.mjs` fails if any v1 skill or docs page is removed, moved, renamed, or edited.

### Changed

- A plain install now gives you **12 current skills** instead of 144. Startup descriptions drop from 18,394 characters, which overflowed some agents' budgets, to about 3,100.
- Three skills are new: `animation-principles`, `motion-react`, and `audit-motion`.

### Added
- **Cross-harness packaging:**
  - `.claude-plugin/marketplace.json` and `.claude-plugin/plugin.json` for native Claude Code `/plugin marketplace add`.
  - Root `AGENTS.md` for Codex, Antigravity, DeepSeek harnesses (OpenCode, Cline, Roo), and Claude Code fallback.
  - Strict vendor-neutral `agentskills.io` YAML frontmatter across all 12 skills.
- **Automated Verification Scripts (`skills/animation-principles/scripts/`):**
  - `audit-motion.mjs`: Zero-dependency static auditor catching `transition: all`, layout/paint-thrashing properties, `linear` UI eases, excessive durations, deprecated APIs (`framer-motion`, `useAnimation`, `motion-path`), and missing `prefers-reduced-motion` guards.
  - `capture-frames.mjs`: Zero-dependency Chrome CDP headless keyframe filmstrip generator producing a 2-row contact sheet (default motion + `prefers-reduced-motion: reduce`).
- **`audit-motion` skill** for structured PR reviews, jank triage, and visual frame verification.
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

### v1 → v2 Skill Map

The v1 skills on the left still install by name. The right column is where newer guidance lives.

| v1 Category / Skill | v2 Location |
|---------------------|-------------|
| `01-by-domain/video-motion-graphics`, `09/after-effects`, `03/filmmaker` | `skills/01-by-domain/video-motion-graphics/` |
| `01-by-domain/mobile-touch` | `skills/01-by-domain/mobile-touch/` |
| `01-by-domain/web-motion-design`, `page-transitions`, `data-visualization`, `09/css-native`, `rive-animations`, `lottie-bodymovin`, `anime-js` | `skills/01-by-domain/web-motion-design/` + `references/` |
| `01-by-domain/micro-interactions`, `05/hover-interactions`, `feedback-indicators`, `loading-states` | `skills/01-by-domain/micro-interactions/` |
| `09/framer-motion`, `motion-one`, `popmotion`, `react-spring` | `skills/motion-react/` |
| `09/gsap-greensock` | `skills/09-by-tool-framework/gsap-greensock/` |
| `05/scroll-animations` | `skills/05-by-animation-type/scroll-animations/` |
| `01/game-development`, `03/game-designer` | `skills/01-by-domain/game-development/` |
| `01/3d-spatial` | `skills/01-by-domain/3d-spatial/` |
| `01/accessible-motion`, `12/accessibility-issues`, `motion-sickness` | `skills/01-by-domain/accessible-motion/` |
| `12/implementation-debugging`, `performance-optimization`, `timing-calibration` | `skills/audit-motion/` |
| `02-by-thinking-style`, `03-by-role-persona`, `04-by-skill-level`, `06-by-emotional-outcome`, `07-by-ui-element`, `08-by-industry`, `10-by-time-scale`, `11-by-principle-focus`, `universal-*` | Distilled into `skills/animation-principles/references/` and `skills/01-by-domain/web-motion-design/references/ui-element-recipes.md` |

---

## [1.0.0] - 2025-12-30

- Initial release of 144 skills across 12 categories teaching Disney's 12 Principles of Animation.
