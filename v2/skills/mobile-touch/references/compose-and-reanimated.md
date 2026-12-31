# Jetpack Compose & React Native Reanimated Recipes

Modern Android and cross-platform mobile patterns running on the **UI thread** with spring physics and velocity handoff.

## 1. Jetpack Compose (Kotlin — Spring Press + Interruptible State)

```kotlin
import androidx.compose.animation.core.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput

@Composable
fun TactileCard(onClick: () -> Unit, content: @Composable () -> Unit) {
    var pressed by remember { mutableStateOf(false) }

    // Volume-preserving subtle squash using SpringSpec (interruptible)
    val scaleY by animateFloatAsState(
        targetValue = if (pressed) 0.96f else 1f,
        animationSpec = spring(dampingRatio = 0.72f, stiffness = 500f),
        label = "scaleY"
    )
    val scaleX by animateFloatAsState(
        targetValue = if (pressed) 1.02f else 1f,
        animationSpec = spring(dampingRatio = 0.72f, stiffness = 500f),
        label = "scaleX"
    )

    Box(
        modifier = Modifier
            // Always use graphicsLayer (compositor-only, avoids recomposition/relayout)
            .graphicsLayer {
                this.scaleX = scaleX
                this.scaleY = scaleY
            }
            .pointerInput(Unit) {
                detectTapGestures(
                    onPress = {
                        pressed = true
                        tryAwaitRelease()
                        pressed = false
                    },
                    onTap = { onClick() }
                )
            }
    ) {
        content()
    }
}
```

> **Compose perf rule:** Always read animated floats inside `.graphicsLayer { ... }` or `Modifier.offset { IntOffset(...) }` lambdas so animation ticks skip Composition and Layout phases completely.

## 2. React Native Reanimated + Gesture Handler (UI-Thread Worklet Sheet)

Runs at locked 60–120 fps on the native UI thread with velocity-injected `withSpring` and `useReducedMotion()`:

```tsx
import React from "react";
import { StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useReducedMotion,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

const SNAP_OPEN = 0;
const SNAP_CLOSED = 340;

export function InterruptibleSheet({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const translateY = useSharedValue(SNAP_OPEN);
  const startY = useSharedValue(SNAP_OPEN);

  const pan = Gesture.Pan()
    .onStart(() => {
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      const next = startY.value + e.translationY;
      // Rubber-banding resistance when pulling above open detent (Squash & Stretch)
      translateY.value = next < 0 ? next * 0.25 : next;
    })
    .onEnd((e) => {
      const shouldClose = translateY.value + e.velocityY * 0.12 > SNAP_CLOSED * 0.45;
      const target = shouldClose ? SNAP_CLOSED : SNAP_OPEN;

      translateY.value = reduced
        ? withTiming(target, { duration: 120 })
        : withSpring(target, {
            stiffness: 300,
            damping: 30,
            mass: 0.9,
            velocity: e.velocityY, // Inject finger velocity for authentic Follow Through
          });
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(translateY.value, [SNAP_OPEN, SNAP_CLOSED], [1, 0.85], Extrapolation.CLAMP),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, sheetStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
});
```
