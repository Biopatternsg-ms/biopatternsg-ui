# Stepper (Molecule)

The **Stepper** component is a multi-stage sequential progress molecule guiding users through structured workflows (wizards) with interactive step navigation.

## Overview

- **Level:** Molecule
- **Source Code:** [`src/components/molecules/Stepper.tsx`](file:///home/yacson/Proyectos/biopatternsg-ms/services/biopatternsg-ui/src/components/molecules/Stepper.tsx)

## Dependencies

- `lucide-react`: `Check` icon for completed steps.
- `@/lib/utils`: `cn` utility.

## Component Properties (Props)

### `Step` Interface
| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `title` | `string` | Yes | Visible step title. |
| `description` | `string` | No | Secondary description shown below the title on `sm` and larger viewports. |

### `StepperProps` Interface
| Property | Type | Required | Default | Description |
| :--- | :--- | :---: | :---: | :--- |
| `steps` | `Step[]` | Yes | - | Ordered array of workflow steps. |
| `currentStep` | `number` | Yes | - | Active step index (0-based). |
| `onStepClick` | `(index: number) => void` | No | `undefined` | Step navigation callback. |
| `className` | `string` | No | `undefined` | Additional Tailwind CSS classes. |

## Styling & Design System Compliance

- **Design System Tokens**: Fully compliant with *The Clinical Lens* token system (`bg-primary`, `bg-surface-card`, `border-outline-variant`, `shadow-primary-glow`).
- **Defensive Responsive Scaling**: Each step column uses flexible shrinking (`flex-1 min-w-0 px-1`) with bounded, wrappable label containers (`w-full max-w-[8rem] break-words hidden sm:block`) so labels never overflow parent cards on tablet or narrower viewports while remaining hidden on mobile (`< 640px`).
- **Zero Static Inline Styles**: All layout, positions, borders, and colors are governed purely by Tailwind CSS utility classes. The `style` attribute is strictly delimited to runtime progress width calculation (`style={{ width: `${progressPercent}%` }}`).

```tsx
import { Stepper } from "@/components/molecules/Stepper";
import { useState } from "react";

const steps = [
  { title: "Data Ingestion", description: "Upload datasets" },
  { title: "Model Training & Inference", description: "Tune parameters" },
  { title: "Results Visualization", description: "Explore pathways" }
];

export function WizardFlow() {
  const [current, setCurrent] = useState(1);

  return (
    <Stepper
      steps={steps}
      currentStep={current}
      onStepClick={(i) => setCurrent(i)}
    />
  );
}
```
