# Tailwind, Radix, and shadcn

## Replace the defaults that make everything look the same

| Instead of | Use |
|---|---|
| `transition-all duration-300 ease-in-out` | `transition-[transform,opacity] duration-200 ease-(--ease-out)` |
| `hover:scale-105` on cards | A border, background, or shadow change; if it must move, `hover:-translate-y-0.5` |
| `animate-bounce`, `animate-pulse` for attention | A single change when something actually happens |
| `active:scale-95` | `active:scale-[0.97]` |

## Theme tokens (Tailwind 4)

```css
@import "tailwindcss";
@theme {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --animate-menu-in: menu-in 180ms var(--ease-out);
  --animate-menu-out: menu-out 120ms ease-out;
  @keyframes menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.97); } }
  @keyframes menu-out { to { opacity: 0; transform: translateY(-4px) scale(0.97); } }
}
```

Tailwind 4 also has `starting:` for `@starting-style`: `opacity-100 starting:opacity-0 transition-opacity`.

## Radix and shadcn

Radix waits for a **CSS animation** to finish before it unmounts, so exits use `animate-*`, not `transition-*`. It also tells you where the trigger is.

```tsx
import * as Menu from "@radix-ui/react-dropdown-menu";

export function MenuContent(props: Menu.DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Content
        {...props}
        className="origin-(--radix-dropdown-menu-content-transform-origin) motion-safe:data-[state=open]:animate-menu-in motion-safe:data-[state=closed]:animate-menu-out"
      />
    </Menu.Portal>
  );
}
```

- Every positioned Radix part has its own origin variable: `--radix-popover-content-transform-origin`, `--radix-tooltip-content-transform-origin`, `--radix-select-content-transform-origin`.
- Accordion and Collapsible give you the measured height: animate `height` from `0` to `var(--radix-accordion-content-height)`, with `overflow-hidden`.
- Base UI uses `data-starting-style` and `data-ending-style` attributes, which work with plain transitions.
- shadcn components already ship `animate-in` and `fade-in-0` classes from an animation plugin. Adjust those; do not add a second animation on top.
- Do not wrap Radix content in `AnimatePresence` as well, unless you also use `forceMount`. Two systems fighting over unmounting is the usual cause of exits that do not play.

## Reduced motion

Prefix movement with `motion-safe:` and leave color and opacity unprefixed. If the exit is `motion-safe:`, Radix simply unmounts at once for everyone else, which is fine.
