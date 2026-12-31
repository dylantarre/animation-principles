---
name: video-motion
description: Use when making motion for video. Titles, kinetic type, logo reveals, lower thirds, product and explainer videos, social clips, and data videos in Remotion, HTML or canvas rendered with FFmpeg, or After Effects, and when writing prompts for AI video models such as Veo, Kling, Seedance, or Runway.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Video motion

Nobody can click a video to hurry it up or go back. Rhythm and readability are the whole job.

## Start here

1. **Write the beats before any code.** One line each: time, what we see, what we should think. If a beat has two ideas, split it.
2. **Set the still frames.** Design the key frame of every beat as if it were a poster. Motion cannot rescue a weak layout.
3. **Then animate between them.**

| Tool | Reference |
|---|---|
| Remotion, or HTML and FFmpeg | `references/remotion.md` |
| After Effects expressions | `references/after-effects.md` |
| AI video prompts | `references/ai-video.md` |

## Timing, in frames at 30 fps

| Beat | Frames |
|---|---|
| Small pop or snap | 5-8 |
| Text or lower third arriving | 12-18 |
| The same leaving | 8-12 |
| Large move or camera push | 20-40 |
| Logo resolve | 30-50, then hold at least 30 |

- **Reading time:** 0.3 s per word, plus half a second, counted from when the text **stops**. Read it aloud once at normal speed; if you cannot finish, hold longer.
- Work in seconds times `fps`, so the piece survives a change of frame rate.

## Rhythm

- **Contrast speeds.** A fast move is only fast next to a hold. Constant medium-speed drift is what makes generated promos feel cheap.
- **Let it land.** After each important thing arrives, nothing moves for at least half a second.
- **Overlap by 2-5 frames** within a beat; cut cleanly between beats.
- **Cut on movement.** Leave in the direction the next shot enters.
- **One hero per shot.** If the background, the headline, and the product all move, none of them is the subject.
- **Sound carries half the weight.** Put the hit on the contact frame. If you have to miss, be a frame late rather than early.

## Type

- Move words or lines, not letters, unless the word itself is the show.
- Reveal from behind a mask edge; it looks more intentional than a fade.
- Keep distortion under about 5% on anything people need to read.
- Social crops: keep words away from the top 15% and bottom 25% of a vertical frame, where the app draws its buttons.

## Look before you render the whole thing

Render stills of the key frames plus two or three frames mid-move. Check clipping, overlap, contrast, and spelling at full size. Watch once with the sound off, and once at phone size. Then render.
