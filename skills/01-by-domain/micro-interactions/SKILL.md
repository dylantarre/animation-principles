---
name: micro-interactions
description: Use when designing small UI feedback moments like button states, toggles, checkboxes, tooltips, form validation, loading indicators, or notification badges. Applies Disney's 12 principles under 300ms with tactile press and settle.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# UI Micro-Interactions

Micro-interactions happen hundreds of times per session. Disney's 12 principles still govern why they feel responsive instead of cheap—but **restraint, speed, and zero layout shift** rule every decision.

## Calibrated Timing Table

| Control / Moment | Duration | Easing | Disney Principle Lever |
|------------------|----------|--------|------------------------|
| Hover lift / color shift | `80–120 ms` | `ease-out` | **Anticipation** (signals readiness) |
| Active press (`:active`) | `60–100 ms` | `ease-out` | **Squash** (`scale(0.97)` or `scale(1.02, 0.96)`) |
| Toggle switch thumb | `160–220 ms` | Spring / `cubic-bezier(0.34, 1.4, 0.64, 1)` | **Follow Through** (subtle settle, ≤6% overshoot) |
| Checkbox SVG draw | `160–200 ms` (`+30 ms` stroke delay) | `ease-out` | **Overlapping Action** (box fills, then check draws) |
| Tooltip enter / exit | `140 ms` in / `90 ms` out | `ease-out` / `ease-in` | **Staging** (`transform-origin` toward trigger) |
| Copy / save icon swap | `150–180 ms` | `ease-out` | **Secondary Action** (scale `0.7 → 1` + opacity crossfade) |
| Form validation error | `240–300 ms` | Decaying horizontal shake (`±6 px → ±3 px → 0`) | **Exaggeration** (unmistakable without alarm) |
| Notification badge pop | `200–260 ms` | Spring (`1.0 → 1.16 → 1.0`) | **Appeal + Squash/Stretch** |
| Skeleton shimmer | `1400–1800 ms` | Gentle `ease-in-out` loop | **Timing** (calm wait; pauses under reduced motion) |

## Tactile Production Patterns

### 1. Compositor-Only Tactile Button (Zero `box-shadow` Thrashing)
```css
.btn {
  position: relative;
  transform: translateY(0) scale(1);
  transition: transform 110ms cubic-bezier(0.22, 1, 0.36, 1);
}
/* Pre-rendered elevated shadow on pseudo-element; animate opacity only */
.btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.16);
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease-out;
}
.btn:hover { transform: translateY(-1px); }
.btn:hover::after { opacity: 1; }
.btn:active {
  transform: translateY(0) scale(1.015, 0.965); /* Volume-preserving micro squash */
  transition-duration: 70ms;
}
```

### 2. Overlapping Checkbox Fill + Checkmark Stroke
```css
.checkbox-box {
  transition: background-color 140ms ease-out, transform 120ms ease-out;
}
.checkbox-input:checked + .checkbox-box {
  transform: scale(1.04);
}
.checkbox-mark {
  stroke-dasharray: 22;
  stroke-dashoffset: 22;
  transition: stroke-dashoffset 180ms cubic-bezier(0.22, 1, 0.36, 1) 40ms;
}
.checkbox-input:checked + .checkbox-box .checkbox-mark {
  stroke-dashoffset: 0;
}
```

### 3. Decaying Error Shake (Exaggeration with Restraint)
```css
@keyframes field-shake {
  0%, 100% { transform: translateX(0); }
  20%      { transform: translateX(-6px); }
  45%      { transform: translateX(5px); }
  70%      { transform: translateX(-3px); }
  88%      { transform: translateX(1.5px); }
}
.field-invalid {
  animation: field-shake 280ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
}
```

## Rules for Frequency & Interruptibility

- **High-frequency controls** (toolbar buttons, keyboard-driven menus, search inputs): Keep ≤`140 ms`, zero bounce, skip anticipation wind-up.
- **State toggles & confirmations** (bookmark, copy, subscribe, toggle): Allow a single spring overshoot (`1.06–1.12`) or icon morph so the state change reads effortlessly in peripheral vision.
- **Always interruptible:** Hovering off mid-transition or rapid double-clicking must smoothly reverse from the current computed transform—CSS transitions and spring physics handle this natively; avoid `setTimeout` animation locks.
- **Disabled controls:** Zero hover/press animation; lower opacity immediately.
- **Reduced motion:** Under `@media (prefers-reduced-motion: reduce)`, replace shakes, slides, and bounces with immediate border/color/opacity state shifts (`≤100 ms`).

## Never Ship

- **Never** exceed `300 ms` on a button, toggle, tooltip, or dropdown—past 300 ms users perceive lag, not polish.
- **Never** bounce or squash elements in dense tables, financial confirm buttons, or destructive delete dialogs.
- **Never** trigger a tooltip instantaneously on accidental pointer pass-through; wait `250–400 ms` for the first tooltip, then `0 ms` when moving between sibling tooltips (warm-up window).
- **Never** animate `border-width`, `font-weight`, or `padding` on hover—they reflow neighboring elements.

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
