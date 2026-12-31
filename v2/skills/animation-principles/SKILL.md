---
name: animation-principles
description: Use when anything should move and the question is how it should feel. Characters, mascots, logos, illustrations, celebrations, and requests like "bring this to life", "add some polish", "this feels stiff" or "make it feel premium". Covers whether to animate, how much, timing, weight, character rigging, and reduced motion. Pair with the skill for your platform.
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Animation principles

You already know the twelve principles by name. This skill is about using them with judgment, then proving the result by looking at it.

## 1. Read before you move anything

- **Existing project:** find its motion first. Search for duration and easing tokens, the animation library in `package.json`, and two or three existing transitions. Reuse them. Do not add a library, migrate one, or introduce a second set of tokens unless asked.
- **Existing look wins over this skill.** If the product is bouncy, be bouncy. If everything fades in 150 ms, so does your new thing.

## 2. Decide whether it should move

Motion has to do a job: show where something came from, confirm an action, explain a change, direct attention, or give a character life. If you cannot name the job, leave it still.

| How often it is seen | Budget |
|---|---|
| Constantly (typing, keyboard navigation, list hover) | None, or a color change under 100 ms |
| Many times a day (menus, tabs, toggles) | Short and quiet |
| Occasionally (dialogs, onboarding, page changes) | Room for one considered move |
| Rarely (first run, big success, a mascot's moment) | Spend it here |

**One thing leads.** Pick the element the eye should follow and give it the best motion. Everything else supports it or stays put. Staggering every element on the page is the most recognizable sign of generated motion. That is restraint, not plainness: when someone asks for delight, give the lead real character.

## 3. Pick timing from size and distance

Defaults for when the project has none:

| What moves | Enter | Leave |
|---|---|---|
| Press, hover, toggle | 80-150 ms | same |
| Menu, tooltip, popover | 150-220 ms | 100-150 ms |
| Dialog, drawer, large panel | 220-350 ms | 160-240 ms |
| Page or shared-element change | 280-450 ms | same |
| Character action | set by the physics, usually 700-1200 ms | |

- Arriving: decelerate. `cubic-bezier(0.22, 1, 0.36, 1)` is a strong ease-out; `cubic-bezier(0.33, 1, 0.68, 1)` is a gentle one.
- Closing in place: a short ease-out, so the click is answered at once. Save ease-in for things that leave the screen.
- Moving between two on-screen places: ease in and out, `cubic-bezier(0.65, 0, 0.35, 1)`.
- Fades and color can be linear. Movement usually should not be, apart from spinners, marquees, scroll-linked motion, and the sideways part of a jump.
- Anything a person can grab or interrupt: a spring, started from its current position and velocity.

More curves, and springs converted between libraries: `references/timing.md`.

## 4. Give it weight

- **Contact is the truth.** Feet, wheels, and bases stay planted until the push-off. Scale from the contact point, not the center.
- **Gravity never eases into the ground.** A falling thing is fastest at impact. If it slows down before it lands, it looks like it is on a string.
- **Squash and stretch keep volume.** In 2D, `scaleY = 1 / scaleX`. In 3D, `x = z = 1 / sqrt(y)`. Use it on bodies, not on buttons: it warps text.
- **Loose parts arrive late.** Ears, tails, scarves, and hair follow the body and settle after it. Each part gets its own spring, so they do not move in unison.
- **The face leads.** Eyes and expression change a few frames before the body does. This does more for charm than any amount of bounce.
- **Hold.** Stillness before and after is what makes an action read.

Building a character: read `references/characters.md`. It has a complete, tested jump with a rig.

## 5. Handle reduced motion as you build

Decide per element. A blanket `animation: none` hides information.

| Choice | Use for | With reduced motion on |
|---|---|---|
| **Keep** | Progress, loading, color and opacity changes | Unchanged, or calmer |
| **Swap** | Dialogs, drawers, tabs, toasts, character moments | A short fade; for a character, a change of pose or expression, feet on the ground |
| **Shrink** | Press and hover feedback | Color or a tiny change |
| **Remove** | Parallax, large zooms, spins, autoplay loops, confetti | Gone; show the finished state |

Code for each platform: `references/reduced-motion.md`.

## 6. Look at it

Code that reads well can move badly. For anything on the web, use the `motion-audit` skill to capture frames and measure the movement, then fix what you see. If you cannot run it, say the motion has not been checked.

Ask these about the frames:

1. Cover the caption. Is it obvious what happened?
2. Where is it fastest and slowest? Is that right for its weight?
3. Is anything floating, sliding, clipping, or stopping mid-move?
4. What happens if it is triggered twice quickly, or reversed halfway?
5. With reduced motion, does the same information come through?

Then cut one thing. There is nearly always an effect that is not helping.

## The twelve, as questions

Use these when something feels wrong and you cannot say why.

| Principle | Ask |
|---|---|
| Squash and stretch | Does it feel like it is made of something? |
| Anticipation | Is there a wind-up before a big move? (Skip it on controls: it reads as lag.) |
| Staging | Is there one clear place to look? |
| Straight ahead, pose to pose | Are the key poses good as stills? |
| Follow through, overlap | Do loose parts keep going when the body stops? |
| Slow in, slow out | Is the spacing uneven in the right places? |
| Arcs | Do natural movements curve? |
| Secondary action | Does the extra detail support the main one? |
| Timing | Does the speed match the weight and mood? |
| Exaggeration | Is the key pose pushed far enough to read at full speed? |
| Solid drawing | Do shape, light, and pivot stay consistent? |
| Appeal | Would you want to watch it again? |
