# SwiftUI

iOS 17 and later unless noted.

## Press feedback

Use a `ButtonStyle`. It works with scrolling, accessibility, and keyboards. A zero-distance `DragGesture` does not, and can leave the button stuck down when a scroll view takes over.

```swift
import SwiftUI

struct PressStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.96 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.spring(duration: configuration.isPressed ? 0.15 : 0.25, bounce: 0), value: configuration.isPressed)
    }
}
```

## A card you can throw away

The release velocity goes into the spring, and the card is removed when the animation ends, not before.

```swift
import SwiftUI

struct SwipeCard<Content: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var offset: CGSize = .zero
    @State private var pastLine = false
    let onDismiss: () -> Void
    @ViewBuilder let content: Content

    var body: some View {
        content
            .offset(offset)
            .rotationEffect(.degrees(reduceMotion ? 0 : Double(offset.width) / 22))
            .gesture(
                DragGesture(minimumDistance: 10)
                    .onChanged { value in
                        offset = value.translation
                        pastLine = abs(value.predictedEndTranslation.width) > 180
                    }
                    .onEnded { value in
                        let goal = value.predictedEndTranslation.width
                        guard abs(goal) > 180 else {
                            let distance = -offset.width
                            // Spring velocity is measured in "distances to go" per second.
                            let speed = abs(distance) > 1 ? value.velocity.width / distance : 0
                            withAnimation(.interpolatingSpring(.init(duration: 0.35, bounce: 0.1), initialVelocity: speed)) { offset = .zero }
                            pastLine = false
                            return
                        }
                        let exit = CGSize(width: goal > 0 ? 700 : -700, height: value.predictedEndTranslation.height)
                        let speed = value.velocity.width / (exit.width - offset.width)
                        withAnimation(.interpolatingSpring(.init(duration: 0.35, bounce: 0), initialVelocity: speed)) {
                            offset = exit
                        } completion: {
                            onDismiss()
                        }
                    }
            )
            .sensoryFeedback(.impact(weight: .light), trigger: pastLine)
            .accessibilityAction(named: "Dismiss", onDismiss)
    }
}
```

## Several steps after one event

`PhaseAnimator` for a short sequence of states:

```swift
import SwiftUI

struct Saved: View {
    let count: Int
    var body: some View {
        Image(systemName: "bookmark.fill")
            .phaseAnimator([1, 1.25, 1], trigger: count) { view, scale in
                view.scaleEffect(scale)
            } animation: { scale in
                scale > 1 ? .easeOut(duration: 0.1) : .spring(duration: 0.4, bounce: 0.4)
            }
    }
}
```

For symbols, `.symbolEffect(.bounce, value: count)` is usually enough and respects system settings.

`KeyframeAnimator` when parts follow different timing. A jump, with real gravity:

```swift
import SwiftUI

struct Jump { var y = 0.0; var stretch = 1.0 }

struct Mascot: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var jumps = 0
    private let rise = UnitCurve.bezier(startControlPoint: .init(x: 0.33, y: 0.67), endControlPoint: .init(x: 0.67, y: 1))
    private let fall = UnitCurve.bezier(startControlPoint: .init(x: 0.33, y: 0), endControlPoint: .init(x: 0.67, y: 0.33))

    var body: some View {
        Button { jumps += 1 } label: {
            Text("🐧").font(.system(size: 80))
                .keyframeAnimator(initialValue: Jump(), trigger: reduceMotion ? 0 : jumps) { view, jump in
                    view
                        .scaleEffect(x: 1 / jump.stretch, y: jump.stretch, anchor: .bottom) // volume stays the same
                        .offset(y: jump.y)
                } keyframes: { _ in
                    KeyframeTrack(\.y) {
                        LinearKeyframe(0, duration: 0.16)
                        LinearKeyframe(-90, duration: 0.26, timingCurve: rise) // slows toward the top
                        LinearKeyframe(0, duration: 0.26, timingCurve: fall)   // fastest at the ground
                    }
                    KeyframeTrack(\.stretch) {
                        LinearKeyframe(0.8, duration: 0.16, timingCurve: .easeOut)
                        LinearKeyframe(1.14, duration: 0.06)
                        LinearKeyframe(1.0, duration: 0.20)
                        LinearKeyframe(1.1, duration: 0.26)
                        LinearKeyframe(0.76, duration: 0.06)
                        SpringKeyframe(1.0, duration: 0.4, spring: Spring(duration: 0.35, bounce: 0.4))
                    }
                }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Make the penguin jump")
    }
}
```

## Moving between views

- iOS 18: `.matchedTransitionSource(id:in:)` on the thumbnail and `.navigationTransition(.zoom(sourceID:in:))` on the destination. Interactive dismissal comes with it.
- Within one screen: `matchedGeometryEffect`, with only one view as the source at a time.
- Sheets: `.presentationDetents([.medium, .large])` before building your own.
- Changing numbers and labels: `.contentTransition(.numericText())` inside `withAnimation`.

## UIKit

Fine to keep, and still right in UIKit screens. Use `UIViewPropertyAnimator` with `UISpringTimingParameters(dampingRatio:initialVelocity:)`, which can be paused and reversed. Check `UIAccessibility.isReduceMotionEnabled`.
