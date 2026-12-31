---
name: mobile-touch
description: Use when designing iOS/Android gestures, haptic feedback, touch interactions, bottom sheets, swipe cards, or native mobile animations. Applies Disney's 12 principles in SwiftUI, UIKit, Jetpack Compose, and React Native Reanimated with interruptible springs.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Mobile Touch & Native Motion

Apply Disney's 12 animation principles to modern mobile platforms: **SwiftUI**, **Jetpack Compose**, and **React Native Reanimated 3/4 + Gesture Handler**.

## Core Rule: Direct Manipulation First

On touch screens, users physically hold the UI. **Interruptibility and velocity preservation are non-negotiable**:
- A sheet, card, or drawer mid-animation must reverse smoothly if the finger grabs it again—never freeze input until a timer finishes.
- When a gesture ends, inject the finger's **release velocity** into a spring (`initialVelocity`) so momentum flows seamlessly from touch into Follow Through.

## Mobile Timing & Spring Calibration

| Interaction | Duration / Feel | SwiftUI Spring | Compose `SpringSpec` | Reanimated `withSpring` |
|-------------|-----------------|----------------|----------------------|-------------------------|
| Tap press / ack | `<100 ms` | `.snappy(duration: 0.18)` | `stiffness: 800, dampingRatio: 0.85` | `{ stiffness: 450, damping: 32 }` |
| Toggle / pill switch | `160–220 ms` | `.spring(duration: 0.24, bounce: 0.18)` | `stiffness: 500, dampingRatio: 0.72` | `{ stiffness: 360, damping: 24 }` |
| Sheet / drawer detent | `280–360 ms` | `.spring(duration: 0.36, bounce: 0.08)` | `stiffness: 350, dampingRatio: 0.85` | `{ stiffness: 280, damping: 28, velocity }` |
| Card throw / dismiss | Velocity-driven | `.interactiveSpring(response: 0.32, dampingFraction: 0.78)` | `stiffness: 300, dampingRatio: 0.78` | `{ stiffness: 260, damping: 22, velocity }` |
| Celebration / mascot | `400–600 ms` | `.bouncy(duration: 0.45, extraBounce: 0.2)` | `stiffness: 240, dampingRatio: 0.55` | `{ stiffness: 220, damping: 14 }` |

## The 12 Principles on Touch Devices

- **Squash & Stretch:** Rubber-banding past scroll boundaries (`d = (c * x) / (c + x)` resistance curve), `scale(0.96)` tactile button press, pull-to-refresh tension.
- **Anticipation:** Long-press scale-up preview before context menu opens; drag threshold haptic tick (`8–12 pt` hysteresis) before lifting a reorderable row.
- **Staging:** Recessed scaled background (`scale: 0.94`, rounded top corners, subtle dim scrim) behind bottom sheets so users never lose spatial context.
- **Straight Ahead vs. Pose to Pose:** Active finger tracking is **straight ahead** (1:1 displacement on the UI thread); release-to-detent snap is **pose to pose** bridged by release velocity.
- **Follow Through & Overlapping Action:** Momentum scroll deceleration (`UIScrollView.DecelerationRate.normal` / `0.998`), header titles settling `30–50 ms` after sheet arrival, trailing list items.
- **Slow In & Slow Out:** Use critically damped or lightly underdamped springs on iOS/RN and `EmphasizedDecelerate` / `SpringSpec` on Material 3—never linear on gestures or sheets.
- **Arc:** Swipe-to-dismiss cards rotate proportionally to horizontal travel (`rotation = dx / 22 deg`) and exit along the throw vector's parabolic arc.
- **Secondary Action (Haptics):** Sync haptic pulse to the **exact threshold crossing or landing contact**, not gesture start. Pair light selection ticks with detents; medium impact with snap/land.
- **Solid Drawing:** Respect safe-area insets, Dynamic Island / camera cutouts, and thumb-reach anchors. Keep `matchedGeometryEffect` / shared-element aspect ratios distortion-free.
- **Appeal:** Run gesture animations on the **native/UI thread** (SwiftUI Metal, Compose UI thread, Reanimated worklets) at 60–120 Hz ProMotion. Honor `accessibilityReduceMotion` / `prefersReducedMotion`.

## Modern SwiftUI Pattern (Interruptible Spring + Haptics)

```swift
import SwiftUI

struct TactileActionButton: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isPressed = false
    @State private var triggerCount = 0

    var body: some View {
        Button {
            triggerCount += 1
        } label: {
            Label("Save", systemImage: "bookmark.fill")
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .background(.tint, in: Capsule())
                .foregroundStyle(.white)
                // Subtle volume-preserving squash on press
                .scaleEffect(
                    x: isPressed ? 1.03 : 1.0,
                    y: isPressed ? 0.94 : 1.0,
                    anchor: .center
                )
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.impact(flexibility: .soft, intensity: 0.7), trigger: triggerCount)
        .animation(reduceMotion ? .none : .spring(duration: 0.22, bounce: 0.25), value: isPressed)
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in isPressed = true }
                .onEnded { _ in isPressed = false }
        )
    }
}
```

## Never Ship (Mobile Anti-Patterns)

- **Never** write new iOS code with legacy `UIView.animate(withDuration:usingSpringWithDamping:)` unless maintaining an existing UIKit view—prefer SwiftUI `.spring(...)` / `KeyframeAnimator` / `PhaseAnimator`.
- **Never** run React Native gesture animations over the JS bridge (`Animated` without `useNativeDriver` or JS state updates per touch frame)—use **Reanimated worklets** + `GestureDetector`.
- **Never** ignore release velocity when snapping a dragged sheet/card to its next detent—discarding velocity feels sticky and broken.
- **Never** fire haptics on every scroll tick or without matching visual state change.
- **Never** ignore `accessibilityReduceMotion` (iOS) or `Settings.Global.ANIMATOR_DURATION_SCALE` (Android).

## Deep-Dive References

- **SwiftUI (`KeyframeAnimator`, `PhaseAnimator`, `matchedGeometryEffect`, interactive sheets):** Read `references/swiftui-motion.md`
- **Jetpack Compose (`SpringSpec`, `AnimatedContent`) & React Native Reanimated worklets:** Read `references/compose-and-reanimated.md`
- **Velocity projection math, rubber-banding, and haptic mapping tables:** Read `references/haptics-and-gestures.md`

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
