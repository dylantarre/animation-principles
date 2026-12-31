# Components in CSS

Every example here is run in a browser by this repository's tests.

## Browser support (checked December 2026)

| Feature | Chrome, Edge | Safari | Firefox | If missing |
|---|---|---|---|---|
| `linear()` easing | yes | yes | yes | |
| `@starting-style` | yes | yes | yes | Appears without an entrance |
| Animating `display` for exits | yes | yes | not by default | Closes instantly |
| `overlay` (keeps a closing dialog on top) | yes | no | no | Exit may be cut short |
| `interpolate-size: allow-keywords` | yes | no | no | Opens instantly; use the grid method |
| View transitions, same page | yes | yes | yes | Page updates without animation |
| Scroll timelines | yes | yes | recent versions only | Guard with `@supports` |

All of these fail safely if you write them as below. If an exit animation must play everywhere, use a class and `visibility`, or a library.

## Menu or popover

Works with the native `popover` attribute. Closing is quicker than opening.

```css
.menu {
  transform-origin: var(--origin, top left); /* the corner nearest the trigger */
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
  transition: opacity 120ms ease-out, transform 120ms ease-out, display 120ms allow-discrete, overlay 120ms allow-discrete;
}
.menu:popover-open {
  opacity: 1;
  transform: none;
  transition-duration: 180ms;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}
@starting-style {
  .menu:popover-open { opacity: 0; transform: translateY(-4px) scale(0.97); }
}
@media (prefers-reduced-motion: reduce) { .menu, .menu:popover-open { transform: none; } @starting-style { .menu:popover-open { transform: none; } } }
```

The items arrive with the menu. If they must cascade, 15-20 ms apart and finished before the menu is, with no delays under reduced motion.

### A highlight that glides

One highlight serves every item. It slides for the mouse, jumps for the keyboard, and fades in where it is needed instead of flying in from the last place it was. The menu needs `position: relative` or `fixed`, and items need `position: relative` so they sit above it.

```css
.glow { position: absolute; inset: 0 auto auto 0; opacity: 0; pointer-events: none; border-radius: 6px; background: var(--hover, rgb(0 0 0 / 0.06)); transition: opacity 90ms ease-out; }
.glow[data-on] { opacity: 1; }
.glow[data-glide] { transition: opacity 90ms ease-out, transform 140ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) { .glow[data-glide] { transition: opacity 90ms ease-out; } }
```

```js
function glideHighlight(menu, itemSelector) {
  const glow = menu.appendChild(Object.assign(document.createElement("span"), { className: "glow", ariaHidden: "true" }));
  const mark = (item, glide) => {
    glow.toggleAttribute("data-glide", glide && glow.hasAttribute("data-on"));
    Object.assign(glow.style, { width: `${item.offsetWidth}px`, height: `${item.offsetHeight}px`, transform: `translate(${item.offsetLeft}px, ${item.offsetTop}px)` });
    glow.setAttribute("data-on", "");
  };
  const at = (e) => e.target.closest(itemSelector);
  menu.addEventListener("pointerover", (e) => { if (at(e) && e.pointerType === "mouse") mark(at(e), true); });
  menu.addEventListener("focusin", (e) => { if (at(e)?.matches(":focus-visible")) mark(at(e), false); });
  menu.addEventListener("pointerleave", () => glow.removeAttribute("data-on"));
  menu.addEventListener("focusout", () => glow.removeAttribute("data-on"));
}
```

## Dialog

```css
.dialog, .dialog::backdrop {
  opacity: 0;
  transition: opacity 160ms ease-out, transform 160ms ease-out, display 160ms allow-discrete, overlay 160ms allow-discrete;
}
.dialog { transform: translateY(8px) scale(0.98); }
.dialog::backdrop { background: rgb(0 0 0 / 0.45); }
.dialog[open], .dialog[open]::backdrop { opacity: 1; transform: none; transition-duration: 240ms; }
.dialog[open] { transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
@starting-style {
  .dialog[open], .dialog[open]::backdrop { opacity: 0; }
  .dialog[open] { transform: translateY(8px) scale(0.98); }
}
@media (prefers-reduced-motion: reduce) { .dialog, .dialog[open] { transform: none; } @starting-style { .dialog[open] { transform: none; } } }
```

## Accordion

Animates to the real height, everywhere, with no measuring.

