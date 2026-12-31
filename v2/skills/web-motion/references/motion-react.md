# Motion for React

`npm install motion`, then import from `motion/react`. `framer-motion` is the same library under its old name: keep it if the project uses it. Checked against Motion 15.

## Once, near the root

```tsx
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export const Providers = ({ children }: { children: ReactNode }) => (
  <MotionConfig reducedMotion="user" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}>
    {children}
  </MotionConfig>
);
```

With `reducedMotion="user"`, transforms and layout animation switch off and opacity stays. So give anything that slides a fade too.

## Tabs with a marker that travels

```tsx
import { motion } from "motion/react";
import { useId } from "react";

export function Tabs({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  const id = useId(); // two tab bars on one page must not share a marker
  return (
    <div role="tablist">
      {items.map((item) => (
        <button key={item} role="tab" aria-selected={item === value} onClick={() => onChange(item)} style={{ position: "relative" }}>
          {item === value && (
            <motion.span layoutId={id} className="marker" style={{ position: "absolute", inset: 0, borderRadius: 8 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0.15 }} />
          )}
          <span style={{ position: "relative" }}>{item}</span>
        </button>
      ))}
    </div>
  );
}
```

## A list that closes the gap

```tsx
import { AnimatePresence, motion } from "motion/react";

export function Notes({ notes, onRemove }: { notes: { id: string; text: string }[]; onRemove: (id: string) => void }) {
  return (
    <ul style={{ position: "relative" }}>
      <AnimatePresence initial={false} mode="popLayout">
        {notes.map((n) => (
          <motion.li
            key={n.id}
            layout="position"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
          >
            {n.text} <button onClick={() => onRemove(n.id)}>Remove</button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
```

- `popLayout` takes the leaving item out of the layout so the rest can move at once. The parent must not be `position: static`.
- With `popLayout`, a custom child component must forward its `ref`.
- `initial={false}` stops everything animating on first load.

## Parent and child together

A child follows its parent only when both use **named** states. An object in `whileHover` does not reach the children.

```tsx
import { motion } from "motion/react";

export const NextButton = () => (
  <motion.button whileHover="hover" whileTap={{ scale: 0.97 }}>
    Next <motion.span aria-hidden style={{ display: "inline-block" }} variants={{ hover: { x: 3 } }}>→</motion.span>
  </motion.button>
);
```

## Stagger, with a limit

```tsx
import { motion, stagger, type Variants } from "motion/react";

const list: Variants = { show: { transition: { delayChildren: stagger(0.03) } } };
const row: Variants = { hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export function Results({ rows }: { rows: string[] }) {
  return (
    <motion.ul variants={list} initial="hide" animate="show">
      {rows.map((r, i) => (i < 6 ? <motion.li key={r} variants={row}>{r}</motion.li> : <li key={r}>{r}</li>))}
    </motion.ul>
  );
}
```

`staggerChildren` still works but is deprecated in favor of `delayChildren: stagger()`.

## Drag to dismiss

Decide with position **and** speed, so a quick flick counts.

```tsx
import { animate, motion, useMotionValue, useTransform } from "motion/react";

export function Sheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const y = useMotionValue(0);
  const dim = useTransform(y, [0, 400], [0.5, 0]);
  return (
    <>
      <motion.div style={{ opacity: dim, position: "fixed", inset: 0, background: "#000" }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 1 }}
        style={{ y, position: "fixed", insetInline: 0, bottom: 0, touchAction: "none" }}
        onDragEnd={(_, { offset, velocity }) => {
          if (offset.y + velocity.y * 0.2 > 160) {
            animate(y, window.innerHeight, { type: "spring", visualDuration: 0.25, bounce: 0, velocity: velocity.y }).then(onClose);
          }
        }}
      >
        {children}
      </motion.div>
    </>
  );
}
```

## Layout animation without distortion

- `layout` animates by scaling, so text stretches on the way. Put `layout="position"` on the text itself.
- Set `borderRadius` and `boxShadow` through `style`, and Motion corrects them while it scales.
- `layoutId` on both the small and large version makes a shared element. Wrap repeated groups in `<LayoutGroup id>`.
- Inside a scrolling container, add `layoutScroll` to it.

## Performance

Motion hands `transform`, `opacity`, `clipPath` and `filter` to the browser. The shorthands `x`, `y`, and `scale` run in JavaScript, which is usually fine. If the page is busy while it moves, write `transform: "translateY(0px)"` instead. For a smaller bundle, `LazyMotion` with `m` components.
