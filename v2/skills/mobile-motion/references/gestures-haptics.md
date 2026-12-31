# Gesture math and haptics

## Resistance past the edge

`x` is how far past the limit the finger is, `d` is the size of the view, and the result never reaches `d`.

```ts
export function rubberBand(x: number, d: number, c = 0.55): number {
  const over = Math.abs(x);
  return Math.sign(x) * ((over * d * c) / (d + c * over));
}
```

A 100 pt pull on an 800 pt sheet moves it about 51 pt.

## Where a flick would end up

The same rule iOS scroll views use. Compare the landing point, not the current one, with your thresholds.

```ts
/** velocity in points per second */
export function project(position: number, velocity: number, rate = 0.998): number {
  return position + ((velocity / 1000) * rate) / (1 - rate);
}

export const nearest = (landing: number, stops: number[]) =>
  stops.reduce((best, s) => (Math.abs(s - landing) < Math.abs(best - landing) ? s : best));
```

At 0.998, 1000 pt/s travels 499 pt. That is right for carousels and generous for dismissing: use `0.99` (99 pt) or `velocity * 0.2` there.

## Which haptic

| Moment | SwiftUI `sensoryFeedback` | Android `HapticFeedbackConstants` | `expo-haptics` |
|---|---|---|---|
| Moving through values | `.selection` | `SEGMENT_TICK` (API 34), or `CLOCK_TICK` | `selectionAsync()` |
| Crossing a threshold | `.impact(weight: .light)` | `GESTURE_THRESHOLD_ACTIVATE` (API 34) | `impactAsync(Light)` |
| Landing in place | `.impact(weight: .medium)` | `GESTURE_END` (API 30) | `impactAsync(Medium)` |
| Success | `.success` | `CONFIRM` (API 30) | `notificationAsync(Success)` |
| Failure | `.error` | `REJECT` (API 30) | `notificationAsync(Error)` |
| Long press opens | `.impact(weight: .heavy)` | `LONG_PRESS` | `impactAsync(Heavy)` |

Android phones vary a great deal. Use the constants, not raw vibration, and they adapt.