```css
.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1); }
.fold > div { overflow: hidden; visibility: hidden; transition: visibility 0s 220ms; }
.fold[data-open] { grid-template-rows: 1fr; }
.fold[data-open] > div { visibility: visible; transition-delay: 0s; }
@media (prefers-reduced-motion: reduce) { .fold { transition: none; } .fold > div { transition: none; } }
```

Put padding on an element inside the inner `div`; padding on the `div` itself stops it closing fully.

## Button

```css
.button { transition: transform 120ms ease-out, background-color 120ms ease-out; }
.button:active { transform: scale(0.97); }
@media (hover: hover) { .button:hover { background-color: var(--button-hover); } }
@media (prefers-reduced-motion: reduce) { .button:active { transform: none; } }
```

For a slow action, change the label or icon in place and keep the width fixed so nothing jumps.

## A check that pops once

The pop is a keyframe that ends at normal size. A `scale(1.05)` left on `:checked` stays bigger forever.

```css
.tick { stroke-dasharray: 1; stroke-dashoffset: 1; } /* <path class="tick" pathLength="1"> */
:checked + .box .tick { stroke-dashoffset: 0; transition: stroke-dashoffset 180ms ease-out 40ms; }
:checked + .box { animation: pop 220ms ease-out; }
@keyframes pop { 40% { transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { :checked + .box { animation: none; } :checked + .box .tick { transition: none; } }
```

## Toasts that make room

New ones arrive from the edge they live on. When one leaves, the others slide into the gap: measure, change, then play the difference back.

```js
function removeAndClose(list, item) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const others = [...list.children].filter((el) => el !== item);
  const before = new Map(others.map((el) => [el, el.getBoundingClientRect().top]));
  item.remove();
  if (calm) return;
  for (const el of others) {
    const shift = before.get(el) - el.getBoundingClientRect().top;
    if (shift) el.animate({ transform: [`translateY(${shift}px)`, "none"] }, { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)", composite: "add" });
  }
}
```

## Delete a row, and undo it

Both directions run from one attribute, so undo is only removing it. It works halfway through, and nothing is left holding the row closed. Remove the row from the page when the undo window ends, not when the animation does.

```css
.row { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease-out, transform 200ms ease-out, visibility 0s; }
.row > div { min-height: 0; overflow: hidden; }
.row[data-gone] { grid-template-rows: 0fr; opacity: 0; transform: translateX(16px); visibility: hidden; transition-delay: 60ms, 0s, 0s, 280ms; }
@media (prefers-reduced-motion: reduce) { .row, .row[data-gone] { transform: none; transition: opacity 140ms ease-out; } }
```

Put gaps and padding inside the inner `div`, or the row never closes fully. Announce it in a `role="status"` region and move focus to Undo.

## Loading

- Under about 200 ms, show nothing. A flash of skeleton feels slower than no skeleton.
- Then a skeleton in the shape of the content, and a crossfade of 120-160 ms.
- Progress bars: `transform: scaleX()` from the left. Never go backwards.

## From "sending" to "sent"

Do not swap one screen for another. Keep the facts where they are, turn the waiting indicator into the result, and change the words in place.

```css
.swap { display: grid; }
.swap > * { grid-area: 1 / 1; transition: opacity 160ms ease-out, visibility 0s 160ms; }
.swap:not([data-done]) > .after, .swap[data-done] > .before { opacity: 0; visibility: hidden; }
.swap:not([data-done]) > .before, .swap[data-done] > .after { transition-delay: 0s; }
```

Both versions share one grid cell, so the height never jumps and one is always visible. Use it for the heading, the button label, and any row that changes. Reserve the space for a reference number before it exists. For something serious, like money, that and a check that draws once are enough.

## Shared element, no library

Only one element on the page may have a given name, so set it on the clicked one, then clear it.

```js
async function openDetail(thumb, render) {
  if (!document.startViewTransition) return render();
  thumb.style.viewTransitionName = "hero";
  const transition = document.startViewTransition(async () => {
    thumb.style.viewTransitionName = "";
    const hero = await render(); // returns the large version
    if (hero) hero.style.viewTransitionName = "hero";
    transition.finished.finally(() => { if (hero) hero.style.viewTransitionName = ""; });
  });
  await transition.finished;
}
```

```css
::view-transition-group(hero) { animation-duration: 320ms; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }
}
```

## Charts

- Move marks from their old value to the new one. Redrawing from zero on every update destroys the comparison.
- First draw: 400-600 ms, all bars together. Stagger only if order is the story.
- Axis changes and data changes in the same transition, or the values lie while they move.
- Counting-up numbers: only for a rare milestone, never for money or anything a person is trying to read.
