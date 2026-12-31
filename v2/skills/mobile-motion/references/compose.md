# Jetpack Compose

These were written against the public API but have not been compiled in this repository. Build before you rely on them.

## Press feedback

Keep `clickable`, so TalkBack, keyboards, and ripples work. Read the press from its interaction source.

```kotlin
@Composable
fun PressCard(onClick: () -> Unit, content: @Composable () -> Unit) {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.97f else 1f,
        animationSpec = spring(dampingRatio = 1f, stiffness = Spring.StiffnessMedium),
        label = "press",
    )
    Box(
        Modifier
            .graphicsLayer { scaleX = scale; scaleY = scale }
            .clickable(interactionSource = source, indication = LocalIndication.current, onClick = onClick)
    ) { content() }
}
```

Read animated values inside `graphicsLayer { }` or `offset { }`. That skips recomposition on every frame.

## Drag, then hand over the speed

```kotlin
@Composable
fun SwipeToDismiss(onDismiss: () -> Unit, content: @Composable () -> Unit) {
    val x = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    val dismiss by rememberUpdatedState(onDismiss)
    val decay = rememberSplineBasedDecay<Float>()
    BoxWithConstraints {
        val width = constraints.maxWidth.toFloat()
        Box(
            Modifier
                .offset { IntOffset(x.value.roundToInt(), 0) }
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { delta -> scope.launch { x.snapTo(x.value + delta) } },
                    onDragStarted = { x.stop() }, // catch it mid-flight
                    onDragStopped = { velocity ->
                        val landing = decay.calculateTargetValue(x.value, velocity)
                        val target = if (abs(landing) > width / 2) width * sign(landing) else 0f
                        scope.launch {
                            x.animateTo(target, spring(dampingRatio = 0.9f, stiffness = 320f), initialVelocity = velocity)
                            if (target != 0f) dismiss()
                        }
                    },
                )
                .semantics { customActions = listOf(CustomAccessibilityAction("Dismiss") { dismiss(); true }) }
        ) { content() }
    }
}
```

`AnchoredDraggable` does this for sheets with several stops. Material's `ModalBottomSheet` does all of it.

## Changing content

```kotlin
AnimatedContent(
    targetState = step,
    transitionSpec = {
        val forward = targetState > initialState
        val shift: (Int) -> Int = { if (forward) it / 8 else -it / 8 }
        (fadeIn(tween(200)) + slideInHorizontally(tween(260), shift)) togetherWith fadeOut(tween(100)) using SizeTransform(clip = false)
    },
    label = "step",
) { StepScreen(it) }
```

- Lists: `Modifier.animateItem()` with stable keys.
- Shared elements: `SharedTransitionLayout` with `sharedElement` or `sharedBounds`.
- Compose animations follow Android's animator scale, so "Remove animations" makes them instant. Loops you drive with `withFrameNanos` do not; check the setting yourself.
