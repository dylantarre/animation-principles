---
name: game-motion
description: Use when animating a game or real-time 3D scene. Character movement, jumps, attacks, hit feedback, screen shake, game feel or "juice", sprite animation, cameras, and object motion in Godot, Unity, Three.js, React Three Fiber, canvas, or Blender.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Game and real-time motion

In a game, motion is information the player acts on. Response comes first, clarity second, beauty third.

## Start here

1. **Find how the game keeps time and moves things now:** fixed or variable step, tween library, animation system. Build on it.
2. **Get the control right with gray boxes.** Add squash, dust, and shake only after it feels good without them.
3. Code: `references/engines.md` for Godot, Unity, and canvas; `references/three-blender.md` for Three.js, React Three Fiber, and Blender.

## Who is moving decides the wind-up

| | Player | Enemy |
|---|---|---|
| Wind-up | None on movement and jump. Short on attacks, and cancelable. | Long and unmistakable. It is how the player learns what is coming. |
| Response | Something visible within 1-2 frames of the press | Consistent, so it can be learned |

Put the player's anticipation somewhere it costs nothing: squash on the launch frame, dust behind the feet, a pose that leads into the action.

## Starting numbers at 60 fps

Tune from here. Genre matters more than any table.

| Action | Wind-up | Active | Recovery | Hit pause |
|---|---|---|---|---|
| Light attack | 3-5 | 2-4 | 6-10 | 2-4 |
| Heavy attack | 12-18 | 4-7 | 14-22 | 6-10 |
| Dash | 0-2 | 8-12 | 4-8 | |
| Enemy attack | 20-45, longer for bosses | 4-6 | 15-40, the player's opening | |

## Forgiveness the player never notices

These do more for feel than any effect:

- **Coyote time:** allow a jump for about 6 frames after leaving a ledge.
- **Jump buffer:** remember a jump pressed about 6 frames before landing.
- **Variable height:** letting go early cuts upward speed by about half.
- **Heavier fall:** gravity 1.5-2 times stronger on the way down, with a slight float at the top.
- **Cancel windows:** late recovery can be interrupted by movement or a dodge.

## Impact

Layer in this order and stop when it is enough:

1. The target reacts: flash, recoil, knockback in the direction of the hit.
2. Hit pause for the two fighters. Keep the interface, music, and particles running.
3. Sound, on the same frame.
4. Camera kick **along the hit**, 2-6 pixels, fading in under 0.2 s. Not random jitter.
5. Particles, fast at first and slowing hard.

Scale it all to the importance of the hit. If everything shakes, nothing is heavy.

## Always

- **Never tie motion to the frame rate.** `x += (target - x) * 0.1` is faster on a 144 Hz screen. Use `1 - exp(-rate * dt)`.
- **Squash from the feet,** and keep volume: `x = 1 / y` in 2D, `x = z = 1 / sqrt(y)` in 3D. Squash the visual, never the collider.
- **Silhouettes:** fill the attack pose black at gameplay size. If it does not read, redraw the pose.
- **Settings:** shake, flash, and camera motion each from 0 to 100%.

## Check

Record at 60 fps and step through the frames. Count the frames from press to first visible change. Then test at 30 and 144 fps: jump height and distance must match.
