---
name: motion-audit
description: Use after building or changing a web animation, to see and measure it, and when asked to review, debug, or fix motion that looks janky, laggy, off, stiff, or broken. Captures exact frames in a headless browser, reports speed, distance, stalls, and reduced-motion behavior, and scans code for common mistakes.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Motion audit

You cannot judge motion by reading code. This skill lets you see it. Both scripts are in this skill's `scripts/` folder, so run them by their full path. They need Node and nothing from npm.

## 1. Capture it

Needs Node 22 and Chrome or Chromium.

```bash
node <this-skill>/scripts/capture-frames.mjs http://localhost:3000 \
  --do click:#open-menu --duration 400 --frames 8 --clip '#menu' --out menu.png
```

It steps time exactly, one frame at a time, so even a 100 ms press is captured reliably. You get two things:

1. **A contact sheet** of frames, normal motion above and reduced motion below. **Open the image and look at it.**
2. **Measurements:** when each element starts, stops, and is fastest, how far it goes, and warnings.

| To capture | Use |
|---|---|
| Something on page load | no `--do` |
| Click, hover, keyboard focus | `--do click:SEL`, `--do hover:SEL`, `--do focus:SEL` |
| Keyboard | `--do focus:SEL --do press:Enter` |
| Closing | `--do click:#open --do wait:600 --do click:#close` |
| **Interrupting it halfway** | `--do click:#open --do wait:90 --do click:#open` |
| Scroll reveals | `--do scroll:900` |
| Fast details | `--at 0,17,33,50,83,120` |
| One element's numbers | `--trace '#menu'` |
| A phone | `--width 390 --height 844` |

Recording starts at the last `--do`. Not captured: video, and WebGL scenes that keep their own clock.

## 2. Read the frames

| You see | It means | Do |
|---|---|---|
| Equal gaps between positions | Constant speed | Ease it, unless it is a spinner or linked to scroll |
| `near stop mid-move` | Easing restarts at each keyframe | Set `animation-timing-function` on each keyframe, or use fewer |
| Slowing just before it lands | Falls with ease-out | Ease-in to contact, then squash |
| First frame already moved or visible | No starting state, or a flash | `@starting-style`, `fill: "backwards"`, or hide it until ready |
| Everything starts at the same time and moves equally | No focus | Let one thing lead; keep the rest still |
| `still moving at the end` | Longer than you thought, or an endless loop | Extend `--duration` to check, then shorten or stop it |
| Pivot is wrong, feet lift off | `transform-origin` | Put it at the contact point or trigger |
| Reduced row is empty or blank | Content is stuck hidden | Show the end state |
| Reduced row still travels | Not handled | Swap, shrink, or remove it |

Then use judgment. The numbers find mistakes; they cannot tell you whether it is charming.

## 3. Scan the code

```bash
node <this-skill>/scripts/audit-motion.mjs src
```

Reads CSS, Tailwind classes, Motion, GSAP, and WAAPI. **Errors** are broken. **Warnings** are worth a look, and plenty are fine in context, so check before you change anything. Silence one with a `motion-ok: reason` comment on the same line or the line above. `--json` for tools, `--strict` to fail on warnings.

Do not rewrite working animation just to clear warnings.

## 4. Report

For a review, lead with what a person would notice:

> **The menu closes slower than it opens** (`menu.css:14`). 300 ms against 180 ms, so dismissing feels sticky. Set the closing transition to 120 ms.

Give the location, what it feels like, the measurement, and the smallest fix. If you could not capture frames, say the visual check was not done. Never call motion verified from code alone.
