# Timing, curves, and springs

## Curves with names

| Feel | CSS | GSAP equivalent |
|---|---|---|
| Gentle ease-out | `cubic-bezier(0.33, 1, 0.68, 1)` | `power2.out` |
| Strong ease-out | `cubic-bezier(0.22, 1, 0.36, 1)` | `power4.out` |
| Very strong ease-out | `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` |
| Gravity (falling) | `cubic-bezier(0.33, 0, 0.67, 0.33)` | `power1.in` |
| Slowing against gravity (rising) | `cubic-bezier(0.33, 0.67, 0.67, 1)` | `power1.out` |
| Between two places | `cubic-bezier(0.65, 0, 0.35, 1)` | `power2.inOut` |
| Leaving the screen | `cubic-bezier(0.32, 0, 0.67, 0)` | `power2.in` |
| Small overshoot | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `back.out(1.7)` |

The two gravity curves are exact parabolas. In CSS `@keyframes`, the timing function applies to **each segment**, so set it on the keyframe where the segment starts. Leave it off and every segment gets `ease`, which makes a multi-step move stop at every keyframe.

## Springs: one feel, every library

A spring is described by how bouncy it is and how long it feels. `bounce` runs from 0 (no overshoot) to 1. Damping ratio is `1 - bounce`.

| Feel | Bounce | Duration | Overshoot | stiffness / damping, mass 1 |
|---|---|---|---|---|
| Firm (menus, sheets) | 0 | 0.30 s | none | 439 / 41.9 |
| Lively (toggles, tabs, cards) | 0.2 | 0.35 s | 1.5% | 322 / 28.7 |
| Playful (badges, reactions) | 0.4 | 0.45 s | 9.5% | 195 / 16.8 |
| Bouncy (mascots, games) | 0.6 | 0.50 s | 25% | 158 / 10.1 |

- Convert: `stiffness = (2 * PI / duration)^2`, `damping = 4 * PI * (1 - bounce) / duration`, with mass 1.
- SwiftUI: `.spring(duration: 0.35, bounce: 0.2)`
- Motion: `{ type: "spring", visualDuration: 0.35, bounce: 0.2 }` for time-based, or the stiffness and damping pair. Motion's `visualDuration` is close to, not identical to, SwiftUI's `duration`.
- Compose: `spring(dampingRatio = 0.8f, stiffness = 322f)`
- Reanimated: `{ mass: 1, stiffness: 322, damping: 28.7 }`. **Always write the mass.** Reanimated 4 defaults to `mass: 4`; version 3 used 1.
- The time until a spring is fully still is longer than its duration, about 2x for the bouncy ones.

## A spring in plain CSS

`linear()` can hold a sampled spring. Because it includes the settling, its duration must be the full settling time. Squeezing it into 200 ms turns the bounce into a twitch.

```css
:root {
  /* bounce 0.2, duration 0.35 s; use with a 500 ms animation */
  --spring-lively: linear(0, 0.053 4%, 0.175 8%, 0.324 12%, 0.473 16%, 0.608 20%, 0.722 24%, 0.813 28%, 0.883 32%, 0.933 36%, 0.968 40%, 0.991 44%, 1.005 48%, 1.012 52%, 1.015 58%, 1.012 68%, 1.007 76%, 1.002 88%, 1);
}
```

## Stagger

Stagger tells people the items are a sequence. If they are not, bring them in together.

- 20-40 ms between items.
- Cap the total: `Math.min(i, 5) * 30`. Item 40 should not wait for item 39.
- Never delay something a person is waiting to click.
