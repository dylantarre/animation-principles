# Changelog

## [2.0.0] - 2026-12-30

Six new skills in `v2/`, written from scratch. The 144 original skills are unchanged.

### Nothing changes for v1

- `skills/` and `docs/` are byte-for-byte what v1.0.0 shipped, and `evals/validate.mjs` fails if that stops being true.
- The new skills use new names, so installing or updating never replaces a v1 skill.
- In Claude Code, the originals are also available as a plugin, `animation-principles-classic`.

### New

- **Six skills:** `animation-principles`, `web-motion`, `mobile-motion`, `video-motion`, `game-motion`, and `motion-audit`. Agents load about 1,800 characters of descriptions at startup, down from 18,394.
- **Your project comes first.** The skills look for existing motion, tokens, and libraries, and reuse them.
- **Restraint.** They ask whether something should move before asking how.
- **Frame capture.** `capture-frames.mjs` clicks, hovers, types, or scrolls, then steps time exactly and reports how each element moved.
- **Code scanner.** `audit-motion.mjs` reads CSS, Tailwind, Motion, GSAP, and WAAPI.
- **Current code** for Motion, GSAP, Tailwind, Radix, SwiftUI, Jetpack Compose, Reanimated, Remotion, After Effects, Three.js, Godot, Unity, and Blender.
- **Tested examples.** `evals/test-examples.mjs` compiles and runs them.
- A Chinese README, before-and-after demos, and an interactive page for the 12 principles.

### Where v1 topics live now

The v1 skills still install by name. This is where the newer guidance is.

| v1 skills | New skill |
|---|---|
| Principles, thinking styles, roles, emotions, industries, `character-appeal`, `timing-mastery`, `accessible-motion`, `motion-sickness` | `animation-principles` |
| `web-motion-design`, `micro-interactions`, `scroll-animations`, `page-transitions`, `data-visualization`, UI elements, `framer-motion`, `motion-one`, `react-spring`, `gsap-greensock`, `css-native` | `web-motion` |
| `mobile-touch` | `mobile-motion` |
| `video-motion-graphics`, `after-effects`, `filmmaker` | `video-motion` |
| `game-development`, `game-designer`, `3d-spatial` | `game-motion` |
| `implementation-debugging`, `performance-optimization`, `timing-calibration` | `motion-audit` |

---

## [1.0.0] - 2025-12-30

- Initial release of 144 skills across 12 categories teaching Disney's 12 Principles of Animation.
