# Remotion, and HTML to video

Checked against Remotion 4.0.553.

## The one rule

Every frame is a pure function of its number. No CSS transitions or keyframes, no `Math.random()` (use `random("seed")` from Remotion), no `Date.now()`, no timers, no state that builds up. Frames render out of order, in parallel.

## A title that lands

```tsx
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Title: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exit }}>
      <h1 style={{ display: "flex", gap: "0.25em", fontSize: 120, margin: 0 }}>
        {text.split(" ").map((word, i) => {
          const rise = spring({ frame: frame - Math.min(i, 5) * 3, fps, config: { mass: 1, stiffness: 200, damping: 24 } });
          return (
            <span key={i} style={{ overflow: "hidden", padding: "0.1em 0" }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - rise) * 110}%)` }}>{word}</span>
            </span>
          );
        })}
      </h1>
    </AbsoluteFill>
  );
};
```

## Impact with weight

Falling is `easeIn`, so it is fastest on contact. The squash is driven by frames after contact. `interpolate` needs an input range that only goes up, so do not feed it a spring that overshoots and comes back.

```tsx
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Drop: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const contact = Math.round(0.35 * fps);
  const y = interpolate(frame, [0, contact], [-600, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const t = Math.max(0, frame - contact) / fps;
  const squash = frame < contact ? 0 : 0.22 * Math.exp(-9 * t) * Math.cos(26 * t); // a ringing that dies out
  return (
    <div style={{ transform: `translateY(${y}px) scale(${1 / (1 - squash)}, ${1 - squash})`, transformOrigin: "50% 100%" }}>{children}</div>
  );
};
```

## Scenes and sound

```tsx
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";

export const Film: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (seconds: number) => Math.round(seconds * fps);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Sequence durationInFrames={s(2.5)} name="Hook" />
      <Sequence from={s(2.5)} durationInFrames={s(4)} name="Demo" />
      <Sequence from={s(0.35)} name="Hit"><Audio src={staticFile("hit.wav")} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
```

- `<TransitionSeries>` from `@remotion/transitions` overlaps two scenes. The overlap shortens the total.
- Use `<Img>`, `<OffthreadVideo>` or the `@remotion/media` video, and `@remotion/fonts`, so frames wait for assets to load.
- Long text: `fitText` from `@remotion/layout-utils`.

```bash
npx remotion still src/index.ts Film out/f040.png --frame=40
npx remotion render src/index.ts Film out/film.mp4 --crf=18
```

## Without a framework

Put everything in `window.renderAt(seconds)`, step it from a headless browser, and pipe the screenshots out:

```bash
ffmpeg -framerate 30 -i frames/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart out.mp4
```

Motion blur on fast moves: render 4-8 sub-frames across half the frame's duration and average them.

GIF for a README, with a proper palette:

```bash
ffmpeg -i out.mp4 -vf "fps=30,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" out.gif
```
