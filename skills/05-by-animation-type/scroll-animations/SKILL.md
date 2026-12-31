---
name: scroll-animations
description: Use when triggering animations on scroll - reveal effects, parallax, sticky headers, progress indicators, or any scroll-linked motion. Applies Disney's 12 principles with CSS Scroll-Driven Animations (scroll(), view()), Motion useScroll, and ScrollTrigger.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Scroll Animations

On scroll, **the user is the timeline scrubber**. Disney's principles shift accordingly: Anticipation and Staging guide reading flow, Follow Through rewards momentum, and **Exaggeration stays restrained** so motion never fights the user's scroll control.

## Primitive Selection Decision Tree

1. **Progress bar, parallax layer, reveal-as-you-scroll, sticky header shrink** → Use **native CSS Scroll-Driven Animations** (`animation-timeline: scroll()` / `view()`). They run **100% off the main thread** on the compositor at 120 fps.
2. **React spring-smoothed scroll value or velocity-reactive header** → Use Motion's `useScroll()` + `useSpring()` + `useTransform()`.
3. **Pinned scrollytelling chapters or multi-element scrubbed choreography** → Use GSAP `ScrollTrigger` wrapped in `gsap.matchMedia()`.
4. **One-shot reveal when element enters viewport** → Use CSS `view()` with `animation-range: entry 10% cover 30%`, or `IntersectionObserver` / Motion `whileInView={{ ... }} viewport={{ once: true, amount: 0.2 }}`.

## Production Patterns

### 1. Native CSS Scroll-Driven Reveal (`view()`) + Progressive Enhancement
```css
@keyframes reveal-up {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal-card {
      animation: reveal-up linear both;
      animation-timeline: view();
      /* Anticipation starts at 10% visibility; settles cleanly by 32% */
      animation-range: entry 10% cover 32%;
    }
  }
}
```
> Note: Inside scroll-linked (`scroll()` / `view()`) keyframes, `linear` easing is intentional because **scroll velocity itself provides Slow In / Slow Out**—the finger/wheel inertia already eases. For one-shot triggered reveals (time-driven), always use `cubic-bezier(0.22, 1, 0.36, 1)`.

### 2. Native Reading Progress Bar (`scroll()`)
```css
.reading-progress {
  position: fixed;
  inset: 0 0 auto 0;
  height: 3px;
  transform-origin: 0% 50%;
  transform: scaleX(0);
  animation: grow-progress linear both;
  animation-timeline: scroll(root block);
}

@keyframes grow-progress {
  to { transform: scaleX(1); }
}
```

### 3. React Velocity-Smoothed Parallax (`motion/react`)
```tsx
import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "motion/react";

export function ParallaxMedia({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });
  const y = useTransform(smooth, [0, 1], reduced ? [0, 0] : [-28, 28]);

  return (
    <div ref={ref} className="overflow-hidden rounded-xl">
      <motion.img src={src} alt={alt} style={{ y }} className="scale-110" />
    </div>
  );
}
```

## Calibration Rules

- **Trigger early:** Start viewport reveals at `10–20%` intersection (`entry 10%`), never at `50%+`—late reveals make fast scrollers stare at blank gaps.
- **Reveal once for editorial content:** Repeating hide/show on scroll-up disorients readers trying to re-read a paragraph (`viewport={{ once: true }}`).
- **Keep parallax subtle:** Limit background/foreground travel differential to `±20–40 px` (or `0.85×–1.15×` ratio). Large opposite-direction parallax triggers vestibular nausea.
- **Sticky headers:** Transition header compact state over `180–240 ms` with `transform`/`opacity` (avoid animating `height` or `padding` which shifts document layout).

## Never Ship (Scroll Anti-Patterns)

- **Never** hijack native scroll physics (no custom JS wheel-delta smoothing overrides that break trackpad inertia, Space/PageDown, or accessibility tools).
- **Never** attach unthrottled `window.addEventListener("scroll", ...)` reading `getBoundingClientRect()` and mutating `style.top`/`style.height` (forced synchronous layout thrashing).
- **Never** leave content stuck at `opacity: 0` if JS fails or CSS `animation-timeline` isn't supported—always wrap hidden starting states inside `@supports (animation-timeline: view())` or progressive JS enhancement.
- **Never** run parallax or zoom-on-scroll under `prefers-reduced-motion: reduce`.

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
