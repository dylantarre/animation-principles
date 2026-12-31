# SwiftUI Motion Recipes (iOS / macOS / visionOS)

Idiomatic SwiftUI implementations of Disney's 12 principles using modern APIs (`Spring`, `KeyframeAnimator`, `PhaseAnimator`, `matchedGeometryEffect`, `.sensoryFeedback`).

## 1. Volume-Preserving Mascot Jump (`KeyframeAnimator`)
`KeyframeAnimator` gives exact Pose-to-Pose control with spring/cubic segments per track:

```swift
import SwiftUI

struct JumpValues {
    var offsetY: CGFloat = 0
    var scaleX: CGFloat = 1
    var scaleY: CGFloat = 1
}

struct MascotJumpView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var jumpTrigger = 0

    var body: some View {
        Circle()
            .fill(.indigo.gradient)
            .frame(width: 72, height: 72)
            .keyframeAnimator(initialValue: JumpValues(), trigger: jumpTrigger) { view, v in
                view
                    .scaleEffect(x: v.scaleX, y: v.scaleY, anchor: .bottom)
                    .offset(y: v.offsetY)
            } keyframes: { _ in
                KeyframeTrack(\.offsetY) {
                    LinearKeyframe(0, duration: 0.08)                         // Anticipation hold
                    CubicKeyframe(-88, duration: 0.20)                        // Launch to apex
                    CubicKeyframe(0, duration: 0.18)                          // Gravity drop
                    SpringKeyframe(0, duration: 0.22, spring: .bouncy)        // Settle
                }
                KeyframeTrack(\.scaleY) {
                    CubicKeyframe(0.82, duration: 0.08)                       // Crouch squash
                    CubicKeyframe(1.18, duration: 0.12)                       // Launch stretch
                    CubicKeyframe(0.98, duration: 0.10)                       // Apex relax
                    CubicKeyframe(1.14, duration: 0.16)                       // Fall stretch
                    CubicKeyframe(0.78, duration: 0.06)                       // Impact squash
                    SpringKeyframe(1.0, duration: 0.24, spring: .spring(duration: 0.24, bounce: 0.35))
                }
                KeyframeTrack(\.scaleX) {
                    CubicKeyframe(1.22, duration: 0.08)                       // Area preserved (1 / 0.82)
                    CubicKeyframe(0.85, duration: 0.12)
                    CubicKeyframe(1.02, duration: 0.10)
                    CubicKeyframe(0.88, duration: 0.16)
                    CubicKeyframe(1.28, duration: 0.06)                       // Area preserved (1 / 0.78)
                    SpringKeyframe(1.0, duration: 0.24, spring: .spring(duration: 0.24, bounce: 0.35))
                }
            }
            .onTapGesture {
                if !reduceMotion { jumpTrigger += 1 }
            }
    }
}
```

## 2. Shared-Element Staging (`matchedGeometryEffect`)
```swift
struct SegmentedPill: View {
    let items = ["Overview", "Physics", "Audit"]
    @State private var selected = "Overview"
    @Namespace private var pillNS

    var body: some View {
        HStack(spacing: 4) {
            ForEach(items, id: \.self) { item in
                Button(item) {
                    withAnimation(.spring(duration: 0.26, bounce: 0.15)) {
                        selected = item
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background {
                    if selected == item {
                        Capsule()
                            .fill(.tint.opacity(0.18))
                            .matchedGeometryEffect(id: "pill", in: pillNS)
                    }
                }
            }
        }
    }
}
```

## 3. Velocity-Preserving Draggable Card (Arc + Follow Through)
```swift
struct SwipeableCard: View {
    @State private var offset: CGSize = .zero
    var onDismiss: () -> Void

    var body: some View {
        RoundedRectangle(cornerRadius: 20)
            .fill(.regularMaterial)
            .frame(width: 300, height: 180)
            .offset(offset)
            // Arc: rotate subtly proportional to horizontal drag
            .rotationEffect(.degrees(Double(offset.width / 22)))
            .gesture(
                DragGesture()
                    .onChanged { value in
                        offset = value.translation
                    }
                    .onEnded { value in
                        let projectedX = value.predictedEndTranslation.width
                        if abs(projectedX) > 160 {
                            withAnimation(.spring(duration: 0.32, bounce: 0.05)) {
                                offset = CGSize(width: projectedX > 0 ? 480 : -480, height: value.predictedEndTranslation.height * 0.4)
                            }
                            onDismiss()
                        } else {
                            withAnimation(.interactiveSpring(response: 0.32, dampingFraction: 0.78)) {
                                offset = .zero
                            }
                        }
                    }
            )
    }
}
```
