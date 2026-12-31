---
name: gsap-greensock
description: Use when implementing Disney's 12 animation principles with GSAP (GreenSock Animation Platform) - timelines, Flip, SplitText, MorphSVG, MotionPathPlugin, ScrollTrigger, useGSAP(), and gsap.matchMedia().
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# GSAP (GreenSock) Animation Principles

Orchestrate multi-stage Disney choreography with **GSAP**. All core and former Club plugins (**ScrollTrigger**, **Flip**, **SplitText**, **MorphSVGPlugin**, **DrawSVGPlugin**, **MotionPathPlugin**, **CustomEase**) are free for standard commercial use.

## GSAP Feature Mapping to Disney's 12 Principles

| Principle | GSAP Tool / Parameter | Calibrated Pattern |
|-----------|----------------------|-------------------|
| Squash & Stretch | `scaleX` / `scaleY` + `transformOrigin: "50% 100%"` | Maintain `scaleX * scaleY ≈ 1.0` across impact keyframes |
| Anticipation | Timeline lead tween (`y: "+=10", scaleY: 0.9, duration: 0.12`) | `12–18%` of action duration before main impulse |
| Staging | Master `gsap.timeline()` + label markers (`"hero"`, `"copy"`) | Hero settles `0.08–0.15s` before supporting UI |
| Pose to Pose | `keyframes: { "0%": ..., "40%": ..., "100%": ... }` | Explicit extremes with per-segment `easeEach` |
| Follow Through & Overlap | Position parameter (`"<+0.04"`, `"-=0.22"`) + `stagger: { amount: 0.2 }` | Cap total stagger `amount` so long lists never drag |
| Slow In / Slow Out | `power3.out` (enter), `power2.in` (exit), `back.out(1.4)` (pop) | Never `ease: "none"` on UI entrances or exits |
| Arc | `MotionPathPlugin` (`motionPath: { path, curviness: 1.5 }`) | Or separate `x` and `y` tweens with contrasting eases |
| Secondary Action | Parallel child tween anchored via `"<"` position | Subtle shadow scale or icon tilt synced to hero |
| Solid Drawing | `Flip.getState()` → DOM move → `Flip.from()` | Smooth layout/container morphs with zero jump |
| Appeal & Accessibility | `gsap.matchMedia()` + `useGSAP()` cleanup | Automatic revert on unmount and reduced motion |

## Production Patterns

### 1. React Integration with `useGSAP()` & `gsap.matchMedia()` (Required)
Always scope animations inside `useGSAP` (from `@gsap/react`) or `gsap.context()` so React Strict Mode double-mounts never leak tweens, and gate spatial motion with `gsap.matchMedia()`:

```tsx
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function HeroSequence() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-mascot", { y: 32, scaleX: 0.9, scaleY: 1.12, opacity: 0, duration: 0.42 })
        .to(".hero-mascot", { scaleX: 1.1, scaleY: 0.91, duration: 0.09, ease: "power2.in" })
        .to(".hero-mascot", { scaleX: 1, scaleY: 1, duration: 0.24, ease: "back.out(2)" })
        .from(".hero-title", { y: 18, opacity: 0, duration: 0.34 }, "-=0.22")
        .from(".hero-cta", { y: 12, opacity: 0, duration: 0.26, stagger: { amount: 0.12 } }, "<+0.08");
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.from(".hero-mascot, .hero-title, .hero-cta", { opacity: 0, duration: 0.18 });
    });
  }, { scope });

  return <section ref={scope}>...</section>;
}
```

### 2. Layout Continuity with `Flip` (Solid Drawing + Staging)
```js
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

export function moveCardToStage(card, targetContainer) {
  const state = Flip.getState(card);
  targetContainer.appendChild(card);
  Flip.from(state, {
    duration: 0.38,
    ease: "power3.inOut",
    absolute: true,
    scale: true,
  });
}
```

### 3. Curved Arc with `MotionPathPlugin`
```js
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

gsap.to(".projectile", {
  duration: 0.55,
  ease: "power2.out",
  motionPath: {
    path: [{ x: 0, y: 0 }, { x: 110, y: -90 }, { x: 220, y: 0 }],
    curviness: 1.6,
    autoRotate: true,
  },
});
```

## Never Ship (GSAP Anti-Patterns)

- **Never** animate `boxShadow`, `filter: "blur(...)"`, `top`/`left`, or `width`/`height` in GSAP tweens—use `x`/`y`/`scale`/`rotation`/`opacity`, `Flip`, or pseudo-element shadow opacity.
- **Never** create GSAP timelines inside `useEffect` without `gsap.context().revert()` or `useGSAP()`—orphan ScrollTriggers and tweens will leak and corrupt state.
- **Never** use `stagger: 0.15` on unbounded lists—use `stagger: { amount: 0.2 }` so total stagger time stays capped regardless of item count.
- **Never** hardcode `gsap.from()` on above-the-fold hero elements without hiding initial FOUC cleanly (set initial visibility via CSS + `autoAlpha`) and pairing a `gsap.matchMedia()` reduced-motion branch.

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
