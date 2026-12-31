# Brand Emotion & Industry Restraint Matrix

Calibrate **timing, bounce, squash/stretch, and exaggeration** to match the product domain and emotional target before authoring keyframes.

## 1. Industry Calibration

| Industry / Domain | Duration Band | Overshoot / Bounce | Squash & Stretch | Primary Principle Focus | Avoid |
|-------------------|---------------|--------------------|------------------|-------------------------|-------|
| **Fintech / Banking / Crypto** | `140–240 ms` | None (`bounce: 0`) | None (use crisp opacity + 2–4 px settle) | **Solid Drawing, Staging, Timing** (clarity builds trust) | Bouncy balances, confetti on transfers, rubbery buttons |
| **Healthcare / Clinical / Legal** | `150–260 ms` | None | None | **Staging, Accessible Motion** (zero ambiguity) | Exaggeration, rapid flashes, distracting secondary loops |
| **Enterprise B2B / Developer Tools** | `100–200 ms` | None–minimal (`≤0.05`) | Subtle `:active` press (`0.98`) | **Timing, Interruptibility** (speed = respect) | Multi-beat entrance delays blocking keyboard workflows |
| **Consumer SaaS / Productivity** | `160–280 ms` | Subtle (`0.08–0.15`) | Tactile controls (`±4%`), empty-state mascots | **Follow Through, Staging, Micro-interactions** | Slow page fades, blocking onboarding modals |
| **E-Commerce / Retail** | `180–320 ms` | Light (`0.1–0.18`) on add-to-cart | Arc fly-to-cart, badge pop (`1.15`) | **Arc, Secondary Action, Anticipation** | Sluggish product gallery transitions, scroll hijacking |
| **Editorial / Luxury / Fashion** | `280–480 ms` | None (silky expo-out curves) | None | **Slow In/Out, Staging, Rhythm** (generous holds) | Snappy cartoon springs, jittery micro-bounces |
| **Education / Fitness / Duolingo-style** | `220–420 ms` | Medium (`0.2–0.3`) on streaks/milestones | Mascot squash/stretch (`±20%`) | **Appeal, Exaggeration, Secondary Action** | Celebrating trivial clicks; keep core tasks fast |
| **Games / Entertainment / Social** | `120–500 ms` (60 fps) | High (`0.25–0.4`) on rewards | Full volume-preserving (`±25–35%`) | **Anticipation, Hit-Stop, Arc, Exaggeration** | Input delay on player actions; unskippable loops |

## 2. Emotional Outcome Mapping

| Target Emotion | Timing | Easing / Spring | Trajectory & Motion Character |
|----------------|--------|-----------------|-------------------------------|
| **Trust & Reliability** | `180–260 ms` | `cubic-bezier(0.22, 1, 0.36, 1)` (zero overshoot) | Predictable axes, crisp settles, solid spatial permanence |
| **Professionalism & Precision** | `120–200 ms` | Critically damped spring (`bounce: 0`) | Fast deceleration, tight stagger (`25 ms`), zero idle drift |
| **Elegance & Luxury** | `320–500 ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Unhurried glides, masked text reveals, calm opacity crossfades |
| **Calm & Comfort** | `300–450 ms` | Soft `ease-in-out` | Gentle fade/float, no sharp snaps, minimal displacement (`≤12 px`) |
| **Friendliness & Warmth** | `200–300 ms` | Warm spring (`bounce: 0.14–0.2`) | Soft arcs, subtle follow-through on icons and avatars |
| **Joy & Delight** | `260–420 ms` | Bouncy spring (`bounce: 0.28–0.35`) | Volume-preserving pop, staggered celebratory particles, paired audio/haptic |
| **Urgency & Alert** | `100–180 ms` | Sharp snap / decaying shake (`260 ms`) | High-contrast staging, crisp attention pulse (never >3 flashes/sec) |
| **Power & Confidence** | `240–360 ms` | Heavy mass spring (`mass: 1.5, bounce: 0.08`) | Weighty deceleration, strong scale/contrast staging, decisive holds |
