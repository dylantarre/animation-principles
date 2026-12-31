# Mobile Gesture Physics & Haptics Reference

## 1. Rubber-Banding Formula (Boundary Squash & Stretch)
When a user drags past a scroll or sheet boundary by distance `x` with viewport/range dimension `d` (typically `300–500 pt`) and tension constant `c = 0.55`:

```ts
export function rubberBand(x: number, d = 400, c = 0.55): number {
  const abs = Math.abs(x);
  const damped = (abs * d * c) / (d + c * abs);
  return Math.sign(x) * damped;
}
```

## 2. Velocity Projection (iOS Deceleration Math)
To decide which detent a flicked sheet or carousel should land on, project the finger's stopping point from current release velocity `v` (px/sec) using Apple's normal deceleration rate (`0.998`):

```ts
export function projectLanding(position: number, velocityPxPerSec: number, decelRate = 0.998): number {
  return position + (velocityPxPerSec / 1000) * decelRate / (1 - decelRate);
}
```
Compare `projectLanding(currentY, velocityY)` against detent midpoints rather than checking static position alone—this makes short fast flicks feel effortless.

## 3. Haptic Secondary Action Mapping

Sync haptics to the **exact detent snap, threshold crossing, or contact impact**—never fire blindly on gesture start.

| Moment | iOS (`sensoryFeedback` / UIKit) | Android (`HapticFeedbackConstants`) | Expo / RN (`expo-haptics`) |
|--------|----------------------------------|-------------------------------------|----------------------------|
| Picker tick / tab detent | `.selection` | `CLOCK_TICK` / `SEGMENT_TICK` | `selectionAsync()` |
| Subtle button / toggle | `.impact(flexibility: .soft, intensity: 0.6)` | `CONTEXT_CLICK` | `impactAsync(Light)` |
| Sheet snap / pull threshold | `.impact(flexibility: .rigid, intensity: 0.7)` | `CONFIRM` / `GESTURE_THRESHOLD_ACTIVATE` | `impactAsync(Medium)` |
| Action succeeded | `.success` | `CONFIRM` | `notificationAsync(Success)` |
| Validation error / blocked | `.error` | `REJECT` | `notificationAsync(Error)` |
| Destructive confirmation | `.warning` | `LONG_PRESS` | `notificationAsync(Warning)` |
