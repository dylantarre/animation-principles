# Animation Principles: guide for agents

Six skills live in `v2/skills/`. Open the one that matches the task, plus `animation-principles` when the question is how something should feel.

| Task | Skill |
|---|---|
| Characters, logos, celebrations, "make it feel better", whether to animate at all | `v2/skills/animation-principles/SKILL.md` |
| Anything in a browser: CSS, Tailwind, React, Motion, GSAP, scroll | `v2/skills/web-motion/SKILL.md` |
| SwiftUI, Jetpack Compose, Reanimated, gestures, haptics | `v2/skills/mobile-motion/SKILL.md` |
| Remotion, canvas and FFmpeg, After Effects, prompts for AI video | `v2/skills/video-motion/SKILL.md` |
| Games and real-time 3D: Godot, Unity, Three.js, Blender | `v2/skills/game-motion/SKILL.md` |
| Seeing, measuring, reviewing, or debugging motion | `v2/skills/motion-audit/SKILL.md` |

The rules that matter most:

1. Read the project's existing motion first and reuse it.
2. Decide whether it should move at all. One thing leads.
3. Handle reduced motion.
4. Look at captured frames before calling it done.

## Working on this repository

- **`skills/` and `docs/` are the v1 collection. Never edit, move, add to, or delete from them.** People still install and update from those paths.
- New work goes in `v2/skills/<name>/`. Do not reuse a v1 skill name, or updating would replace someone's v1 skill.
- Keep each `SKILL.md` short and put detail in `references/`. Frontmatter may use only `name`, `description`, `license`, `compatibility`, and `metadata`. The name must match the folder.
- Every code example must run. Check before you commit:

```bash
node evals/validate.mjs                          # structure, links, and v1 untouched
cd evals && npm install && node test-examples.mjs   # compiles and runs the examples
```
