# Timing, Easing & Spring Calibration Tables

Concrete starting presets across CSS, Motion (`motion/react`), GSAP, SwiftUI, and Compose. Tune from these baselines instead of guessing arbitrary durations.

## 1. Time Scale Matrix (UI & Web)

| Band | Duration | Use For | Easing Default |
|------|----------|---------|----------------|
| **Instant / Micro** | `60–120 ms` | Button press (`:active`), hover lift, focus ring, icon tint | `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) |
| **Snappy Control** | `140–220 ms` | Toggles, checkboxes, tooltips, segmented pills, small exits | `ease-out` or tight spring (`bounce: 0.12`) |
| **Standard Component** | `220–320 ms` | Popovers, dropdowns, toasts, tabs, card expansions, accordions | `cubic-bezier(0.22, 1, 0.36, 1)` or spring (`bounce: 0.08`) |
| **Large Surface / Route** | `300–420 ms` | Modals, bottom sheets, drawers, View Transitions, shared elements | `cubic-bezier(0.32, 0.72, 0, 1)` (iOS-like sheet curve) |
| **Dramatic / Hero / Data** | `450–750 ms` | Hero mascot jump, chart reveal, onboarding celebration, video lockup | Spring (`bounce: 0.25–0.35`) or multi-beat keyframes |
| **Ambient / Loop** | `1400–4000 ms` | Skeleton shimmer, gentle breathing status dot, ambient float | `ease-in-out` (always pause under `prefers-reduced-motion`) |

> **Distance heuristic:** Add roughly `+40–60 ms` per doubling of travel distance, capped at `420 ms` for interactive UI so software never feels sluggish.

## 2. Easing Curve Library

| Name | CSS `cubic-bezier` | GSAP Equivalent | Best Use |
|------|--------------------|-----------------|----------|
| **Snappy Out (Default Enter)** | `cubic-bezier(0.22, 1, 0.36, 1)` | `power3.out` | Popovers, cards, reveals, micro-interactions |
| **Expo Out (Crisp Hero)** | `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` | Video lower thirds, dramatic kinetic type |
| **Sheet / Drawer Curve** | `cubic-bezier(0.32, 0.72, 0, 1)` | `CustomEase` | Bottom sheets, drawers, large route slides |
| **Quick Exit (Default Exit)** | `cubic-bezier(0.4, 0, 1, 1)` | `power2.in` | Dismissing modals, toasts, tooltips |
| **Smooth Morph** | `cubic-bezier(0.45, 0, 0.55, 1)` | `power2.inOut` | On-screen repositioning, shared-element morphs |
| **Subtle Overshoot** | `cubic-bezier(0.34, 1.4, 0.64, 1)` | `back.out(1.4)` | Toggles, badges, celebratory pop-ins |
| **CSS `linear()` Snappy Spring** | `linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1)` | `elastic.out(1, 0.5)` | Pure CSS playful spring (500–650 ms duration) |

## 3. Cross-Platform Spring Presets

| Feel | Motion (`motion/react`) | Physics (`stiffness / damping / mass`) | SwiftUI | Compose `SpringSpec` |
|------|-------------------------|----------------------------------------|---------|----------------------|
| **Crisp (No Bounce)** | `{ type: "spring", visualDuration: 0.22, bounce: 0 }` | `420 / 38 / 1` | `.snappy(duration: 0.22, extraBounce: 0)` | `stiffness: 600f, dampingRatio: 1.0f` |
| **Tactile UI (Default)** | `{ type: "spring", visualDuration: 0.24, bounce: 0.15 }` | `380 / 26 / 0.9` | `.spring(duration: 0.24, bounce: 0.15)` | `stiffness: 450f, dampingRatio: 0.78f` |
| **Weighted Sheet** | `{ type: "spring", visualDuration: 0.34, bounce: 0.06 }` | `280 / 30 / 1.0` | `.spring(duration: 0.34, bounce: 0.06)` | `stiffness: 320f, dampingRatio: 0.88f` |
| **Playful / Mascot** | `{ type: "spring", visualDuration: 0.45, bounce: 0.32 }` | `260 / 14 / 0.85` | `.bouncy(duration: 0.45, extraBounce: 0.2)` | `stiffness: 240f, dampingRatio: 0.55f` |
| **Heavy / Dramatic** | `{ type: "spring", visualDuration: 0.55, bounce: 0.12 }` | `180 / 22 / 1.6` | `.smooth(duration: 0.55, extraBounce: 0.1)` | `stiffness: 160f, dampingRatio: 0.75f` |

## 4. Stagger Caps (Overlapping Action Guardrail)

| Item Count | Per-Item Delay | Max Total Stagger Window | Rule |
|------------|----------------|--------------------------|------|
| 2–4 items | `40–55 ms` | `≤180 ms` | Distinct cascading read |
| 5–8 items | `25–35 ms` | `≤220 ms` | Tight wave; user shouldn't wait |
| 9+ items | Dynamic `200ms / count` (or stagger first 6 only) | `≤240 ms` | Never let row 20 arrive 1 second late |
