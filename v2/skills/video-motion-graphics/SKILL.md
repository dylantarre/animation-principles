---
name: video-motion-graphics
description: Use when creating After Effects compositions, Premiere Pro motion, video titles, explainer or launch videos, kinetic type, broadcast motion graphics, Remotion or Canvas/FFmpeg renders, or AI video prompts (Veo, Sora, Kling, Seedance). Applies Disney's 12 principles.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Video & Motion Graphics

Apply Disney's 12 animation principles to frame-based video production: **Remotion** (React-to-MP4), **headless Canvas/SVG + FFmpeg**, **After Effects**, and **generative AI video direction**.

## Choose Your Pipeline First

1. **Product launches, kinetic type, UI demos, data stories in code** → Use **Remotion** (`useCurrentFrame`, `spring`, `interpolate`) or headless HTML/Canvas + FFmpeg. Read `references/remotion-patterns.md`.
2. **Broadcast graphics, title packages, expression rigs** → Use **After Effects** expressions (`valueAtTime`, damped harmonic overshoot). Read `references/after-effects-expressions.md`.
3. **Generative AI video clips (Veo, Sora, Kling, Seedance, Runway)** → Direct physical timing beats, anticipation, camera staging, and follow-through explicitly in the prompt. Read `references/ai-video-direction.md`.

## Frame-Rate & Timing Budget

Always specify video motion in **frames** anchored to target FPS, not arbitrary milliseconds.

| Motion Beat | 24 fps (Cinema) | 30 fps (Social/Web) | 60 fps (UI/Product) | Easing / Curve |
|-------------|-----------------|---------------------|---------------------|----------------|
| Whip snap / micro pop | 4–6 f | 5–8 f | 10–15 f | Fast ease-out / snappy spring |
| Lower third enter | 10–14 f | 12–18 f | 24–36 f | Decelerate (`cubic-bezier(0.16, 1, 0.3, 1)`) |
| Lower third exit | 6–9 f | 8–12 f | 16–24 f | Accelerate (`cubic-bezier(0.4, 0, 1, 1)`) |
| Kinetic headline reveal | 12–18 f | 15–24 f | 30–48 f | Masked slide + 3–5 f word stagger |
| Logo / hero lockup | 24–42 f | 30–50 f | 60–100 f | Anticipation (4 f) + spring settle |
| Scene cut / match transition | 8–14 f | 10–18 f | 20–36 f | Symmetric ease-in-out with motion blur |
| Reading hold (per 3–5 words) | 28–42 f | 36–54 f | 72–108 f | Subtle 1–2% drift or clean hold |

## The 12 Principles for Video Craft

- **Staging & Shot Discipline:** One clear focal point per cut. Never move headline, background grid, and product mockup at equal velocity simultaneously—lead with the subject, trail chrome by `3–6 frames` (at 30 fps).
- **Anticipation:** Add `2–4 frames` of reverse pull or compression (`scale 0.94` or `-12 px`) right before major launches, scene whips, or title slams.
- **Squash & Stretch:** Apply volume-preserving deformation (`scaleX * scaleY ≈ 1`) on elastic title slams, mascot drops, and kinetic shapes. Keep typography deformation subtle (`≤8%`) so letterforms stay crisp.
- **Follow Through & Overlapping Action:** Offset layered elements by `2–5 frames` (at 30 fps): container lands first, headline settles `+3 f`, subcopy `+6 f`, badge/CTA `+9 f`. Never stop every layer on the exact same frame.
- **Slow In & Slow Out:** Zero linear keyframes on camera moves or typography slides. Pair Remotion `spring({ fps, frame, config })` or custom cubic-bezier curves (`[0.16, 1, 0.3, 1]`) with a 180° shutter motion blur on fast moves.
- **Arcs:** Camera pushes, floating callouts, and icon sweeps should curve subtly (combine slight X drift with eased Y rise or curved camera path) rather than marching along rigid 90° rails.
- **Secondary Action:** Sync sound cues (whoosh, click, low thump) to the **exact contact/peak frame** (or `1–2 frames` early for perceptual punch). Background accents react to foreground impacts, never compete with them.
- **Exaggeration & Holds:** Contrast fast `6–12 f` action bursts with calm `24–45 f` reading holds. Constant mid-speed movement creates motion fatigue ("AI promo slop").

## Remotion Quick Pattern (Frame-Deterministic)

```tsx
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export const TitleSlam: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);

  // Anticipation (frames 0-3) -> Snappy spring launch
  const windUp = interpolate(local, [0, 3, 6], [0, 8, 0], { extrapolateRight: "clamp" });
  const pop = spring({
    frame: Math.max(0, local - 3),
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  const translateY = interpolate(pop, [0, 1], [36, 0]) + windUp;
  // Volume-preserving squash right as spring crosses 1.0
  const squash = interpolate(pop, [0.85, 1.03, 1], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scaleX = squash;
  const scaleY = 1 / squash;

  return (
    <h1
      style={{
        transform: `translateY(${translateY}px) scale(${scaleX}, ${scaleY})`,
        transformOrigin: "50% 100%",
        opacity: interpolate(local, [0, 5], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {text}
    </h1>
  );
};
```

## Never Ship (Video Anti-Slop Guardrails)

- **Never** default to "dark navy background + neon purple glow + floating glass cards + constant linear drift" unless the brand explicitly calls for it. Alternate light/dark beats and honor brand palette.
- **Never** use `Math.random()` or `Date.now()` inside frame renderers — every frame `f` must be a pure, deterministic function of `frame`.
- **Never** pack text tighter than its reading budget (minimum `~0.25 s` per word + `0.4 s` buffer after entrance settles).
- **Never** ship a full render without inspecting key proof frames (anticipation, apex/midpoint, impact/landing, final hold) at 100% scale for text clipping, overlap, and contrast.

## Deep-Dive References

- **Remotion springs, choreography, audio sync, and headless FFmpeg export:** Read `references/remotion-patterns.md`
- **Directing AI video models (Veo, Sora, Kling, Seedance) with Disney motion beats:** Read `references/ai-video-direction.md`
- **After Effects overshoot, stagger, and follow-through expressions:** Read `references/after-effects-expressions.md`

## Original v1 Guide

The full v1 version of this skill, with its original examples, is kept in `references/v1-guide.md`. Load it when working in an older API or tool that this file does not cover.
