# Disney's 12 Principles: Physics & Math Deep Dive

Reference guide for applying Ollie Johnston & Frank Thomas's 12 principles with concrete physical formulas and engineering constraints.

## 1. Squash & Stretch (Volume Preservation)
- **2D area conservation:** $s_x \cdot s_y = 1 \Rightarrow s_x = \frac{1}{s_y}$.
  - Example: `scaleY: 0.80` on impact requires `scaleX: 1.25` (not `1.20`, though `1.20` is acceptable at small UI scales).
- **3D volume conservation:** $s_x \cdot s_y \cdot s_z = 1 \Rightarrow s_x = s_z = \frac{1}{\sqrt{s_y}}$.
- **Contact anchoring:** Always place `transform-origin` / pivot at the contact edge (`50% 100%` for floor landing, `0% 50%` for left-wall bounce). Center-anchored squash detaches the body from the impact plane.
- **Material stiffness scale:**
  - Soft rubber / mascot / jelly: `±20–35%` deformation
  - Consumer UI button / badge: `±4–8%` deformation
  - Hard-surface metal / glass / fintech card: `0%` geometry squash — simulate impact via shadow compression, micro-recoil (`1–2 px`), or sound/haptic tick.

## 2. Anticipation
- **Purpose:** Telegraphs direction, energy, and intent so the eye tracks the primary move instead of losing the object between frames.
- **Proportion:** Reverse move = `12–20%` of total duration, `8–15%` of total travel distance.
- **When to omit:** Repeated micro-interactions triggered >10×/minute (typing, tabbing, checkbox toggles, player jump input in action games). Anticipation there reads as input latency.

## 3. Staging
- **One idea per beat:** If two elements animate at once, one must be visually subordinate (`opacity`, smaller displacement, or `+50–90 ms` delayed).
- **Silhouette test:** Squint or view the element in solid monochrome. Does the pose/layout communicate the state immediately without reading micro-copy?
- **Origin continuity:** Popovers, dropdowns, and dialogs must emerge from their trigger edge (`transform-origin` toward trigger) rather than materializing from viewport center.

## 4. Straight Ahead Action vs. Pose to Pose
- **Pose to Pose:** Define key extremes (`initial`, `anticipation`, `apex`, `contact`, `settle`) and interpolate between them. Best for choreographed reveals, timeline video, and deterministic UI states.
- **Straight Ahead:** Step forward dynamically each frame via spring equations, velocity integration, or procedural noise. Best for interruptible gestures, ragdolls, cloth/hair follow-through, particles, and fluid effects.
- **Hybrid rule (most production software):** Author the primary container Pose-to-Pose; drive interruptible transitions and trailing appendages Straight Ahead with springs.

## 5. Follow Through & Overlapping Action
- **Follow Through:** Loose parts (ears, hair, cape, badge, subtitle, progress label) keep moving briefly after the main mass stops, then settle back.
- **Overlapping Action ("Breaking Joints"):** Elements do not start or finish on identical frames.
  - Tight UI hierarchy: container `+0 ms`, heading `+35 ms`, body `+65 ms`, CTA `+95 ms`.
  - List stagger rule: `delay = min(index * 35ms, 240ms)` — always cap total stagger duration so item #20 does not wait 700 ms to appear.

## 6. Slow In & Slow Out
- **Physical cause:** Real mass requires force to accelerate and friction/braking to stop. Instant velocity jumps (`linear`) signal dead machinery or bugs.
- **Asymmetry rule:**
  - **Entrances:** Fast start, long deceleration (`ease-out`, e.g. `cubic-bezier(0.22, 1, 0.36, 1)`) — feels immediately responsive.
  - **Exits:** Gentle start, fast acceleration off-screen (`ease-in`, e.g. `cubic-bezier(0.4, 0, 1, 1)`) — leaves quickly without lingering.
  - **On-screen repositioning:** Smooth both ends (`ease-in-out`, e.g. `cubic-bezier(0.45, 0, 0.55, 1)`) or physics spring.

## 7. Arc
- **Why:** Hinged anatomy and gravity produce curves, never straight diagonals.
- **Ballistic physics rule:** Real jumps and throws combine **constant (`linear`) horizontal X velocity** with **parabolic gravity Y** (`y = v0*t - 0.5*g*t^2`, decelerating up to apex and accelerating down).
- **UI glide trick:** For non-gravity UI transitions (cards, badges flying to cart), pair `offset-path: path("M ... Q ...")` or GSAP `MotionPathPlugin` with `ease-out`, or combine contrasting X/Y curves.

## 8. Secondary Action
- **Rule:** Supports and enriches the primary action; must **never** pull focus away from it.
- **Examples:** Ground shadow shrinking and fading at jump apex; subtle icon tilt (`-6°`) inside a hovered CTA; haptic tap synced to snap detent; dust particles on game landing; subtle row highlight when a sibling item is deleted.

## 9. Timing
- **Timing = perceived weight + distance.**
  - Distance scaling: small moves (`<80 px`) take `120–180 ms`; medium moves (`80–300 px`) take `200–300 ms`; full-viewport shifts take `300–420 ms`.
  - Exit discount: Exits should run `20–30%` faster than matching entrances (users are already mentally finished with the departing element).
  - Video frame spacing: 24 fps creates cinematic cadence (pair with 180° motion blur); 60–120 fps demands cleaner sub-pixel interpolation and zero layout jank.

## 10. Exaggeration
- **Calibration:** Reality looks stiff on screen. Push extremes slightly past physical realism so the eye registers the intent at 1× speed.
  - Subtle UI: `1.04–1.08` overshoot, `±6 px` error shake.
  - Playful / mascot / video: `1.15–1.30` squash/stretch, `12–18%` pop-in overshoot, 2–5 frame hit-stop.
- **Boundary:** Never exaggerate so much that copy becomes unreadable or brand trust erodes.

## 11. Solid Drawing
- **Digital translation:** Consistent spatial model, z-layering, lighting direction, aspect ratios, and `transform-origin`.
- **Mental model check:** If Step 2 slides in from the right, pressing Back **must** reverse it to the right. If a modal opens upward from a bottom sheet, dismissing it **must** return downward. Never teleport or flip axes arbitrarily.

## 12. Appeal
- **Not "cuteness"—magnetic clarity.** Clean proportions, confident rhythm, intentional contrast between snappy action and quiet holds, zero jitter, and respectful reduced-motion parity.
