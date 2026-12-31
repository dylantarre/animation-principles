# Animation Principles — Agent Guide (`AGENTS.md`)

Universal instructions for AI coding and design agents (**Codex**, **Claude Code**, **Antigravity**, **DeepSeek**, and any `agentskills.io`-compatible harness).

## Repository Overview

12 progressive-disclosure skills encoding **Disney's 12 Principles of Animation** with calibrated timing/spring tables, modern 2026–2027 web/mobile/video/3D implementations, anti-slop guardrails, and automated static + visual verification.

## Skill Routing Table

Use the 12 skills below, in `v2/skills/`. The `skills/` folder is the v1 collection, kept so existing installs keep working. Don't add, edit, move, or delete anything there.

Load only the skill matching the user's active task (do not load all 12 simultaneously):

| Task | Skill Path |
|------|------------|
| Bodied/character motion, mascots, general Disney motion direction, industry/user restraint | `v2/skills/animation-principles/SKILL.md` |
| Remotion, Canvas/FFmpeg renders, After Effects expressions, AI video prompts (Veo/Sora/Kling) | `v2/skills/video-motion-graphics/SKILL.md` |
| iOS SwiftUI, Android Jetpack Compose, React Native Reanimated gestures & haptics | `v2/skills/mobile-touch/SKILL.md` |
| Modern CSS (`linear()`, `@starting-style`, `interpolate-size`, View Transitions), WAAPI, data viz, Rive/Lottie | `v2/skills/web-motion-design/SKILL.md` |
| Buttons, toggles, checkboxes, popovers, tooltips, badges, form validation (`<=300ms`) | `v2/skills/micro-interactions/SKILL.md` |
| React / vanilla JS animations with `motion` (`motion/react` — successor to Framer Motion & Motion One) | `v2/skills/motion-react/SKILL.md` |
| GSAP timelines, `Flip`, `SplitText`, `MorphSVG`, `MotionPathPlugin`, `useGSAP()` | `v2/skills/gsap-greensock/SKILL.md` |
| Native CSS Scroll-Driven Animations (`scroll()` / `view()`), Motion `useScroll`, ScrollTrigger | `v2/skills/scroll-animations/SKILL.md` |
| Game feel: frame data, anticipation tells, hit-stop, landing squash (Unity, Unreal, Godot, Canvas) | `v2/skills/game-development/SKILL.md` |
| Three.js / React Three Fiber / WebGPU, Blender `bpy`, VisionOS & XR 90–120fps comfort | `v2/skills/3d-spatial/SKILL.md` |
| Vestibular safety, WCAG 2.2 compliance, 4-strategy `prefers-reduced-motion` decision tree | `v2/skills/accessible-motion/SKILL.md` |
| Auditing, debugging, linting, or visually verifying animations via filmstrip capture | `v2/skills/audit-motion/SKILL.md` |

## Non-Negotiable Motion Guardrails

1. **Compositor-only properties:** Animate `transform`, `opacity`, and `clip-path`. Never ship `transition: all`, or animate DOM layout/paint properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`, or large `filter: blur()`). *(Drawn SVG/Canvas characters may update a lightweight vector path or canvas frame when transforms alone cannot bend a silhouette.)*
2. **Physical easing:** Never use `linear` for spatial UI entrances/exits (valid exceptions: spinners, marquees, constant progress bars, native scroll-linked timelines, and the horizontal X axis of a parabolic gravity jump/throw).
3. **Volume preservation:** When squashing/stretching bodied shapes, preserve area/volume (`scaleX * scaleY ≈ 1` in 2D; `scaleX = scaleZ = 1 / sqrt(scaleY)` in 3D) and anchor `transform-origin` at the contact edge.
4. **Reduced-motion parity:** Always ship a `prefers-reduced-motion: reduce` strategy (substitute spatial motion with opacity crossfade rather than breaking state visibility).
5. **Verify before declaring done:** Run `node v2/skills/animation-principles/scripts/audit-motion.mjs <path>` and, when a page is renderable, `node v2/skills/animation-principles/scripts/capture-frames.mjs <url-or-html>`.

## Repository Maintenance Commands

```bash
# Validate all 12 skills, manifests, local links, and audit-motion smoke tests
node evals/validate.mjs
```

## Authoring Rules for Contributors

- Keep every `v2/skills/<name>/SKILL.md` under 500 lines and strictly within the universal `agentskills.io` frontmatter subset (`name`, `description`, `license`, `compatibility`, `metadata`). Do not add vendor-only frontmatter keys.
- Nine v2 skills are mirrored to their v1 paths. After editing `v2/skills/`, run `node scripts/sync-v1-paths.mjs`.
- `name` must be lowercase kebab-case matching the directory name.
- Offload long reference tables and migration guides into `references/*.md` (Level 3 progressive disclosure).
- Keep prose model-agnostic (never address a single vendor by name inside `SKILL.md`).
