# Directing AI Video Models with Disney's 12 Principles

Modern generative video models (**Veo**, **Sora**, **Kling**, **Seedance**, **Runway**) default to floaty, uniform-velocity motion ("AI drift") unless you explicitly direct **timing beats, physical weight, anticipation, and camera staging**.

## Translating Disney Principles into Shot Prompts

| Principle | Weak Prompt (Produces AI Drift) | Directed Prompt (Produces Physical Craft) |
|-----------|---------------------------------|-------------------------------------------|
| **Anticipation** | *"A mascot jumps onto a box."* | *"The mascot crouches deeply for half a beat, weight compressed over its heels, eyes locked upward, before springing cleanly onto the wooden crate."* |
| **Squash & Stretch** | *"A bouncy ball hits the table."* | *"On table impact, the rubber ball visibly compresses flat against the surface for a split second before rebounding tall and elastic."* |
| **Staging** | *"Busy shot of a futuristic workshop with glowing screens."* | *"Locked medium shot with shallow depth of field; dark muted workbench keeps focus solely on the bright brass dial turning in the foreground."* |
| **Follow Through & Overlap** | *"A runner stops abruptly."* | *"The runner plants both heels and skids to a halt; her jacket hem, ponytail, and backpack strap swing forward past her shoulders before settling."* |
| **Slow In / Slow Out** | *"Camera moves from left to right across the product."* | *"Smooth handheld dolly glides slowly off a still opening hold, accelerates cleanly across the product silhouette, and eases gently to a rock-steady final frame."* |
| **Timing & Holds** | *"Fast energetic montage of coffee pouring."* | *"0–1.5s: quiet still cup. 1.5–3s: brisk pour with rising crema swirl. 3–5s: calm hero hold with faint rising steam."* |
| **Secondary Action** | *"A heavy door slams shut."* | *"As the iron door slams shut, dust motes jump off the doorframe and the hanging overhead bulb swings gently in response."* |
| **Solid Drawing** | *"Character walks around the room."* | *"Consistent character proportions, fixed left-side window key light, grounded foot contact with crisp floor shadows throughout."* |

## Beat-Sheet Prompt Template (4–8 Second Shot)

Structure video prompts into **3 explicit timing beats** plus camera and lighting locks:

```text
[STYLE & LENS]: 35mm film look, crisp rim light from upper left, muted warm studio backdrop, locked focus on subject.
[BEAT 1 — ANTICIPATION / HOLD (0–1.2s)]: Subject holds still to establish silhouette, then winds up slightly in the opposite direction.
[BEAT 2 — PRIMARY ACTION (1.2–3.0s)]: Decisive movement along a curved arc with visible weight, acceleration, and clear contact/impact.
[BEAT 3 — FOLLOW-THROUGH & SETTLE (3.0–5.0s)]: Loose details (cloth, hair, dust, light reflection) lag and settle into a calm, readable final hold.
[CAMERA]: Single purposeful move (or locked tripod) — no unmotivated orbiting or constant zoom drift.
```

## Anti-Slop Rules for Generative Video
- **One primary action per 5-second clip:** Packing three scene changes into one generation causes morphing artifacts and loses staging.
- **Explicitly describe contact & gravity:** Specify feet planting, shadow darkening on contact, and dust/ripples—models rarely invent grounded contact physics unprompted.
- **Ask for quiet holds:** Opening and ending with a `0.5–1.0 s` still/micro-motion hold makes cuts edit cleanly in post.
- **Ban vague adjectives:** Replace *"cinematic, epic, dynamic, smooth"* with concrete verbs (*"crouches, plants, skids, swings, eases to a stop"*).
