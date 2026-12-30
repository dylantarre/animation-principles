---
name: accessible-motion
description: Production decision tree for vestibular-safe, WCAG 2.2 animations and prefers-reduced-motion strategies (Keep, Substitute, Dampen, Remove) with live matchMedia listeners. Use when implementing or auditing reduced-motion support. Do NOT use for general spring tuning (use animation-principles).
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Accessible Motion (Production Decision Tree)

**Reduced motion does NOT mean `animation: none` everywhere.** Blindly stripping every transition breaks state comprehension (loading spinners freeze, progress bars vanish, confirmation feedback disappears). Instead, classify every animation by its **role** and apply one of **4 deterministic strategies**.

## The 4 Reduced-Motion Strategies

| Motion Role | Examples | Strategy under `prefers-reduced-motion: reduce` | Target Duration |
|-------------|----------|-------------------------------------------------|-----------------|
| **1. Functional / Essential Indicator** | Loading spinner (subtle pulse), progress bar fill, audio/recording waveform | **Keep** (remove aggressive bounce/spin; keep calm state cue) | Smooth slow pulse (`1.5–2 s`) or direct value update |
| **2. Spatial State Transition** | Modal scale/slide, drawer slide-in, toast slide, tab indicator, error shake | **Substitute** spatial travel (`translate`, `scale`, `rotate`) with pure **`opacity` / color / border crossfade** | `100–160 ms` `ease-out` |
| **3. Large-Area / Multi-Axis / Parallax** | Scroll parallax, full-page slide, 3D camera fly-in, zoom reveal, floating background | **Remove** completely (render final static state immediately) | `0 ms` (or `1 ms` for `transitionend` safety) |
| **4. Decorative / Ambient / Auto-Loop** | Confetti, floating mascots, pulsing CTAs, marquee tickers, autoplay video bg | **Remove** or pause on an appealing static resting frame with explicit Play/Pause control | Static / user-toggled |

> **Why `0.01ms` instead of `none` in CSS resets?** Many JS libraries listen for `transitionend` / `animationend` events to unmount portals or modals. Setting `animation-duration: 0.01ms !important; transition-duration: 0.01ms !important;` eliminates visible motion while still firing lifecycle completion events reliably.

## Production Implementation Patterns

### 1. Positive Opt-In CSS (Safest Pattern)
Write the static/opacity-safe experience as the baseline, then layer spatial choreography inside `@media (prefers-reduced-motion: no-preference)`:

```css
/* Baseline: accessible for everyone (opacity-only state clarity) */
.popover {
  opacity: 0;
  transition: opacity 140ms ease-out;
}
.popover[data-open="true"] {
  opacity: 1;
}

/* Spatial motion layered ONLY when user has not requested reduced motion */
@media (prefers-reduced-motion: no-preference) {
  .popover {
    transform: translateY(-6px) scale(0.96);
    transform-origin: 50% 0%;
    transition:
      opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .popover[data-open="true"] {
    transform: translateY(0) scale(1);
  }
}
```

### 2. Live OS Preference Listener (React Hook — Responds Without Reload)
Users frequently toggle "Reduce Motion" in OS settings mid-session. Subscribe to `MediaQueryList` changes instead of reading `.matches` once at startup:

```ts
import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(QUERY).matches : false
  );

  useEffect(() => {
    const mql = window.matchMedia(QUERY);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
```

### 3. Framework-Level Gating Quick Reference

- **Motion (`motion/react`):** Wrap app in `<MotionConfig reducedMotion="user">` (automatically disables `transform`/`layout` motion while keeping `opacity`/`color`).
- **GSAP:** Wrap spatial timelines in `gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", ...)` with a paired `(prefers-reduced-motion: reduce)` opacity branch.
- **View Transitions API:** Set `::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 0.01ms !important; }` inside `@media (prefers-reduced-motion: reduce)`.
- **SwiftUI:** Read `@Environment(\.accessibilityReduceMotion)` and swap slides/bounces for `.opacity` transitions or `.none`.
- **Android / Compose:** Respect `Settings.Global.ANIMATOR_DURATION_SCALE` (Compose handles system scale automatically for standard transitions; explicitly disable parallax/ambient loops when scale is `0f`).

## WCAG 2.2 Non-Negotiables

- **2.2.2 Pause, Stop, Hide (Level A):** Any auto-moving, scrolling, or blinking content lasting >5 seconds MUST provide a visible pause/stop/hide mechanism.
- **2.3.1 Three Flashes or Below Threshold (Level A):** Never flash any area >3 times per second (seizure risk).
- **2.3.3 Animation from Interactions (Level AAA):** Non-essential interaction-triggered motion must be disableable via `prefers-reduced-motion`.
- **Vestibular red flags:** Never ship parallax scrolling, opposite-axis scrolling, large-area zooming (>25% of viewport), continuous spinning backgrounds, or unprompted auto-playing motion loops without a reduced-motion bypass.

## Verification Protocol

1. Emulate reduced motion in headless Chromium (`page.emulateMedia({ reducedMotion: "reduce" })` — built into `../animation-principles/scripts/capture-frames.mjs`).
2. Verify every state transition (modal open, error message, loading, tab switch) still communicates clearly without spatial motion.
3. Confirm focus rings, ARIA live regions, and keyboard dismissal work identically when motion is reduced.
