# Anti-Slop Checklist ("Never Ship")

Hard failure modes that immediately mark an animation as AI-generated boilerplate, janky engineering, or harmful UX. Check every item before shipping.

## 1. Easing & Physics Slop
- [ ] **No `linear` spatial movement** on UI entrances, exits, bounces, or camera moves (valid exceptions: continuous spinners, marquees, constant progress bars, native scroll-linked `scroll()/view()`, and the horizontal X axis of a parabolic gravity jump/throw).
- [ ] **No symmetric `ease-in-out` on popovers/modals/tooltips entering** — entrances must decelerate fast (`ease-out` / spring); exits must accelerate out (`ease-in`) and run `20–30%` faster than entrances.
- [ ] **No frame-rate-dependent lerp** (`x += (target - x) * 0.1` inside `requestAnimationFrame` / `useFrame`) — use `delta`-based exponential damping or real spring integration.
- [ ] **No non-interruptible animations** on user-controlled UI (toggles, sheets, drawers, hover states, tabs must smoothly redirect mid-flight).

## 2. Performance & Compositor Violations
- [ ] **No `transition: all`** anywhere in CSS/SCSS/Tailwind (`transition-all`). Always name exact properties (`transition-transform`, `transition-opacity`).
- [ ] **No animating layout properties** (`width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-width`, `font-size`) during interactive frames. Use `transform`, `opacity`, `clip-path`, FLIP (`layout` / GSAP `Flip`), or CSS Grid `0fr → 1fr` / `interpolate-size` for intentional low-frequency accordions.
- [ ] **No animating `box-shadow` or large `filter: blur()`** frame-by-frame — pre-render the shadow on a `::after` pseudo-element and transition its `opacity`.
- [ ] **No shotgun `will-change: transform`** applied permanently to dozens of static DOM nodes.

## 3. Spatial & Craft Violations
- [ ] **No `scale(0)` UI entrances** for menus, popovers, or dialogs — start at `scale(0.94–0.96)` + `opacity: 0` with `transform-origin` anchored toward the triggering element.
- [ ] **No uncapped list staggers** — total cascade across visible items must stay `≤250 ms`.
- [ ] **No simultaneous everything-moves choreography** — lead with one hero subject, trail secondary chrome by `35–80 ms`.
- [ ] **No volume-breaking squash/stretch** — if an object squashes vertically (`scaleY < 1`), widen horizontally (`scaleX ≈ 1 / scaleY`) and anchor `transform-origin` to the contact edge.
- [ ] **No dark-neon-glow promo slop** in video/hero demos unless requested by the brand.

## 4. Accessibility & Safety Violations
- [ ] **No missing `prefers-reduced-motion` strategy** — every animated module handles reduced motion via positive opt-in (`no-preference`), opacity substitution, `<MotionConfig reducedMotion="user">`, or `gsap.matchMedia()`.
- [ ] **No unpausable auto-playing loops >5 seconds** (WCAG 2.2.2) and **zero >3 flashes/second** (WCAG 2.3.1).
- [ ] **No hidden-until-JS `opacity: 0` traps** on scroll reveals that break content visibility if scripts or modern CSS features fail.
- [ ] **No self-certification without looking** — capture and inspect key frames (or run `audit-motion.mjs` + `capture-frames.mjs`) before declaring done.
