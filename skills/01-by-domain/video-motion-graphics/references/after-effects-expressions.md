# After Effects Expressions (Disney Physics Rigs)

Drop-in expressions for applying **Squash & Stretch**, **Follow Through**, **Overlapping Action**, and **Inertial Overshoot** in After Effects without hand-keyframing every bounce.

## 1. Inertial Overshoot (Follow Through on Any Property)
Apply to Position, Scale, or Rotation after standard eased keyframes:

```javascript
// Damped harmonic overshoot following the last keyframe's exit velocity
const freq = 3.0;   // Oscillations per second (2.0 = heavy, 4.0 = snappy)
const decay = 5.5;  // Damping rate (higher = settles faster)

let n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) n--;
}

if (n > 0) {
  const t = time - key(n).time;
  const amp = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  const w = freq * Math.PI * 2;
  value + amp * (Math.sin(t * w) / Math.exp(decay * t) / w);
} else {
  value;
}
```

## 2. Volume-Preserving Velocity Squash & Stretch (Apply to Scale)
Compresses/stretches along motion velocity while conserving 2D area (`sx * sy = 10000` in AE percentage units):

```javascript
const maxStretch = 18; // Max % stretch at peak speed
const speedRef = 1800; // px/sec that maps to maxStretch
const spd = transform.position.speed;
const factor = Math.min(spd / speedRef, 1) * (maxStretch / 100);

const sy = 1 + factor;
const sx = 1 / sy; // Exact area preservation
[value[0] * sx, value[1] * sy];
```
*(Set the layer's Anchor Point at the contact base for ground impacts, or pair with Auto-Orient Along Path for flying projectiles.)*

## 3. Parent-Child Overlapping Action (`valueAtTime`)
Attach to a child layer's Rotation or Position so loose elements (tails, ribbons, captions, badges) trail their parent by `lagFrames`:

```javascript
const lagFrames = 3; // 2–5 frames at 30fps
const lagSec = lagFrames * thisComp.frameDuration;
const p = thisLayer.parent;
p ? p.transform.rotation.valueAtTime(time - lagSec) * 0.85 : value;
```

## 4. Layer-Index Staggered Reveal (Overlapping Cascade)
Drive multiple cards or title lines from a single master null (`"Master_Ctrl"`) with capped stagger:

```javascript
const master = thisComp.layer("Master_Ctrl").transform.position;
const delayPerLayer = 2 * thisComp.frameDuration; // 2 frames per item
const maxDelay = 8 * thisComp.frameDuration;      // Cap total stagger
const offset = Math.min((index - 1) * delayPerLayer, maxDelay);
master.valueAtTime(time - offset);
```

## 5. Graph Editor Defaults
- Work in the **Speed Graph** for spatial position arcs (easy asymmetric peaks: steep acceleration on exit, long trailing tail on enter).
- Work in the **Value Graph** when authoring overshoot or bounce directly on separated X/Y dimensions.
- Enable **Motion Blur** with a `180°` shutter angle (standard film cadence) or `90°–120°` for razor-sharp kinetic UI captures.
