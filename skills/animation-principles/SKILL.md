---
name: animation-principles
description: Apply Disney's 12 Principles of Animation with calibrated physics, volume-preserving squash/stretch, arcs, anticipation, and restraint rules. Use when designing bodied/character motion, mascots, or overall motion direction. Do NOT use solely for auditing bugs (use audit-motion) or reduced-motion rules (use accessible-motion).
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Disney's 12 Animation Principles

Core physical motion craft for AI coding and design agents. Use this skill to make motion feel weighted, legible, and alive—especially for bodied motion (mascots, characters, illustrations, hero reveals) and expressive product choreography—without crossing into visual slop.

## Decision Tree: Start Here

1. **What are you building?**
   - **Mascot, character, SVG/canvas figure, hero title pop-in, expressive sequence** → Apply the full physical craft pipeline below.
   - **Product UI controls (buttons, popovers, toggles, forms)** → Pair with `micro-interactions` or `web-motion-design`; keep exaggeration ≤10% and total duration ≤250 ms.
   - **Video, Remotion, After Effects, or AI video prompting** → Switch to `video-motion-graphics`.
   - **iOS / Android / React Native touch & gestures** → Switch to `mobile-touch`.
   - **Debugging, reviewing, or visually verifying existing animations** → Switch to `audit-motion`.
   - **Vestibular safety / reduced-motion architecture** → Switch to `accessible-motion`.
2. **Choose restraint level before writing a single keyframe:**
   - **Enterprise / Fintech / Healthcare / Stressed user** → Crisp ease-out, zero bounce, 120–220 ms. Read `references/emotion-and-industry.md` and `references/user-context-matrix.md`.
   - **Consumer SaaS / Editorial / Portfolio** → Snappy springs (`bounce: 0.1–0.2`), subtle overlap, 180–350 ms.
   - **Mascots / Games / Celebrations / Brand Video** → Full anticipation, volume-preserving squash & stretch, arcs, overlapping secondary parts.

## The 12 Principles: Calibrated Execution Rules

| # | Principle | Concrete Rule (Do This) | Quantified Target |
|---|-----------|-------------------------|-------------------|
| 1 | **Squash & Stretch** | Preserve area/volume (`scaleX * scaleY ≈ 1.0`). Anchor `transform-origin` at contact surface (e.g. `50% 100%` on ground impact). | UI: `±4–8%` (`0.96 / 1.04`); Character/mascot: `±15–30%` (`1.25 / 0.80`). |
| 2 | **Anticipation** | Brief reverse wind-up before high-energy launches, jumps, or reveals. Skip on frequent micro-clicks (>10x/min). | `12–20%` of total move duration; `3–8 px` (UI) or `10–25%` crouch (character). |
| 3 | **Staging** | One focal motion per beat. Clear visual hierarchy via contrast, scale, or dim backdrop (`opacity`, not animated blur). | Hero leads by `60–120 ms` before supporting copy/chrome. |
| 4 | **Straight Ahead vs. Pose to Pose** | Use **pose-to-pose** (explicit keyframes/states) for choreography and UI transitions; **straight ahead** (physics springs/gestures/particles) for interruptible or organic motion. | Interruptible UI always uses spring/velocity retargeting, never locked keyframe loops. |
| 5 | **Follow Through & Overlapping Action** | Secondary appendages (ears, shadow, badge, subtitle, child items) lag slightly and settle after the main body. | `25–60 ms` lag per tier; cap list stagger total at `≤250 ms` (e.g. `30–45 ms` × max 6 visible items). |
| 6 | **Slow In & Slow Out** | Never use `linear` for spatial UI or character movement. Entrances decelerate (`ease-out`); exits accelerate (`ease-in`); continuous moves ease both ends. | Enter: `cubic-bezier(0.22, 1, 0.36, 1)`; Exit: `cubic-bezier(0.4, 0, 1, 1)`; Spring: `stiffness 260–420, damping 22–32`. |
| 7 | **Arc** | Natural throws, jumps, and floating entrances travel on curved trajectories—combine different X and Y easings or use `offset-path`. | Ballistic jumps/throws use **constant (`linear`) X velocity** + parabolic gravity Y; UI glides use `offset-path` or curved ease-out. |
| 8 | **Secondary Action** | Pair one subordinate detail (ground shadow shrinking as height increases, icon tilt, subtle particle pop) that reinforces the primary beat without competing. | ≤30% visual weight of primary action; synced to contact or apex frame. |
| 9 | **Timing** | Duration communicates mass. Lighter = faster; heavier = slower with deeper squash and longer settle. | Micro: `80–160 ms`; Standard UI: `180–320 ms`; Dramatic/hero: `400–700 ms`; Exits are `20–30%` faster than entrances. |
| 10 | **Exaggeration** | Push the silhouette at key extremes (apex, impact, error shake) just enough to read cleanly at 1× speed. | Error shake: `±6–10 px` over `280 ms` (3 decays); Title pop-in: `1.04–1.08` overshoot peak. |
| 11 | **Solid Drawing** | Maintain consistent `transform-origin`, lighting direction, and z-order. Never invert geometry or break spatial mental models across states. | Set explicit `transform-origin` on every scaled/rotated element; keep perspective consistent (`800–1200 px`). |
| 12 | **Appeal** | Purposeful rhythm, crisp silhouettes, zero jitter, compositor-only smoothness (`transform`, `opacity`, `clip-path`). | 60–120 fps steady; always ship a `prefers-reduced-motion: reduce` strategy. |

