# Godot, Unity, and canvas

The canvas code is run by this repository's tests. The Godot and Unity code follows their public APIs but has not been run here, so test it in your project.

## A jump that feels right (canvas, TypeScript)

Choose the height and time to the top. Gravity and launch speed follow from them.

```ts
// test: jump
const HEIGHT = 120, RISE = 0.36, FALL = 1.7;        // px, seconds to the top, extra weight falling
const GRAVITY = (2 * HEIGHT) / RISE ** 2;
const LAUNCH = (2 * HEIGHT) / RISE;
const COYOTE = 0.1, BUFFER = 0.1;

export class Jumper {
  y = 0; vy = 0;                                    // up is positive
  sinceGround = 0; sincePress = Infinity;
  squash = 0; squashV = 0;                          // visual only

  press() { this.sincePress = 0; }
  release() { if (this.vy > 0) this.vy *= 0.5; }    // short tap, short jump

  /** Call with a fixed dt, such as 1 / 120. */
  step(dt: number) {
    this.sinceGround += dt; this.sincePress += dt;
    if (this.sincePress <= BUFFER && this.sinceGround <= COYOTE) {
      this.vy = LAUNCH; this.squashV = 5;
      this.sincePress = this.sinceGround = Infinity;
    }
    const g = this.vy < 0 ? GRAVITY * FALL : GRAVITY;
    this.y += this.vy * dt - 0.5 * g * dt * dt;     // exact for constant gravity
    this.vy -= g * dt;
    if (this.y <= 0) {
      if (this.vy < -100) this.squashV = this.vy / 90; // harder landing, deeper squash
      this.y = 0; this.vy = 0; this.sinceGround = 0;
    }
    this.squashV += (-this.squash * 600 - this.squashV * 26) * dt;
    this.squash += this.squashV * dt;
  }
  get scale(): [number, number] { const sy = Math.max(0.6, 1 + this.squash); return [1 / sy, sy]; }
}
```

Run it on a fixed step and draw between steps:

```ts
let last = performance.now(), spare = 0;
const STEP = 1 / 120;
function loop(now: number) {
  spare += Math.min(0.1, (now - last) / 1000); last = now; // a long stall must not cause a leap
  while (spare >= STEP) { player.step(STEP); spare -= STEP; }
  draw(player);
  requestAnimationFrame(loop);
}
```

## Godot 4: landing squash

`$Visual` holds the sprite, with its origin at the feet. The collider is outside it.

```gdscript
extends CharacterBody2D

@onready var visual: Node2D = $Visual
var squash := 0.0
var squash_v := 0.0
var fall_speed := 0.0

func _physics_process(delta: float) -> void:
    var was_airborne := not is_on_floor()
    fall_speed = velocity.y
    move_and_slide()
    if was_airborne and is_on_floor() and fall_speed > 100.0:
        squash_v = -fall_speed / 90.0
    # Bounces a little, then settles. Raise 26 toward 49 for no bounce.
    squash_v += (-squash * 600.0 - squash_v * 26.0) * delta
    squash += squash_v * delta
    var sy := maxf(0.6, 1.0 + squash)
    visual.scale = Vector2(1.0 / sy, sy)
```

For one-off moves, use `create_tween()` with `set_trans(Tween.TRANS_BACK)` and `set_ease(Tween.EASE_OUT)`. Kill the previous tween first.

## Unity: hit pause for the fighters only

`Time.timeScale = 0` also stops the interface, particles, and anything else on scaled time, and it fights with your pause menu. Freeze the two characters instead.

```csharp
using System.Collections;
using UnityEngine;

public class HitPause : MonoBehaviour
{
    [SerializeField] Animator animator;
    [SerializeField] Rigidbody2D body;
    Coroutine running;
    Vector2 savedVelocity;

    /// <summary>Call on both the attacker and the target.</summary>
    public void Play(int frames)
    {
        if (running != null) StopCoroutine(running);
        else { savedVelocity = body.linearVelocity; body.simulated = false; animator.speed = 0f; }
        running = StartCoroutine(Hold(frames / 60f));
    }

    /// <summary>Knockback to apply when the pause ends.</summary>
    public void SetExitVelocity(Vector2 v) => savedVelocity = v;

    IEnumerator Hold(float seconds)
    {
        yield return new WaitForSeconds(seconds); // scaled time, so a pause menu pauses this too
        Resume();
    }

    void Resume()
    {
        running = null;
        animator.speed = 1f;
        body.simulated = true;
        body.linearVelocity = savedVelocity;
    }

    void OnDisable() { if (running != null) Resume(); }
}
```

`linearVelocity` is Unity 6; earlier versions call it `velocity`.

## Camera kick

Push along the hit, then spring back. For shake, use smooth noise and square the strength, so small hits stay small.

```ts
// test: camera
export class Camera {
  x = 0; y = 0; vx = 0; vy = 0;
  constructor(public strength = 1) {}               // the player's setting, 0 to 1
  kick(dx: number, dy: number, px = 4) {
    const len = Math.hypot(dx, dy) || 1, impulse = px * 45 * this.strength;
    this.vx += (dx / len) * impulse; this.vy += (dy / len) * impulse;
  }
  step(dt: number) {
    this.vx += (-this.x * 500 - this.vx * 40) * dt; this.x += this.vx * dt;
    this.vy += (-this.y * 500 - this.vy * 40) * dt; this.y += this.vy * dt;
  }
}
```

## Sprites

- Animate on twos (12 drawings a second) with holds on the key poses. Uneven frame lengths beat more frames.
- One smear frame between wind-up and hit makes a fast attack readable.
- Keep the contact foot on the same pixel in every frame of a stance.
