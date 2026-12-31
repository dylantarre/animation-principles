# Characters

A complete working example is in `examples/character-jump.html`: a rigged character that jumps, lands, and reacts. Open it, read it, and adapt the parts you need.

## Draw it so it can move

- **Nest groups by what carries what:** lift (whole body, moves only) > body (squash) > face, ears, arms, each in its own group.
- **Put each group's origin at its pivot:** feet for the body, the root for an ear, the shoulder for an arm. In SVG, wrap each part in an outer `<g transform="translate(pivot)">` and draw it around `(0,0)`. Then rotating needs no `transform-origin`, which browsers and exporters handle differently in SVG.
- **Separate moving from squashing.** Travel goes on the outer group, scale on the inner one. If they share a transform, squash changes the height of the jump.
- **Keep the face readable.** Undo part of the body's squash on the face: scale it by `1/sqrt(sx)`, `1/sqrt(sy)`.
- **Silhouette test.** Fill the character solid black at the key pose. If you cannot tell what it is doing, change the pose, not the easing.

## A jump, beat by beat

| Beat | Time | What happens |
|---|---|---|
| Face | 0 ms | Eyes and mouth change. The decision comes before the action. |
| Crouch | 120-200 ms | Body sinks 20-25%, enough to read as a still. Feet do not move. Much more and it looks like a pancake. |
| Launch | 1-3 frames | Fastest upward speed. Body goes tall. Ears fold back. |
| Rise and fall | `2 * sqrt(2 * height / gravity)` | True parabola. Tall when fast, round at the top. The hang at the top comes free. |
| Contact | 1 frame | Full speed into the ground. Never slow down first. |
| Squash | 60-100 ms | Deeper than the crouch. Dust or a shadow change belongs here. |
| Settle | 300-500 ms | One small overshoot. Ears finish last. |

**Choose height and gravity, and the timing follows.** Bigger or heavier characters: same gravity, so taller jumps take longer. If it feels floaty, raise gravity; do not just shorten the animation.

## In CSS keyframes

For a fixed jump with no interaction, use two elements and set easing on every keyframe:

```css
.lift { animation: lift 900ms both; }
.body { animation: squash 900ms both; transform-origin: 50% 100%; }

@keyframes lift {
  0%, 18% { transform: translateY(0); animation-timing-function: cubic-bezier(0.33, 0.67, 0.67, 1); } /* rising: slows down */
  46%     { transform: translateY(-96px); animation-timing-function: cubic-bezier(0.33, 0, 0.67, 0.33); } /* falling: speeds up */
  74%, 100% { transform: translateY(0); }
}
@keyframes squash {
  0%   { transform: scale(1, 1); animation-timing-function: ease-out; }
  18%  { transform: scale(1.2, 0.833); animation-timing-function: ease-out; } /* crouch */
  24%  { transform: scale(0.88, 1.136); }                                     /* launch */
  46%  { transform: scale(1, 1); }                                            /* top */
  74%  { transform: scale(0.9, 1.11); animation-timing-function: ease-out; }  /* contact */
  80%  { transform: scale(1.26, 0.794); animation-timing-function: ease-in-out; }
  90%  { transform: scale(0.97, 1.031); animation-timing-function: ease-in-out; }
  100% { transform: scale(1, 1); }
}
@media (prefers-reduced-motion: reduce) { .lift, .body { animation: none; } }
```

Swap the expression instead when motion is reduced, so the moment still lands.

## Being alive at rest

- **Breathing:** 1-2% vertical scale over 3-4 s, from the feet.
- **Blinks:** 100-150 ms, at uneven gaps of 2-6 s, with an occasional double. Regular blinking looks mechanical.
- **Looking:** eyes first, head 2-4 frames later, body last or not at all.
- Pause idle motion when off screen (`IntersectionObserver`), and remove it for reduced motion. Anything that loops for more than 5 seconds needs a way to pause (WCAG 2.2.2).

## Walks

Four poses, mirrored: **contact** (legs widest), **down** (lowest, weight lands), **passing** (legs cross, body rising), **up** (highest). The body is lowest just after contact and highest just before the next one. Arms oppose legs. 24-32 frames at 60 fps is a normal two-step cycle. Match ground speed to stride length, or the feet will slide.
