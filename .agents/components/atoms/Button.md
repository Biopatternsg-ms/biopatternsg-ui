# Button (Atom)

The **Button** component is the core interactive polymorphic atom of *The Clinical Lens* design system. It supports semantic visual variants, multiple size scales, and Radix `Slot` composition via `asChild`.

## Overview

- **Level:** Atom
- **Source Code:** [`src/components/atoms/Button.tsx`](file:///home/yacson/Proyectos/biopatternsg-ms/services/biopatternsg-ui/src/components/atoms/Button.tsx)
- **Accessibility:** Accessible keyboard focus rings (`focus-visible:ring-2`), native `disabled` propagation, and WCAG AA+ contrast across all clinical surface variants.

## Dependencies

- `@radix-ui/react-slot`: Polymorphic rendering via `asChild`.
- `class-variance-authority`: Modular variant definitions with `cva`.
- `@/lib/utils`: `cn` class utility.

## Component Properties (Props)

Extends `React.ButtonHTMLAttributes<HTMLButtonElement>` and `VariantProps<typeof buttonVariants>`.

| Property | Type | Required | Default | Description |
| :--- | :--- | :---: | :---: | :--- |
| `variant` | `"primary" \| "ghost" \| "surface" \| "outline" \| "outlineGlass" \| "link" \| "destructive" \| "icon" \| "iconDestructive"` | No | `"primary"` | Visual hierarchy and semantic styling. |
| `size` | `"sm" \| "md" \| "lg" \| "xl" \| "icon"` | No | `"md"` | Button dimensions and padding scale. |
| `asChild` | `boolean` | No | `false` | Renders the direct child element (e.g., `<Link>`) via Radix `Slot` instead of `<button>`. |
| `className` | `string` | No | `undefined` | Additional Tailwind CSS classes merged safely with `cn()`. |
| `children` | `React.ReactNode` | No | `undefined` | Button inner content (text and/or icons). |

## Available Variants

- `primary`: Primary CTA with `pulse-gradient`, white text, and `hover:shadow-primary-glow`.
- `ghost`: Borderless secondary action (`text-on-surface hover:bg-surface-container-low`).
- `surface`: Medium-emphasis surface button (`bg-surface-container-high text-on-surface`).
- `outline`: High-contrast clinical outline button for light surfaces (`bg-surface-card border border-primary/30 text-primary hover:bg-primary/10 hover:border-primary`).
- `outlineGlass`: Translucent white-bordered glass button strictly for dark or gradient backgrounds (`bg-primary-container/20 backdrop-blur-md border border-white/20 text-white hover:bg-white/10`).
- `link`: Inline navigation link styling (`text-primary hover:underline`).
- `destructive`: Destructive action (`bg-error text-on-error`).
- `icon`: Square icon-only button (`text-outline hover:text-primary`).
- `iconDestructive`: Destructive square icon-only button (`text-outline hover:text-error`).

## Usage Example

```tsx
import { Button } from "@/components/atoms/Button";
import { Play, Download } from "lucide-react";

export function ActionToolbar() {
  return (
    <div className="flex gap-3">
      <Button variant="primary">
        <Play className="w-4 h-4" />
        Run Pipeline
      </Button>

      <Button variant="outline">
        <Download className="w-4 h-4" />
        Download CSV template
      </Button>

      <Button variant="ghost">
        Previous
      </Button>
    </div>
  );
}
```
