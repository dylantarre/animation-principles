---
name: 3d-spatial
description: Use when working in Blender, Unity 3D, Unreal Engine, Cinema 4D, Three.js, React Three Fiber, WebGPU, VR/AR, VisionOS, or any three-dimensional animation. Applies Disney's 12 principles with 3D volume conservation and 90-120fps comfort limits.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# 3D & Spatial Animation

Apply Disney's 12 animation principles across **Three.js / React Three Fiber (R3F) / WebGPU**, **Blender (`bpy`)**, and **Spatial / XR (VisionOS, Quest)** environments.

## Core 3D Physics Rules

1. **True 3D Volume Preservation:** When squashing or stretching along Y, compensate on **both** X and Z:
   $$s_x = s_z = \frac{1}{\sqrt{s_y}}$$
   Using `1 / s_y` on both X and Z inflates volume quadratically and looks rubbery/broken.
2. **Framerate-Independent Damping (`damp`):** Inside `useFrame((_, delta) => ...)` or game loops, clamp `delta = Math.min(delta, 0.05)` and use exponential damping (`THREE.MathUtils.damp(current, target, lambda, delta)`) rather than `lerp(..., 0.1)`.
3. **Camera & Staging Discipline:** Move the camera on smooth spline arcs with subtle focal-length breathing—never snap linearly between waypoints. Lock horizon roll (`up = (0, 1, 0)`) unless intentionally stylizing impact.

## Platform Targets & Frame Budgets

| Environment | Target FPS | Key Constraint |
|-------------|------------|----------------|
| Web 3D (Three.js / R3F / WebGPU) | `60–120 fps` | Zero per-frame heap allocations inside `useFrame`; reuse `Vector3`/`Quaternion` instances; pause render loop when off-screen |
| Blender / Offline 3D (`bpy`) | `24 fps` (film) / `30–60 fps` (product) | Block poses with `CONSTANT` interpolation first (Pose-to-Pose), then refine F-curve `BEZIER` tangents |
| Spatial / XR (VisionOS, Quest) | `90–120 fps` strict | Never force-move the user's camera; keep UI depth shifts gradual (`200–350 ms`); avoid full-field peripheral motion |

## Production Patterns

### 1. Three.js / React Three Fiber — Weighted Hover + 3D Volume-Preserving Squash
```tsx
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function BouncyProductMesh({ active }: { active: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const velY = useRef(0);
  const scaleY = useRef(1);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const m = mesh.current;
    if (!m) return;

    // Spring-driven Y scale with true 3D volume conservation (sx = sz = 1/sqrt(sy))
    const targetY = active ? 0.84 : 1.0;
    const force = (targetY - scaleY.current) * 180 - velY.current * 14;
    velY.current += force * dt;
    scaleY.current = Math.max(0.65, scaleY.current + velY.current * dt);

    const xz = 1 / Math.sqrt(scaleY.current);
    m.scale.set(xz, scaleY.current, xz);

    // Subtle Secondary Action: gentle idle float + damped rotation toward target
    m.position.y = THREE.MathUtils.damp(
      m.position.y,
      (active ? 0.18 : 0) + Math.sin(state.clock.elapsedTime * 2.2) * 0.04,
      6,
      dt
    );
    m.rotation.y = THREE.MathUtils.damp(m.rotation.y, active ? 0.45 : 0, 5, dt);
  });

  return <mesh ref={mesh}>{/* geometry + material */}</mesh>;
}
```

### 2. Blender (`bpy`) — Pose-to-Pose F-Curve Easing & Overshoot
```python
import bpy

def ease_object_fcurves(obj, handle_type="AUTO_CLAMPED"):
    """Apply smooth Slow-In/Slow-Out Bezier handles (never ship raw LINEAR)."""
    if not obj.animation_data or not obj.animation_data.action:
        return
    for fcurve in obj.animation_data.action.fcurves:
        for kp in fcurve.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = handle_type
            kp.handle_right_type = handle_type
        fcurve.update()
```

## The 12 Principles for Hard-Surface & Spatial Objects

- **Hard-surface products (phones, cars, headphones)** don't bend like rubber—express **Squash & Stretch** through suspension compression, lens focus pull, camera FOV punch, and micro-recoil on landing.
- **Anticipation:** Subtle counter-rotation (`2–4°`) or camera pull-back (`3–5%` dolly) right before a fast reveal push-in.
- **Solid Drawing:** Check silhouettes from the actual render camera—not just perspective viewport—and verify rim light separates dark materials from dark backdrops.
- **XR / VisionOS Comfort:** Anchor spatial panels in world space (`0.8–2.5 m`), use gentle scale/opacity depth cues instead of fast z-fly-ins, and maintain locked `90+ fps` above all visual flourishes.

## Never Ship (3D Anti-Patterns)

- **Never** allocate `new THREE.Vector3()` or `new THREE.Color()` inside `useFrame` / `requestAnimationFrame`—GC pauses cause dropped frames.
- **Never** leave default linear F-curves on Blender camera rigs or product turntables.
- **Never** animate the user's head/camera position involuntarily in VR/XR—instant motion sickness.
- **Never** run full-viewport continuous WebGL animations without checking `prefers-reduced-motion` (freeze to an appealing hero pose or subtle static lighting).

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
