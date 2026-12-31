---
name: mobile-motion
description: Use when animating a native or React Native app. Gestures, bottom sheets, swipe to dismiss, drag, pull to refresh, press feedback, haptics, and screen transitions in SwiftUI, UIKit, Jetpack Compose, or Reanimated. For a mobile website, use web-motion.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Mobile motion

On a phone people hold the thing they are moving. Get that right and little else is needed.

## Start here

1. **Use what the platform gives you.** System sheets, navigation, and context menus already move correctly and respect every setting. Build your own only when the design truly needs it.
2. **Match the app's existing springs and haptics** before adding any.
3. Open the reference for your stack: `references/swiftui.md`, `references/compose.md`, `references/reanimated.md`. Gesture math and haptics for all of them: `references/gestures-haptics.md`.

## Rules of the hand

- **Follow the finger exactly.** While it is down there is no spring, no delay, and no easing. Start from where it touched, not from the view's center.
- **Hand over the speed.** On release, the spring starts at the finger's velocity. Without this, a flick feels like it hits a wall.
- **Decide by where it was going**, not where it is. A short fast flick should count.
- **Always catchable.** Touching a moving sheet grabs it where it is. Never disable touch until an animation ends.
- **Resist at the edges.** Past the limit it moves less and less instead of stopping dead.
- **A drag has a direction.** Wait for about 10 points of movement, choose the axis, and stay with it. Let a scroll view win when the gesture is vertical and it is not at the top.

## Springs that suit phones

| Moment | Bounce | Duration |
|---|---|---|
| Press | 0 | 0.15 s in, 0.25 s out |
| Sheet, card snapping back | 0 to 0.1 | 0.35 s |
| Toggle, chip, tab | 0.15 to 0.2 | 0.3 s |
| Thrown card or dismissed sheet | 0 | 0.3 s, with the finger's velocity |
| Reward or character | 0.4 to 0.5 | 0.5 s |

## Haptics

- One tap at the **moment something happens**: crossing the threshold, landing in a slot, succeeding. Not when the gesture starts.
- Crossing back over the threshold gets a lighter tap, so people can feel where the line is.
- Nothing on ordinary scrolling, and never as the only feedback.

## Check

- Run it on a real device, or at least in the simulator with slow animations on.
- Interrupt every animation. Reverse every drag. Rotate halfway.
- Turn on Reduce Motion (iOS) or Remove animations (Android): slides become fades, and everything still works.
- Try the largest text size, and VoiceOver or TalkBack. Every swipe needs a button that does the same thing.
