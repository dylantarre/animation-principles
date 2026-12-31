# GSAP

Use it for long timelines, pinned scroll scenes, text splitting, morphing, and path drawing. Every plugin is now free, including SplitText, MorphSVG, and DrawSVG. For a hover or a dialog, CSS is enough. Checked against GSAP 3.15.

## React: one hook, scoped, cleaned up

```tsx
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, SplitText);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(".title", {
          type: "lines",
          mask: "lines",
          autoSplit: true, // splits again when fonts load or the width changes
          onSplit: (self) => gsap.from(self.lines, { yPercent: 100, duration: 0.8, ease: "power4.out", stagger: 0.08 }),
        });
        gsap.from(".art", { autoAlpha: 0, scale: 0.96, duration: 0.7, ease: "power2.out", delay: 0.35 });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from([".title", ".art"], { autoAlpha: 0, duration: 0.2, ease: "none" });
      });
    },
    { scope: root }
  );
  return (
    <section ref={root}>
      <h1 className="title">Built to move</h1>
      <img className="art" src="/art.webp" alt="" />
    </section>
  );
}
```

- `useGSAP` reverts everything created inside it, including `matchMedia`, on unmount and in Strict Mode.
- Animations started later, such as in a click handler, need `const { contextSafe } = useGSAP({ scope: root })`.
- `from()` can flash the final state before the script runs. Hide the element in CSS with `visibility: hidden` and use `autoAlpha`, or accept the flash.

## Timelines: overlap, do not queue

Beats that wait their turn feel slow. The position parameter is where the rhythm lives.

```js
const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.out" } });
tl.from(".product", { y: 40, autoAlpha: 0 })
  .from(".name", { y: 16, autoAlpha: 0 }, "<0.12") // 0.12 s after the product starts
  .from(".price", { autoAlpha: 0, duration: 0.3 }, "<0.1");
```

Tune with `tl.timeScale(0.25)` to watch slowly and `GSDevTools` to scrub.

## A pinned scene

```js
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add("(min-width: 800px) and (prefers-reduced-motion: no-preference)", () => {
  gsap.timeline({ scrollTrigger: { trigger: ".scene", start: "top top", end: "+=1500", pin: true, scrub: 0.5 } })
    .to(".panel-1", { autoAlpha: 0, scale: 0.96 })
    .from(".panel-2", { autoAlpha: 0, y: 60 }, "<0.2")
    .to({}, { duration: 0.4 }); // a rest, so people can read before the pin lets go
});
```

- Scrubbed tweens should not use a strong ease; the person's hand is the timing.
- Without the pin, on phones and with reduced motion, the panels must read as ordinary stacked content.
- Images that load late move every trigger. Give them dimensions, or call `ScrollTrigger.refresh()`.

## Moving something between two places

```js
gsap.registerPlugin(Flip);
function moveTo(card, target) {
  const state = Flip.getState(card);
  target.append(card);
  Flip.from(state, { duration: 0.45, ease: "power2.inOut", absolute: true, scale: true });
}
```

## Drawing and morphing

`gsap.from(".line", { drawSVG: "0%", duration: 0.8, ease: "power2.inOut" })` and `gsap.to("#play", { morphSVG: "#pause", duration: 0.3 })`, after registering the plugins. Morphs look best between shapes with a similar number of points.
