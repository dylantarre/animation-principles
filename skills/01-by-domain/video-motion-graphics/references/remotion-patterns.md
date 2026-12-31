# Remotion & Headless Code-Video Patterns

Practical Disney 12-Principles recipes for **Remotion** (React-to-MP4) and deterministic **Canvas/SVG + FFmpeg** renders.

## 1. Deterministic Time Rule
Every visual property MUST derive purely from `frame` and `fps` (`useCurrentFrame()`, `useVideoConfig()`).
- **Never** use CSS `transition`, CSS `@keyframes`, `setTimeout`, `requestAnimationFrame`, `Date.now()`, or unseeded `Math.random()` inside Remotion components—parallel workers render frames out of order, so CSS/timer animations will stutter or vanish.
- Use Remotion's `random("seed-key")` for deterministic procedural secondary particles.

## 2. Calibrated Remotion Spring Configs (`30 fps` / `60 fps`)

| Beat Type | `spring()` Config | Behavior |
|-----------|-------------------|----------|
| Snappy UI card / badge | `{ damping: 18, stiffness: 240, mass: 0.7 }` | Crisp arrival, tiny `~3%` overshoot |
| Kinetic headline pop | `{ damping: 14, stiffness: 220, mass: 0.8 }` | Punchy settle, lively follow-through |
| Mascot / character land | `{ damping: 10, stiffness: 200, mass: 0.9 }` | Clear elastic rebound (pair with volume-preserving squash) |
| Weighted hero / device | `{ damping: 24, stiffness: 140, mass: 1.4 }` | Confident, zero-bounce heavy stop |
| Smooth camera pan | `interpolate(..., { easing: Easing.bezier(0.16, 1, 0.3, 1) })` | Silky film deceleration |

## 3. Staggered Masked Headline (Staging + Overlapping Action + Hold)

```tsx
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export const KineticLine: React.FC<{ words: string[]; startFrame?: number }> = ({
  words,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", gap: "0.32em", flexWrap: "wrap" }}>
      {words.map((word, i) => {
        // 3 frames stagger @ 30fps (100ms), capped tight
        const wordFrame = Math.max(0, frame - startFrame - i * 3);
        const progress = spring({
          frame: wordFrame,
          fps,
          config: { damping: 16, stiffness: 240, mass: 0.75 },
        });
        const y = interpolate(progress, [0, 1], [115, 0]);
        const opacity = interpolate(wordFrame, [0, 4], [0, 1], { extrapolateRight: "clamp" });

        return (
          <span key={`${word}-${i}`} style={{ overflow: "hidden", display: "inline-block" }}>
            <span style={{ display: "inline-block", transform: `translateY(${y}%)`, opacity }}>
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};
```

## 4. Audio-Synced Secondary Impact
- Place impact SFX (`<Audio src={staticFile("thump.wav")} />`) inside a `<Sequence from={impactFrame - 1}>` (1 frame early at 30 fps matches human audio-visual fusion).
- Trigger subtle background accent reaction (ring pulse or `scale: 1.0 → 1.02 → 1.0` over 8 frames) on the exact `impactFrame`.

## 5. Proof-Frame Visual Inspection Workflow
Before encoding a 60-second 4K render, export key proof stills (anticipation, mid-action, impact, hold) and inspect them visually for overlap, contrast, and text clipping:

```bash
npx remotion still MainComp out/proof-f12.png --frame=12
npx remotion still MainComp out/proof-f28.png --frame=28
npx remotion still MainComp out/proof-f60.png --frame=60
```

## 6. Headless HTML/Canvas → High-Quality MP4 / GIF via FFmpeg
When rendering deterministic Canvas/SVG frames (`frame-0001.png` ... `frame-0180.png`) without Remotion:

```bash
# Crisp H.264 MP4 (web & YouTube compatible)
ffmpeg -y -framerate 60 -i frames/frame-%04d.png \
  -c:v libx264 -pix_fmt yuv420p -crf 17 -movflags +faststart out.mp4

# High-quality palette-optimized GIF for GitHub READMEs
ffmpeg -y -framerate 30 -i frames/frame-%04d.png \
  -vf "fps=30,scale=720:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" \
  out.gif
```
