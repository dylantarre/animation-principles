# Scroll

Two different jobs. Picking the wrong one is the most common mistake.

- **Triggered:** plays once, by itself, when it comes into view. Good for a reveal.
- **Linked:** the scrollbar is the playhead, and it runs backwards when people scroll up. Good for progress and parallax. CSS `view()` and `scroll()` are always this kind.

And first ask whether it should move at all. Text people came to read should already be there.

## Reveal once

Content is visible by default and only hidden once the script is running, so it cannot get stuck invisible.

```js
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!calm && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      io.unobserve(target);
      target.animate({ opacity: [0, 1], transform: ["translateY(12px)", "none"] }, { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
      target.style.opacity = "";
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  for (const el of document.querySelectorAll("[data-reveal]")) {
    if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = "0"; io.observe(el); } // leave what is already on screen
  }
}
```

In React: `whileInView` with `viewport={{ once: true }}`.

## Reading progress

Hidden unless it can work. Without `@supports`, older browsers show it stuck at 100%.

```css
.progress { display: none; }
@supports (animation-timeline: scroll()) {
  .progress {
    display: block; position: fixed; inset: 0 0 auto; height: 3px; background: currentColor;
    transform-origin: 0 50%;
    animation: fill linear both;
    animation-timeline: scroll(root block);
  }
  @keyframes fill { from { transform: scaleX(0); } }
}
```

`animation-timeline` comes after `animation`, which resets it. A thin progress bar can stay with reduced motion on: it follows the person's own scrolling.

## Parallax without gaps

The image has to be taller than its frame by at least the distance it travels.

```css
.frame { overflow: hidden; }
.frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .frame img { height: 116%; animation: drift linear both; animation-timeline: view(); }
    @keyframes drift { from { transform: translateY(-13.7%); } to { transform: translateY(0); } }
  }
}
```

The image is 116% of the frame, so it can travel 16 / 116 = 13.7% of its own height. Keep it subtle; it is one of the most common triggers for motion sickness.

## Rules

- Never take over the scroll wheel, and never change scroll speed.
- Linked motion uses `linear`. The hand supplies the easing.
- Prefer `position: sticky` to JavaScript pinning.
- Check it with a keyboard, a phone, and Find in page: jumping to the middle must still show finished content.
