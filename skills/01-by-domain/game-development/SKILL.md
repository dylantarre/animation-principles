---
name: game-development
description: Use when implementing game animations, player feedback, character movement, combat juice, or interactive entertainment in Unity, Unreal, Godot, Canvas, or other game engines. Applies Disney's 12 principles with 60fps frame data, anticipation tells, and hit-stop.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Game Development Animation & Feel

In games, Disney's 12 principles are **gameplay readability and tactile responsiveness**, not passive decoration. Input acknowledgment must register on frame 1–2 (`<33 ms` at 60 fps), while anticipation, hit-stop, and follow-through sell weight and fairness.

## Frame-Data Budget (60 fps Reference)

| Action | Anticipation (Startup) | Active | Follow Through (Recovery) | Hit-Stop (Impact Freeze) |
|--------|------------------------|--------|---------------------------|--------------------------|
| Light attack / jab | `3–5 f` (`50–83 ms`) | `2–4 f` | `6–10 f` | `2–3 f` |
| Heavy attack / slam | `12–18 f` (`200–300 ms`) | `4–7 f` | `14–22 f` | `5–8 f` |
| Jump launch | `0–2 f` (immediate liftoff, squash blends into launch) | Parabolic arc | `4–6 f` landing squash | — |
| Dodge / dash | `1–2 f` | `8–12 f` | `4–8 f` | — |
| Enemy telegraphed strike | `18–32 f` (`300–530 ms`) | `4–6 f` | `14–20 f` | `4–6 f` |

> **Player vs. Enemy Anticipation Rule:** Player inputs must feel **instant**—put anticipation inside the *first 1–2 frames* or cancelable startup so controls never feel sluggish. Enemy attacks need **long, unmistakable anticipation** (silhouette shift + audio/flash cue) so players can read and react fairly.

## The 12 Principles for Game Feel ("Juice")

- **Squash & Stretch:** Preserve volume (`sx * sy = 1` in 2D; `sx * sy * sz = 1` in 3D, so `sx = sz = 1 / sqrt(sy)`). Anchor pivot at the character's **feet** (`y = 0`) so landing squash presses into the ground instead of hovering.
- **Anticipation:** Compress vertically + pull limb/weapon opposite the strike vector; pair with a distinct high-contrast flash or sound cue for enemy tells.
- **Staging:** Silhouette must read cleanly in solid black at gameplay camera distance. Separate foreground actors from background layers by value contrast and saturation.
- **Straight Ahead vs. Pose to Pose:** Author attacks, jumps, and emotes **pose-to-pose** (snappy extremes + smear frames); drive capes, hair, tails, antennas, and camera spring recovery **straight ahead** via damped springs or Verlet chains.
- **Follow Through & Overlapping Action:** Keep weapon trails, cloth, dust puffs, and secondary appendages moving `4–10 frames` past body stop; allow player movement inputs to **cancel** late recovery frames for crisp control.
- **Slow In / Slow Out:** Attacks snap fast-out (`ease-out` / sharp tangent) and linger on recovery (`ease-in-out`); jumps use higher gravity on descent (`1.3×–1.6×` fall gravity) than ascent so apexes feel hangy and landings feel punchy.
- **Arc:** Sword slashes, throws, knockback trajectories, and jump curves follow bold circular/parabolic arcs—never straight-line interpolation.
- **Secondary Action:** On contact frame, layer 2–3 restrained effects: `2–5 f` hit-stop + directional camera kick (`3–6 px` along impact vector, not random jitter) + spark/dust burst + synchronized SFX.
- **Exaggeration:** Push hit-frames, apex stretches, and smear frames `20–35%` past anatomy so fast 60 fps motion reads clearly at speed.

## Cross-Engine Patterns

### Godot 4 (GDScript — Volume-Preserving Landing Squash + Spring Recovery)
```gdscript
extends Node2D

@onready var sprite: Node2D = $SpritePivot # Pivot anchored at feet
var scale_vel := Vector2.ZERO
var squash_target := Vector2.ONE

func trigger_impact(intensity: float = 0.28) -> void:
    # Preserve area: sx * sy = 1.0
    var sy := 1.0 - intensity
    var sx := 1.0 / sy
    sprite.scale = Vector2(sx, sy)

func _physics_process(delta: float) -> void:
    # Critically-damped / lightly bouncy spring back to (1, 1)
    var stiffness := 260.0
    var damping := 18.0
    var force := (squash_target - sprite.scale) * stiffness - scale_vel * damping
    scale_vel += force * delta
    sprite.scale += scale_vel * delta
```

### Unity (C# — Independent Hit-Stop Without Freezing Audio/UI)
```csharp
public class HitStopController : MonoBehaviour {
    private float _remaining;

    public void Trigger(int frames, float targetFps = 60f) {
        _remaining = Mathf.Max(_remaining, frames / targetFps);
        Time.timeScale = 0f;
    }

    private void Update() {
        if (_remaining <= 0f) return;
        _remaining -= Time.unscaledDeltaTime;
        if (_remaining <= 0f) Time.timeScale = 1f;
    }
}
```

### HTML5 Canvas / TypeScript (Fixed-Timestep Jump + Asymmetric Gravity)
```ts
// Asymmetric gravity: crisp jump ascent, weighty descent
const gravity = velY < 0 ? 1850 : 2700;
velY += gravity * dt;
y += velY * dt;

// Velocity-driven stretch while airborne (volume-preserving)
const stretch = Math.min(0.24, Math.abs(velY) / 3800);
scaleY = 1 + stretch;
scaleX = 1 / scaleY;
```

## Never Ship (Game Animation Anti-Patterns)

- **Never** tie spring or lerp integration directly to frame count (`scale += (1 - scale) * 0.2`)—use framerate-independent `delta` / exponential decay (`1 - exp(-k * dt)`) so 60 Hz, 120 Hz, and 240 Hz monitors behave identically.
- **Never** delay player jump/attack input response with a long uncancelable anticipation animation—players read startup lag over 3 frames as broken controls.
- **Never** apply constant chaotic screen shake on every minor hit—use directional impulse kicks + brief hit-stop, and expose a **Screen Shake / Motion Intensity** accessibility toggle (`0–100%`).
- **Never** center-pivot a grounded character's squash transform (feet will detach from the floor on impact).

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
