# Three.js, React Three Fiber, and Blender

## React Three Fiber

Change objects inside `useFrame`; never set React state there. Make vectors once, outside the loop.

```tsx
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { type Group, MathUtils } from "three";

export function SquashBall(props: { position?: [number, number, number] }) {
  const pivot = useRef<Group>(null);
  const [pressed, setPressed] = useState(false);

  useFrame((_, delta) => {
    if (!pivot.current) return;
    const dt = Math.min(delta, 1 / 20); // coming back to the tab must not cause a leap
    const y = MathUtils.damp(pivot.current.scale.y, pressed ? 0.8 : 1, 14, dt);
    const xz = 1 / Math.sqrt(y); // two axes share the change, so volume holds
    pivot.current.scale.set(xz, y, xz);
  });

  return (
    // The group's origin is the contact point; the ball sits on top of it.
    <group {...props} ref={pivot} onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)} onPointerOut={() => setPressed(false)}>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.5, 48, 32]} />
        <meshStandardMaterial color="#f08a63" />
      </mesh>
    </group>
  );
}
```

`damp` never overshoots. For bounce, keep a velocity and step a spring, or use `@react-spring/three`.

## Camera

- One slow move at a time, ending still. Move the camera or the subject, not both.
- Ease the point it looks at separately from its position, slightly later.
- Turn rotations with quaternions (`quaternion.slerp`), or they will spin the long way around.
- With reduced motion, cut or fade between viewpoints. Check `matchMedia("(prefers-reduced-motion: reduce)")`.
- In VR and AR, never move the viewer's camera for them. Fade to black, move, and fade back.

## Loaded characters

- Blend clips with `action.reset().crossFadeTo(next, 0.2, true)`. Snapping between clips is the most visible mistake.
- Set the walk clip's `timeScale` from actual speed, or the feet slide.
- Only animate what is on screen. `frameloop="demand"` stops rendering when nothing moves.

## Blender

Set interpolation by script. Blender 5 moved curves into slots and removed `action.fcurves`; this works before and after.

```python
# test: blender
import bpy

def fcurves_of(obj):
    """All animation curves on an object, in Blender 4.x and 5.x."""
    data = obj.animation_data
    if not data or not data.action:
        return []
    if hasattr(data.action, "fcurves"):
        return list(data.action.fcurves)
    from bpy_extras import anim_utils
    bag = anim_utils.action_get_channelbag_for_slot(data.action, data.action_slot)
    return list(bag.fcurves) if bag else []

def bounce_drop(obj, start=1, fall=12, height=4.0):
    """Drops onto z=0 with a real landing, then a squash that keeps its volume. Origin must be at the base."""
    hit = start + fall
    for frame, z in ((start, height), (hit, 0.0)):
        obj.location.z = z
        obj.keyframe_insert("location", index=2, frame=frame)
    for frame, sz in ((hit - 1, 1.12), (hit + 2, 0.75), (hit + 7, 1.05), (hit + 12, 1.0)):
        obj.scale = (sz ** -0.5, sz ** -0.5, sz)
        obj.keyframe_insert("scale", frame=frame)
    for curve in fcurves_of(obj):
        for point in curve.keyframe_points:
            if curve.data_path == "location":
                point.interpolation, point.easing = "QUAD", "EASE_IN"  # fastest at the floor
            else:
                point.interpolation = "BEZIER"
        curve.update()
```

- Block the poses with **Constant** interpolation first. If the stills work, switch to Bezier.
- Overshoot comes from an extra key or free handles. Auto-clamped handles exist to prevent it.
- Turntables and conveyor belts are the place for Linear. Repeat the first frame one past the end so loops do not stutter.
