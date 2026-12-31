# After Effects expressions

JavaScript engine. These are checked with a small simulation of the expression API in this repository, not inside After Effects, so preview them.

## Overshoot after the last keyframe

On Position, Scale, or Rotation. It uses the speed **arriving** at the key, so that key must not be fully eased: leave some speed coming in, or make it linear. With Easy Ease the arriving speed is zero and nothing will overshoot.

```javascript
// ae: overshoot
const freq = 2.5, decay = 6;
let n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) n--;
}
if (n > 0) {
  const t = time - key(n).time;
  const v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  add(value, mul(v, Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t) / (freq * 2 * Math.PI)));
} else value;
```

## Stretch along the direction of travel

On Scale, with **Layer > Transform > Auto-Orient > Along Path** turned on. Auto-orient points the layer's X axis along the path, so X is the one that stretches.

```javascript
// ae: stretch
const v = transform.position.velocity;
const amount = Math.min(0.35, length(v) / 6000);
const sx = 1 + amount;
value.length > 2 ? [value[0] * sx, value[1] / sx, value[2]] : [value[0] * sx, value[1] / sx];
```

## A part that trails behind its parent

On Rotation of a child. A child already turns with its parent, so add only the difference between then and now.

```javascript
// ae: trail
const lag = 3 * thisComp.frameDuration;
hasParent ? value + (parent.transform.rotation.valueAtTime(time - lag) - parent.transform.rotation) : value;
```

## Layers following one leader, each a little later

On Position. It adds the leader's movement, so every layer keeps its own place.

```javascript
// ae: follow
const leader = thisComp.layer("Leader");
const lag = (index - leader.index) * 2 * thisComp.frameDuration;
const p = leader.transform.position;
add(value, sub(p.valueAtTime(time - lag), p.valueAtTime(0)));
```

## Without expressions

- Set eases by looking at the **speed graph**. Text and UI: fast start, long soft landing (about 10% influence out, 80-90% in).
- Pre-compose anything that needs both a move and a squash, with the anchor point at the contact edge.
- Motion blur at a 180-degree shutter for fast moves, off for type that is being read.
- Keep durations in frames and name layers. The next person will thank you.