## Volume-Preserving Bodied Motion Formula

For any mascot, badge, or character jump/landing:

```css
/* Contact-anchored landing squash + stretch (scaleX * scaleY ≈ 1.0) */
.mascot {
  transform-origin: 50% 100%;
  will-change: transform;
}

@keyframes mascot-jump {
  0%   { transform: translateY(0)      scale(1, 1); }
  14%  { transform: translateY(0)      scale(1.18, 0.85); } /* Anticipation crouch */
  32%  { transform: translateY(-76px)  scale(0.86, 1.16); } /* Stretch on launch */
  50%  { transform: translateY(-92px)  scale(1.02, 0.98); } /* Apex hang (slow-in/out) */
  68%  { transform: translateY(-10px)  scale(0.88, 1.14); } /* Falling stretch */
  78%  { transform: translateY(0)      scale(1.24, 0.80); } /* Impact squash */
  89%  { transform: translateY(0)      scale(0.95, 1.05); } /* Elastic rebound */
  100% { transform: translateY(0)      scale(1, 1); }       /* Settle */
}

/* Secondary action: ground shadow inversely tracks height */
@keyframes shadow-track {
  0%, 14%, 78%, 100% { transform: scaleX(1.08); opacity: 0.32; }
  50%                { transform: scaleX(0.55); opacity: 0.12; }
}
```

## Never Ship (Hard Anti-Slop Guardrails)

- **Never** use `linear` easing on UI entrances, exits, or bounces (valid exceptions: constant-speed progress bars, continuous spinner rotation, marquees, native scroll-linked timelines, and the horizontal X axis of a parabolic gravity jump/throw).
- **Never** animate DOM layout/paint properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`, or large `filter: blur()`) when `transform`, `opacity`, or `clip-path` can achieve the effect. *(Exception: hand-drawn/deforming SVG or `<canvas>` characters may update a lightweight vector `d` path or canvas frame per tick when transforms alone cannot bend a silhouette—never trigger DOM layout reflows.)*
- **Never** ship `transition: all` — list animated properties explicitly.
- **Never** apply cartoonish squash/stretch or bouncy overshoot to destructive confirmations, fintech balances, clinical dashboards, or high-frequency keyboard shortcuts.
- **Never** omit `prefers-reduced-motion: reduce` fallback (preserve state visibility via subtle opacity crossfade or instant snap).
- **Never** self-certify motion from code alone when a browser/renderer is available—verify visually.

## Progressive Disclosure References & Scripts

Load these only when the task needs deeper calibration:

- **Deep physics & math for all 12 principles:** Read `references/principles-deep-dive.md`
- **Duration, cubic-bezier, CSS `linear()`, and spring preset tables:** Read `references/timing-and-springs.md`
- **Brand emotion & industry restraint matrix (fintech, SaaS, healthcare, gaming, etc.):** Read `references/emotion-and-industry.md`
- **User-state adaptation (stressed, distracted mobile, power user, low bandwidth):** Read `references/user-context-matrix.md`
- **Full anti-slop checklist:** Read `references/anti-slop-checklist.md`
- **Automated static audit:** Run `node scripts/audit-motion.mjs <path>`
- **Headless keyframe filmstrip + reduced-motion capture:** Run `node scripts/capture-frames.mjs <url-or-html-file>`
