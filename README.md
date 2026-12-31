# Animation Principles

**Disney's 12 principles of animation, as skills for AI coding agents.** Your agent already knows the principles by name. These skills teach it when to use them, how to make motion match your project, and how to look at the result before calling it done.

[![GitHub stars](https://img.shields.io/github/stars/dylantarre/animation-principles?style=flat&logo=github&label=stars&color=e3b341)](https://github.com/dylantarre/animation-principles/stargazers)
[![Skill installs on skills.sh](https://skills.sh/b/dylantarre/animation-principles)](https://skills.sh/dylantarre/animation-principles)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

[English](./README.md) | [简体中文](./README.zh-CN.md)

<a href="https://dylantarre.github.io/animation-principles/examples/pips-leap.html"><img src="./assets/demos/mascot-landing.gif" width="680" alt="Pip the puffin jumps in both panes. On the left he slides up and down stiffly. On the right he crouches, stretches, leaps, and squashes on landing."></a>

*The same jump, without the principles and with them. [Step through it frame by frame →](https://dylantarre.github.io/animation-principles/examples/pips-leap.html)*

```bash
npx skills add dylantarre/animation-principles/v2
```

Works with any agent that reads the open [Agent Skills](https://agentskills.io) format, including Claude Code, Codex, Cursor, Antigravity, and OpenCode.

## What you can ask for

- "Make our mascot jump for joy when an order ships."
- "This dropdown feels cheap. Fix it."
- "Add a side panel that matches the rest of the app."
- "Why does this animation look janky?"
- "Make a ten-second title sequence in Remotion."

## The six skills

| Skill | What it does |
|---|---|
| [`animation-principles`](./v2/skills/animation-principles/SKILL.md) | Decides whether something should move and how it should feel: timing, weight, characters, restraint, and reduced motion |
| [`web-motion`](./v2/skills/web-motion/SKILL.md) | Menus, dialogs, lists, page changes, and scroll, in CSS, Tailwind, Radix, Motion, and GSAP |
| [`mobile-motion`](./v2/skills/mobile-motion/SKILL.md) | Gestures, sheets, and haptics in SwiftUI, Jetpack Compose, and Reanimated |
| [`video-motion`](./v2/skills/video-motion/SKILL.md) | Titles, logo reveals, and explainers in Remotion and After Effects, plus prompts for AI video |
| [`game-motion`](./v2/skills/game-motion/SKILL.md) | Jumps, hits, and cameras in Godot, Unity, Three.js, and Blender |
| [`motion-audit`](./v2/skills/motion-audit/SKILL.md) | Captures and measures real frames, then finds what is wrong |

Each one is a short file. The detail sits in reference files that load only when needed.

## It can see the motion

Code that looks right can still move badly. `motion-audit` runs your page in a headless browser, steps time one frame at a time, and gives the agent a sheet of frames plus measurements: how far each element goes, when it is fastest, where it stalls, and what happens with reduced motion on.

```bash
node v2/skills/motion-audit/scripts/capture-frames.mjs http://localhost:3000 \
  --do click:#open-menu --duration 400 --clip '#menu' --out menu.png
```

It needs Node 22 and Chrome, with nothing to install from npm. It found a mid-air stall in this project's own jump example that nobody had noticed.

## Does it help?

In our latest blind test, two judges compared pages made with and without the skills, on requests we had not tuned for:

- **Opus 5.6:** the pages made with the skills were preferred in 7 of 8 judgments.
- **Haiku, a smaller model:** preferred in 6 of 8, but its to-do list had an undo bug.

It was a small test with AI judges. An earlier draft did not help Opus at all, and [those results are published too](./evals/RESULTS.md).

## More before and after

![A button opens a popover in both panes. On the left it grows slowly from nothing. On the right it opens from the button and closes quickly.](./assets/demos/button-popover.gif)

![Three cards appear in both panes. On the left they all slide in together. On the right the main card leads and the others follow.](./assets/demos/staggered-reveal.gif)

*These three clips were made by hand to show the ideas. They are not recordings of a model's output.*

## Install

```bash
npx skills add dylantarre/animation-principles/v2                      # all six
npx skills add dylantarre/animation-principles/v2 --skill web-motion   # just one
npx skills add dylantarre/animation-principles/v2 --agent codex        # for one agent
```

As a Claude Code plugin:

```
/plugin marketplace add dylantarre/animation-principles
/plugin install animation-principles@animation-principles
```

For any other agent, point it at [AGENTS.md](./AGENTS.md).

## Already using v1?

**Nothing changes for you.** All 144 original skills are still here, unedited, at the same paths. Your installs, updates, and links keep working:

```bash
npx skills add dylantarre/animation-principles                          # the original collection
npx skills add dylantarre/animation-principles --skill framer-motion    # one original skill
```

The six new skills have new names, so they never replace one you have. Browse the originals in the [v1 index](./docs/index.md), or see [which new skill covers which old ones](./CHANGELOG.md#where-v1-topics-live-now).

## What has been tested

The CSS, React, Tailwind, Motion, GSAP, Remotion, and SwiftUI examples are compiled or run by [the test suite](./evals/test-examples.mjs), and the component examples are played in a real browser and measured. The Blender example is run on 4.3. The Jetpack Compose, Godot, and Unity examples are written from their documentation and have not been compiled.

## Star history

<a href="https://star-history.com/#dylantarre/animation-principles&amp;Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=dark">
    <img src="https://api.star-history.com/svg?repos=dylantarre/animation-principles&amp;type=Date&amp;theme=light" width="680" alt="Line chart of GitHub stars over time for dylantarre/animation-principles">
  </picture>
</a>

## Contributing and credits

See [CONTRIBUTING.md](./CONTRIBUTING.md). Based on the 12 principles set out by Ollie Johnston and Frank Thomas in *The Illusion of Life: Disney Animation* (1981). Released under the [MIT License](./LICENSE).
