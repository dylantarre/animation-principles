# React Native: Reanimated and Gesture Handler

Checked against Reanimated 4.9. It needs the New Architecture and `react-native-worklets`. On version 3, `scheduleOnRN(fn, arg)` is `runOnJS(fn)(arg)`.

**Write `mass` in every physics spring.** Version 4 defaults to `mass: 4`, `stiffness: 900`, `damping: 120`; version 3 defaulted to 1, 100, 10. A config that sets only stiffness and damping feels different after upgrading.

## Sheet with drag, velocity, and a clear edge

```tsx
import { type ReactNode, useEffect } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SNAP = { mass: 1, stiffness: 322, damping: 34 };

export function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { height } = useWindowDimensions();
  const calm = useReducedMotion();
  const y = useSharedValue(calm ? 0 : height);
  const opacity = useSharedValue(calm ? 0 : 1);
  const start = useSharedValue(0);

  useEffect(() => {
    y.value = withSpring(0, SNAP);
    opacity.value = withTiming(1, { duration: 150 });
  }, [y, opacity]);

  const pan = Gesture.Pan()
    .activeOffsetY([-10, 10]) // let taps and small wobbles through
    .onStart(() => {
      start.value = y.value; // catches it mid-flight
    })
    .onUpdate((e) => {
      const next = start.value + e.translationY;
      y.value = next >= 0 ? next : -((-next * 0.55 * height) / (height + 0.55 * -next)); // resists upward
    })
    .onEnd((e) => {
      const landing = y.value + e.velocityY * 0.2;
      if (landing > height * 0.3) {
        y.value = withSpring(height, { ...SNAP, velocity: e.velocityY, overshootClamping: true }, (finished) => {
          if (finished) scheduleOnRN(onClose);
        });
      } else {
        y.value = withSpring(0, { ...SNAP, velocity: e.velocityY });
      }
    });

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: y.value }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View accessibilityViewIsModal onAccessibilityEscape={onClose} style={[styles.sheet, style]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ sheet: { position: "absolute", left: 0, right: 0, bottom: 0 } });
```

## Simple things stay simple

```tsx
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

export const Row = ({ title }: { title: string }) => (
  <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} layout={LinearTransition.springify().mass(1).stiffness(322).damping(30)}>
    <Animated.Text>{title}</Animated.Text>
  </Animated.View>
);
```

- Version 4 also accepts CSS-style props: `transitionProperty`, `transitionDuration`, and `animationName`. Good for color and opacity.
- Never update React state on every gesture frame.
- Reanimated skips to the end value when the system asks for reduced motion. If a fade should still play, pass `reduceMotion: ReduceMotion.Never` to that one `withTiming`.
- On Android, wrap content inside a `Modal` in its own `GestureHandlerRootView`.
