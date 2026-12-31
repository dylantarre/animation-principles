---
name: web-motion-design
description: Use when building CSS animations, JavaScript transitions, React/Vue motion, page transitions, or any browser-based animation work. Applies Disney's 12 principles with linear() springs, @starting-style, View Transitions, WAAPI, charts, and Rive/Lottie.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Web Motion Design (Modern CSS & WAAPI)

Apply Disney's 12 animation principles to browser interfaces using **modern baseline web primitives**—no heavy JS runtime required for most UI transitions.

## Modern Web Primitive Decision Tree

| Need | Best 2026–2027 Native Primitive | Fallback / Notes |
|------|----------------------------------|------------------|
| Hover / press / state shift | CSS `transition` on `transform` & `opacity` | Never `transition: all` |
| Spring / overshoot in pure CSS | `linear(...)` easing function | Fallback to `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| Animating `display: none` → open (popover/dialog) | `@starting-style` + `transition-behavior: allow-discrete` | Zero JS mount hacks needed |
| Animating `height: 0` → `auto` (accordion) | `interpolate-size: allow-keywords` or CSS Grid `0fr → 1fr` | Grid `grid-template-rows` works everywhere |
| Route / layout / shared-element morph | **View Transitions API** (`document.startViewTransition` / `@view-transition`) | Progressive enhancement; falls back to instant swap |
| Curved arc trajectory | CSS `offset-path` + `offset-distance` (not deprecated `motion-path`) | Or split X/Y easings on parent/child |
| Dynamic JS-driven interruptible sequence | Web Animations API (`element.animate(...)`) or `motion-react` | Supports `.playbackRate`, `.reverse()`, `.cancel()` |

## Calibrated Web Timing & Easing Tokens

```css
:root {
  /* Durations */
  --dur-instant: 100ms;  /* Hover, press, focus ring */
  --dur-fast:    160ms;  /* Tooltips, toggles, checkboxes, exits */
  --dur-base:    240ms;  /* Popovers, dropdowns, tabs, cards */
  --dur-slow:    360ms;  /* Modals, drawers, route view transitions */

  /* Easing curves (Slow In / Slow Out) */
  --ease-out:    cubic-bezier(0.22, 1, 0.36, 1);   /* Entrances, state shifts */
  --ease-in:     cubic-bezier(0.4, 0, 1, 1);       /* Exits (25% faster than enter) */
  --ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);   /* On-screen moves, morphs */
  /* Snappy spring overshoot via CSS linear() */
  --ease-spring: linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%,
    1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%,
    1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%,
    0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1
  );
}
```

## Production Recipes (Zero Layout Shift, Compositor-Only)

### 1. Dialog / Popover Entry & Exit with `@starting-style` (Staging + Origin)
```css
dialog[open] {
  opacity: 1;
  transform: translateY(0) scale(1);
  transform-origin: 50% 0%;
  transition:
    opacity var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-out),
    overlay var(--dur-base) allow-discrete,
    display var(--dur-base) allow-discrete;
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(-6px) scale(0.96);
  }
}

dialog {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
  transition:
    opacity var(--dur-fast) var(--ease-in),
    transform var(--dur-fast) var(--ease-in),
    overlay var(--dur-fast) allow-discrete,
    display var(--dur-fast) allow-discrete;
}
```

### 2. Shared-Element Page Transition (Solid Drawing + Staging)
```css
.card-thumb { view-transition-name: hero-media; }

::view-transition-group(hero-media) {
  animation-duration: 320ms;
  animation-timing-function: var(--ease-in-out);
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation-duration: 1ms !important;
  }
}
```

### 3. Curved Arc Trajectory (`offset-path`)
```css
.flying-badge {
  offset-path: path("M 0 0 Q 90 -70 180 0");
  offset-rotate: 0deg;
  animation: fly-arc 420ms var(--ease-out) forwards;
}

@keyframes fly-arc {
  from { offset-distance: 0%;   transform: scale(0.85); }
  50%  {                        transform: scale(1.08); }
  to   { offset-distance: 100%; transform: scale(1); }
}
```

## Never Ship (Web Anti-Patterns)

- **Never** use deprecated `motion-path`—the standard CSS property is `offset-path`.
- **Never** animate `box-shadow`, `top`/`left`, `width`/`height`, or `margin` during interactive transitions. For elevation shadows, put the shadow on a `::after` pseudo-element and animate its `opacity`.
- **Never** animate `filter: blur()` on large backdrops at 60 fps—dim with an `opacity`-animated backdrop scrim instead.
- **Never** scatter `will-change: transform` globally across dozens of DOM nodes (wastes GPU memory); apply only to actively animating layers or let the browser promote during the transition.
- **Never** use `scale(0)` for UI popovers/modals—start at `scale(0.94–0.96)` + `opacity: 0` anchored toward the trigger (`transform-origin`).

## Deep-Dive References

- **Modern CSS primitives (`linear()`, `@starting-style`, `interpolate-size`, View Transitions, WAAPI):** Read `references/css-modern-primitives.md`
- **UI component recipes (modals, drawers, toasts, accordions, tabs, lists, data viz & vector runtimes like Rive/Lottie/Anime.js v4):** Read `references/ui-element-recipes.md`

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
