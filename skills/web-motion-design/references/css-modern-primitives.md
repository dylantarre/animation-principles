# Modern Baseline CSS & WAAPI Primitives (2026–2027)

Zero-dependency browser primitives that replace hundreds of lines of JS animation boilerplate.

## 1. Animating `height: 0` → `auto` Without JS (`interpolate-size` + Grid Fallback)

```css
/* Progressive enhancement: native keyword interpolation */
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }
  .accordion-body {
    height: 0;
    overflow: clip;
    transition: height 240ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .accordion[open] .accordion-body {
    height: auto;
  }
}

/* Universal fallback: CSS Grid row interpolation */
.accordion-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.accordion-grid[data-open="true"] {
  grid-template-rows: 1fr;
}
.accordion-grid > .accordion-inner {
  overflow: hidden;
}
```

## 2. Entry/Exit Transitions on Native `<dialog>` and `[popover]` (`@starting-style`)

```css
[popover] {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
  transform-origin: top center;
  transition:
    opacity 150ms cubic-bezier(0.4, 0, 1, 1),
    transform 150ms cubic-bezier(0.4, 0, 1, 1),
    overlay 150ms allow-discrete,
    display 150ms allow-discrete;
}

[popover]:popover-open {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition-duration: 220ms;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

@starting-style {
  [popover]:popover-open {
    opacity: 0;
    transform: translateY(-6px) scale(0.96);
  }
}
```

## 3. Cross-Document & SPA View Transitions API

```css
/* Opt multi-page navigation into smooth transitions */
@view-transition {
  navigation: auto;
}

.product-image {
  view-transition-name: product-hero;
}

::view-transition-old(root) {
  animation: 160ms cubic-bezier(0.4, 0, 1, 1) both fade-out;
}
::view-transition-new(root) {
  animation: 240ms cubic-bezier(0.22, 1, 0.36, 1) both fade-in;
}
```

```ts
// Progressive SPA wrapper with reduced-motion guard
export function transitionView(updateDOM: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    updateDOM();
    return;
  }
  document.startViewTransition(updateDOM);
}
```

## 4. Interruptible Web Animations API (WAAPI)

```ts
// Hardware-accelerated WAAPI sequence with graceful mid-flight cancellation
let currentAnim: Animation | null = null;

export function popBadge(el: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  currentAnim?.cancel();
  currentAnim = el.animate(
    [
      { transform: "scale(1, 1)", offset: 0 },
      { transform: "scale(1.16, 0.86)", offset: 0.25 }, // Squash
      { transform: "scale(0.94, 1.07)", offset: 0.62 }, // Rebound
      { transform: "scale(1, 1)", offset: 1 },
    ],
    { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
}
```
