# User-Context Adaptation Matrix

Motion must adapt to **who is holding the device right now**—not just brand guidelines. A power user running keyboard shortcuts and a first-time user exploring a feature need completely different motion budgets.

| User Context | Core Motion Role | Duration Multiplier | Adjustments to Disney's 12 Principles |
|--------------|------------------|---------------------|---------------------------------------|
| **Power User (Repeat / Keyboard)** | *Invisible lubricant* | `0.5×–0.7×` (`80–150 ms`) | Skip anticipation wind-ups and decorative stagger; make every state interruptible; never block keyboard focus behind an exit timer. |
| **Stressed / Hurried User** | *Frictionless clarity* | `0.6×–0.8×` (`100–180 ms`) | Zero bounce, zero cute mascots during errors/checkout/recovery; use instant Staging to spotlight the exact next action. |
| **Distracted Mobile (Walking / Commuting)** | *Spatial anchor* | `1.0×` (`180–280 ms`) | Bold, glanceable focal cues; keep transitions resumable so looking away mid-move never leaves the user lost; pair confirmation with crisp haptics. |
| **High Cognitive Load (Dense Dashboards / Forms)** | *Quiet guide* | `0.8×` (`140–220 ms`) | Eliminate secondary/ambient motion completely; animate **only** the single updated region so motion signals meaningful change instead of noise. |
| **First-Time User / Onboarding** | *Spatial teacher* | `1.1×–1.25×` (`260–420 ms`) | Use Staging, clear spatial origins, and subtle Anticipation to teach where panels live and how gestures work—then speed up on subsequent visits. |
| **Returning User (Familiar Flow)** | *Recognizable rhythm* | `0.85×` (`160–240 ms`) | Keep spatial direction consistent (Solid Drawing) while trimming entrance flourishes. |
| **Task-Focused (Work / Creation)** | *Direct feedback* | `0.75×` (`100–200 ms`) | Crisp tactile acknowledgment (`<100 ms`), zero unsolicited animations outside the active tool/canvas. |
| **Casual / Exploratory / Entertainment** | *Invitation & appeal* | `1.0×–1.25×` (`220–450 ms`) | Full expressive range: arcs, playful springs, overlapping card choreography, mascot squash & stretch. |
| **Low-Bandwidth / Low-Power Device** | *Battery-safe essentials* | `0.8×` or static | Compositor-only `transform`/`opacity`; drop canvas/WebGL/video loops, particles, and continuous shimmers; respect `navigator.connection.saveData`. |
| **Reduced Motion / Vestibular Sensitivity** | *Harm-free state clarity* | `0–140 ms` opacity only | Follow the 4-strategy decision tree in `accessible-motion`: keep essential progress cues, substitute spatial travel with opacity crossfade, remove parallax/zoom/loops. |
