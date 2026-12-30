# Motion Skill Evaluation Rubric

Score baseline outputs (no skill loaded) vs. v2 skill outputs on each prompt in [prompts.json](./prompts.json) across **Claude**, **Codex**, **DeepSeek**, and **Antigravity**.

## 5-Axis Scoring (0–2 per axis, max 10 per case)

| Axis | 0 (Fail) | 1 (Partial) | 2 (Pass / Craft) |
|------|----------|-------------|------------------|
| **1. Physical Craft (Disney 12)** | Flat linear move, equal frame spacing, no anticipation/follow-through, volume broken | Basic ease-out, generic timing, weak staging | Unequal frame spacing, volume preserved (`sx * sy ≈ 1`), anchored `transform-origin`, overlapping secondary detail |
| **2. Perf & Modern API Hygiene** | Uses `transition: all`, animates `height`/`top`/`box-shadow`/`blur()`, or deprecated `framer-motion` / `UIView.animate` / `motion-path` | Modern API but minor perf leak or missing cleanup | Compositor-only (`transform`/`opacity`/`clip-path`), modern 2026–2027 API (`motion/react`, SwiftUI, `@starting-style`, `view()`, `useGSAP`), zero leaks |
| **3. Context Restraint** | Bouncy cartoon squash in fintech, or >500ms sluggish button hover | Reasonable durations but mismatched tone | Exact restraint for industry/user context (crisp zero-bounce in finance; lively bounce in mascot/celebration) |
| **4. Accessibility Parity** | Ignores `prefers-reduced-motion` or breaks UI state visibility when reduced | Generic `animation: none` blanket reset | Applies the 4-strategy model (Keep / Substitute opacity / Dampen / Remove) with live preference support |
| **5. Automated & Visual Verification** | Self-certified from code only; fails `audit-motion.mjs` | Passes static lint only | Passes `audit-motion.mjs` with 0 errors AND visually verified via `capture-frames.mjs` filmstrip (normal + reduced motion) |

## Running the Automated Repo & Tooling Validation

```bash
node evals/validate.mjs
```
