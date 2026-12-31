---
name: motion-react
description: Implement Disney's 12 principles in React and JS using Motion (motion/react, successor to Framer Motion & Motion One). Use when building React springs, layoutId shared elements, or AnimatePresence exits. Do NOT use for pure CSS (use web-motion-design) or GSAP (use gsap-greensock).
license: MIT
metadata:
  author: dylantarre
  version: "2.0.0"
---

# Motion (`motion/react` & Vanilla `motion`)

Implement Disney's 12 animation principles with **Motion** (`npm install motion`)—the unified successor to **Framer Motion**, **Motion One**, and **Popmotion**.

> **Package update:** Import React APIs from `"motion/react"` (not legacy `"framer-motion"`) and vanilla/WAAPI APIs from `"motion"`. Use `useAnimate` instead of deprecated `useAnimation`. See `references/migration-from-framer.md` when upgrading existing codebases.

## Spring Presets Mapped to Disney Principles

Prefer **physics springs** over fixed durations for interactive React UI—springs inherit velocity automatically when interrupted mid-flight.

| Intent | `transition` Config | Feel & Principle |
|--------|---------------------|------------------|
| Tactile UI control | `{ type: "spring", visualDuration: 0.2, bounce: 0.15 }` | Snappy response, crisp settle |
| Sheet / modal / popover | `{ type: "spring", visualDuration: 0.3, bounce: 0.05 }` | Weighted, confident, near-zero overshoot |
| Shared element (`layoutId`) | `{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }` | Smooth spatial continuity (Solid Drawing) |
| Playful badge / mascot | `{ type: "spring", stiffness: 300, damping: 14, mass: 0.8 }` | Expressive Follow Through & Exaggeration |
| Enterprise / calm | `{ type: "tween", duration: 0.2, ease: [0.22, 1, 0.36, 1] }` | Zero bounce, strict restraint |

## Global Accessibility Wrapper (Required)

Always wrap the application root in `<MotionConfig reducedMotion="user">` so transform/layout motion automatically yields to opacity fades when the OS requests reduced motion:

```tsx
import { MotionConfig } from "motion/react";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", visualDuration: 0.24, bounce: 0.12 }}
    >
      {children}
    </MotionConfig>
  );
}
```

## Production Patterns

### 1. Tactile Button with Volume-Preserving Squash & Secondary Icon
```tsx
import { motion } from "motion/react";

export function ActionButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scaleX: 1.03, scaleY: 0.95 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      className="inline-flex items-center gap-2 rounded-lg px-4 py-2"
    >
      <motion.span
        variants={{ hover: { rotate: -8 } }}
        aria-hidden="true"
      >
        ★
      </motion.span>
      <span>{label}</span>
    </motion.button>
  );
}
```

### 2. Shared-Element Staging (`layoutId` Tabs)
```tsx
import { motion } from "motion/react";

export function SegmentedTabs({ tabs, active, onSelect }: {
  tabs: string[];
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div role="tablist" className="relative inline-flex gap-1 rounded-full p-1">
      {tabs.map((tab) => (
        <button
          key={tab}
          role="tab"
          aria-selected={active === tab}
          onClick={() => onSelect(tab)}
          className="relative z-10 px-3 py-1.5 text-sm"
        >
          {active === tab && (
            <motion.span
              layoutId="active-tab-pill"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 -z-10 rounded-full bg-primary"
            />
          )}
          {tab}
        </button>
      ))}
    </div>
  );
}
```

### 3. Choreographed Exit & Overlapping List (`AnimatePresence`)
```tsx
import { AnimatePresence, motion } from "motion/react";

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.03 }, // Capped tight overlap
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", visualDuration: 0.24, bounce: 0.1 } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } },
};

export function NotificationStack({ items }: { items: { id: string; text: string }[] }) {
  return (
    <motion.ul variants={listVariants} initial="hidden" animate="visible">
      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <motion.li key={item.id} layout variants={itemVariants} exit="exit">
            {item.text}
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
```

### 4. Vanilla `motion` (Hardware-Accelerated WAAPI, Zero React)
```ts
import { animate, stagger } from "motion";

animate(
  ".card",
  { opacity: [0, 1], y: [14, 0] },
  { delay: stagger(0.045, { startDelay: 0.05 }), type: "spring", visualDuration: 0.28, bounce: 0.12 }
);
```

## Never Ship (Motion Anti-Patterns)

- **Never** import `"framer-motion"` in new projects—install `"motion"` and import from `"motion/react"`.
- **Never** animate `boxShadow`, `filter: "blur(...)"`, `width`, or `height` directly in `animate={{ ... }}`—use `layout` (FLIP transform projection) or opacity on a shadow pseudo-element.
- **Never** use deprecated `useAnimation()`—use `useAnimate()` for imperative sequences.
- **Never** set `staggerChildren > 0.06` on long lists (10+ rows stall the UI); cap total cascade at `≤250 ms`.
- **Never** forget `layout` on siblings inside `<AnimatePresence mode="popLayout">` or remaining rows will snap abruptly when one exits.

## Deep-Dive Reference

- **Upgrading from Framer Motion / Motion One / Popmotion + bundle slimming (`LazyMotion` / `m`):** Read `references/migration-from-framer.md`
