# Migrating from Framer Motion, Motion One & Popmotion to `motion`

All three libraries consolidated under the **`motion`** package (`motion.dev`).

## Package & Import Mapping

| Legacy Package | 2026–2027 Package & Import |
|----------------|----------------------------|
| `import { motion, AnimatePresence } from "framer-motion"` | `import { motion, AnimatePresence } from "motion/react"` |
| `import { animate, scroll, stagger } from "motion"` *(Motion One v10)* | `import { animate, scroll, stagger } from "motion"` *(v12+ unified engine)* |
| `import { animate } from "popmotion"` | `import { animate } from "motion"` (uses native WAAPI + spring solver) |

## Key API Upgrades

1. **Replace deprecated `useAnimation()` with `useAnimate()`:**
   ```tsx
   import { useAnimate } from "motion/react";

   export function ShakeCard() {
     const [scope, animate] = useAnimate();
     async function onError() {
       await animate(scope.current, { x: [0, -7, 6, -3, 0] }, { duration: 0.28 });
     }
     return <div ref={scope}>...</div>;
   }
   ```
2. **Use `visualDuration` + `bounce` for intuitive springs:** Instead of guessing raw `stiffness`/`damping`, specify `{ type: "spring", visualDuration: 0.25, bounce: 0.15 }`.
3. **Shrink React bundle size with `LazyMotion` + `m`:**
   ```tsx
   import { LazyMotion, domAnimation } from "motion/react";
   import * as m from "motion/react-m";

   export function App() {
     return (
       <LazyMotion features={domAnimation} strict>
         <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
       </LazyMotion>
     );
   }
   ```
4. **Always enable `<MotionConfig reducedMotion="user">`** at the root so transform/layout motion respects OS accessibility preferences globally.
