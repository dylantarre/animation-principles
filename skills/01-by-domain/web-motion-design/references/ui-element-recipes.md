# UI Component, Data Viz & Vector Runtime Recipes

Consolidated reference covering standard UI surfaces, data visualizations, and interactive vector runtimes (Rive, dotLottie, Anime.js v4).

## 1. UI Component Timing & Motion Contract

| Element | Enter | Exit | Transform Spec | Key Disney Lever |
|---------|-------|------|----------------|------------------|
| **Modal / Dialog** | `240–300 ms` `ease-out` | `160–200 ms` `ease-in` | `scale(0.96) translateY(8px) → 1`, backdrop opacity `0 → 1` | **Staging** (dim backdrop via opacity, never blur) |
| **Drawer / Sheet** | `300–360 ms` `cubic-bezier(0.32, 0.72, 0, 1)` | `220–260 ms` `ease-in` | `translateY(100%) → 0` (or `translateX`) | **Solid Drawing** (slide from anchor edge, exit same edge) |
| **Popover / Dropdown** | `160–220 ms` `ease-out` | `110–140 ms` `ease-in` | `scale(0.95) translateY(-4px) → 1`, `transform-origin` at trigger | **Staging + Origin** (never emerge from center) |
| **Toast / Notification** | `220–280 ms` spring (`bounce: 0.12`) | `150–180 ms` `ease-in` | Slide from corner + sibling stack `layout` shift | **Follow Through** (siblings smoothly close the gap) |
| **Accordion** | `220–260 ms` `ease-out` | `180–220 ms` `ease-in` | `grid-template-rows: 0fr → 1fr` or `interpolate-size` + caret rotate `180deg` | **Secondary Action** (caret rotation reinforces reveal) |
| **List / Grid Cascade** | `220–280 ms` per card | `140–180 ms` | `translateY(12px) opacity(0) → 1`, stagger `30–40 ms` capped `≤240 ms` | **Overlapping Action** (capped so long lists stay crisp) |
| **Carousel / Tabs** | `240–320 ms` spring | — | Direction-aware horizontal slide + shared `layoutId` indicator | **Solid Drawing** (left/right matches tab index order) |

## 2. Data Visualization Timing (Charts & Dashboards)

Data animation must **aid comprehension without distorting values**. Never apply bouncy overshoot that misleads users about actual bar heights or KPI numbers.

| Chart Type | Entry | Live Update | Hover / Tooltip | Calibrated Pattern |
|------------|-------|-------------|-----------------|--------------------|
| **Bar Chart** | `400 ms` total (`i * 35–50 ms` stagger, cap `250 ms`) | `280 ms` `ease-out` | `100 ms` | Grow from baseline (`transform-origin: bottom`); dim non-hovered bars to `opacity: 0.35` |
| **Line / Area Chart** | `550–650 ms` stroke draw (`ease-out`) | `350 ms` `ease-in-out` | `120 ms` | Left-to-right `stroke-dashoffset` draw; subtle point dot pop `+60 ms` after line reaches vertex |
| **Pie / Donut** | `450–550 ms` clockwise from 12 o'clock | `300 ms` | `100 ms` | Arc sweep; hover shifts slice `4–6 px` radially along its bisector |
| **KPI Counter** | `400–600 ms` `ease-out` | `250 ms` | — | Use `font-variant-numeric: tabular-nums` so digits never jitter horizontally |

```js
// D3.js calibrated bar entry with capped stagger and reduced-motion check
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
bars.transition()
  .duration(reduced ? 0 : 400)
  .delay((_, i) => (reduced ? 0 : Math.min(i * 45, 225)))
  .ease(d3.easeCubicOut)
  .attr("y", (d) => yScale(d.value))
  .attr("height", (d) => innerHeight - yScale(d.value));
```

## 3. Interactive Vector Runtimes (Rive, dotLottie, Anime.js v4)

- **Rive (State Machines — Best for Interactive Characters & Mascots):** Drive Disney states via **State Machine inputs** (`isHovered`, `isPressed`, `triggerJump`, `lookX`/`lookY` pointer tracking) rather than restarting linear timelines—transitions blend cleanly mid-flight (interruptibility). Always pause Rive listeners when off-screen (`IntersectionObserver`) or under `prefers-reduced-motion`.
- **dotLottie (`.lottie` — Best for Lightweight Brand/Celebration Loops):** Prefer compressed `.lottie` archives over raw JSON; trigger via user action or one-shot celebration (`loop={false}`), and fall back to a crisp static keyframe (`goToAndStop(heroFrame, true)`) under reduced motion.
- **Anime.js v4 (Modular JS Engine):** Note v4's breaking API change from v3: use named imports (`import { animate, stagger, createSpring } from "animejs"`) instead of default `anime({...})`:
  ```js
  import { animate, stagger, createSpring } from "animejs";

  animate(".tile", {
    y: [16, 0],
    opacity: [0, 1],
    delay: stagger(35, { from: "first" }),
    ease: createSpring({ stiffness: 320, damping: 22 }),
  });
  ```
