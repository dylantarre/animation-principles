---
name: web-motion
description: Use when animating anything in a browser. Menus, dialogs, drawers, toasts, accordions, tabs, buttons, lists, loading states, page transitions, scroll effects, parallax, SVG, and charts, in CSS, Tailwind, React, Vue, or Svelte, with Motion (Framer Motion), GSAP, Radix, or shadcn. Also for UI that feels janky, sluggish, or cheap.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Web motion

## Start here

1. **Find the project's existing motion:** tokens, animation library, two or three current transitions. Match them. Do not add or migrate a library unless asked.
2. **Decide whether it should move at all.** Controls used all day need almost nothing.
3. **Use the lightest tool that can do it**, then open only the reference you need.

| Job | Reach for | Reference |
|---|---|---|
| Hover, press, open and close, accordion, toast, loading | CSS | `references/components.md` |
| Tailwind, Radix, shadcn | `data-state` variants | `references/tailwind-radix.md` |
| React: exit animation, layout change, shared element, drag | Motion | `references/motion-react.md` |
| Long choreographed timeline, pinned scenes, text splitting, SVG morphing | GSAP | `references/gsap.md` |
| Reveal on scroll, progress, parallax | CSS scroll timelines or an observer | `references/scroll.md` |
| Page or shared-element change without a library | View transitions | `references/components.md` |

Vue has `<Transition>` and `<TransitionGroup>`; Svelte has `transition:` and `animate:flip`. Use those before adding a library, with the same timings.

## Defaults when the project has none

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --time-press: 120ms;
  --time-menu: 180ms;
  --time-panel: 280ms;
}
```

- Leaving takes about two thirds of the time of arriving, with an ease-out so the click is answered at once.
- A menu grows **from its trigger**: `transform-origin` at the corner nearest the button, starting at `scale(0.96)`, never `scale(0)`.
- A button press is `scale(0.97)`, the same in both directions. Uneven squash bends the label.
- Move small things small distances: 4-8px for a menu, 8-16px for a card. Long slides look cheap.
- Hover effects go inside `@media (hover: hover)`, or they stick on touch screens.

## What separates good from generic

Generated UI motion has a look: every section fades up, everything is staggered, `transition-all duration-300 ease-in-out` is everywhere, cards grow on hover. Avoid it by choosing:

- **Motion that explains.** A menu that comes from its button, a row that closes the gap when one is deleted, a tab marker that travels. These carry information. A fade-up on a paragraph does not.
- **One moment per view.** If the hero moves, the rest of the page can simply be there.
- **Continuity over entrance.** Moving or resizing what is already on screen beats fading out one thing and fading in another.
- **Different motion for different jobs.** A toast, a dialog, and a tab should not share one animation.
- **Never show an empty box.** Content arrives with its container, not after it. If rows cascade, the first is there from the start and all are readable by 120 ms. Close everything as one piece.
- **Changing state is not changing screens.** Keep what the person cares about (the amount, the name, the photo) in place and change only what is new. If any frame between the two states is blank, redo it.

**"Make it feel really nice" is a request for craft, not for more animation.** Restraint should not leave it plain. Put the effort where the hand is: a highlight that glides between menu items, a button that answers on press, an icon that turns with the state, a control that catches a second click smoothly. The entrance itself stays quick.

## The bugs people actually notice

| Symptom | Cause | Fix |
|---|---|---|
| Exit animation never plays | Element is removed first | `AnimatePresence`, `data-state` with a mounted exit, or wait for `animation.finished` |
| Something undone or reopened stays invisible | The old exit animation still holds it (`fill: "forwards"`) | `el.getAnimations().forEach(a => a.cancel())` before bringing it back, or put the end state in CSS and do not hold it |
| Jumps when clicked twice quickly | Keyframes restart from the beginning | Use a CSS transition or a spring; both continue from where they are |
| Text or corners stretch during a resize | Scaling the container | Motion `layout="position"` on the text; keep `borderRadius` in `style` |
| Skeleton flashes on fast loads | Shown immediately | Wait about 200 ms before showing it, then keep it at least 300 ms |
| Accordion snaps at the end | Animating `max-height` to a guess | `grid-template-rows: 0fr` to `1fr` |
| Blurry or shimmering text | Text left on a fractional scale or a permanent `will-change` | End at exactly `none`; add `will-change` only while moving |
| Menu blocks clicks when closed | Hidden by opacity only | Also set `visibility: hidden` or `inert` |
| Everything stutters together | Work on the main thread | Animate `transform` and `opacity`, and look for long tasks in the performance panel |

## Performance, honestly

`transform` and `opacity` can run off the main thread; prefer them. `width`, `height`, `top`, and `margin` force layout every frame, `box-shadow`, `filter` and `clip-path` usually repaint. That is a cost, not a ban: one accordion or one shadow on hover is fine. Fifty at once, a blur across the whole screen, or layout animation in a long list is not. Name the properties you transition instead of using `all`, so a later style change does not start animating by accident.

## Finish

- Reduced motion: choose Keep, Swap, Shrink, or Remove for each element. A dialog still fades. Parallax goes. So do stagger delays, or rows pop in one by one.
- Focus, Escape, and screen reader state work without waiting for the animation.
- Trigger it twice fast. Reverse it halfway. Undo it, then do it again, with reduced motion both off and on.
- Use the `motion-audit` skill to capture the frames and measure them. If you cannot, say it was not checked visually.
