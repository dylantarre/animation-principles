# Reduced motion, by platform

First choose Keep, Swap, Shrink, or Remove for each element (see SKILL.md). Then wire it up.

## CSS

Write the calm version first and add travel only when it is welcome. Nothing breaks if the media query is missing.

```css
.panel { opacity: 0; visibility: hidden; transition: opacity 140ms ease-out, visibility 0s 140ms; }
.panel[data-open] { opacity: 1; visibility: visible; transition-delay: 0s; }

@media (prefers-reduced-motion: no-preference) {
  .panel { transform: translateY(8px); transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 0s 140ms; }
  .panel[data-open] { transform: none; transition-duration: 220ms; transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
}
```

`visibility` matters: a panel hidden only by opacity can still be clicked and tabbed into.

A site-wide safety net, for a codebase that has no handling yet. It is blunt, so prefer per-element choices:

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
```

It uses 0.01ms instead of `none` so `transitionend` and `animationend` still fire for code that waits on them. Without the iteration count, endless animations flicker.

## JavaScript and React

Check at the moment you animate, so a changed setting takes effect right away:

```js
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function open(el) {
  el.animate(
    calm.matches ? { opacity: [0, 1] } : { opacity: [0, 1], transform: ["translateY(8px)", "none"] },
    { duration: calm.matches ? 140 : 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
}
```

```tsx
import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Safe with server rendering: the server and first client render agree. */
export const useCalmMotion = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
```

## Libraries and native

| Where | How | Watch for |
|---|---|---|
| Motion for React | `<MotionConfig reducedMotion="user">` near the root | Turns off transform and layout animation but keeps opacity and color. Something that only slides will simply appear, so give it a fade too. |
| GSAP | `gsap.matchMedia()` with a branch for each preference | Content set to `autoAlpha: 0` must be shown in both branches |
| View transitions | Inside the media query, set `animation: none` on `::view-transition-group(*)`, `-old(*)` and `-new(*)` | The page still updates |
| Tailwind | `motion-safe:` and `motion-reduce:` variants | |
| SwiftUI | `@Environment(\.accessibilityReduceMotion)` | Swap `.move` transitions for `.opacity` |
| Compose | Android's "Remove animations" sets the animator scale to 0, which Compose animations follow | Loops you drive yourself need their own check |
| React Native | Reanimated follows the system setting by default; `useReducedMotion()` to branch | `useReducedMotion()` is read once at app start |
| Games | A setting for shake, flash, and camera motion, from 0 to 100% | Do not rely on the system setting alone |

## Rules that carry legal weight

- **WCAG 2.2.2 (A):** anything moving by itself for over 5 seconds beside other content can be paused, stopped, or hidden.
- **WCAG 2.3.1 (A):** nothing flashes more than three times in a second.
- **WCAG 2.3.3 (AAA):** motion triggered by interaction can be turned off, unless it is essential.

Riskiest for people with vestibular disorders: parallax, large zooms, spinning, and big areas moving against the scroll.
