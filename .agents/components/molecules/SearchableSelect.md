# SearchableSelect (Molecule)

The **SearchableSelect** component is a reusable, accessible dropdown selector molecule with an embedded auto-focused search input that filters options character-by-character in real time.

## Overview

- **Level:** Molecule
- **Source Code:** [`src/components/molecules/SearchableSelect.tsx`](file:///home/yacson/Proyectos/biopatternsg-ms/services/biopatternsg-ui/src/components/molecules/SearchableSelect.tsx)
- **Design System:** Styled with *The Clinical Lens* Tailwind CSS semantic tokens (zero inline styles) and supports semantic active accents (`primary`, `emerald`).

## Dependencies

- `lucide-react`: `Search`, `ChevronDown`, `Check`, `X`, and `LucideIcon`.
- `@/lib/utils`: `cn` class utility.

## Component Properties (Props)

### `SearchableSelectOption` Interface
| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `value` | `string` | Yes | Unique option value identifier. |
| `label` | `string` | Yes | Human-readable display label matched during search. |

### `SearchableSelectProps` Interface
| Property | Type | Required | Default | Description |
| :--- | :--- | :---: | :---: | :--- |
| `options` | `SearchableSelectOption[]` | Yes | — | Full list of selectable options. |
| `value` | `string` | Yes | — | Currently selected option value (or `allValue`). |
| `onChange` | `(value: string) => void` | Yes | — | Callback fired when an option is selected or cleared. |
| `allValue` | `string` | No | `"ALL"` | Sentinel value representing the unfiltered state. |
| `allLabel` | `string` | No | `"All"` | Display label for the unfiltered option (e.g., `"All (370)"`). |
| `prefixLabel` | `string` | No | `undefined` | Prefix displayed before the selected value (e.g., `"Start:"`, `"End:"`). |
| `icon` | `LucideIcon` | No | `undefined` | Optional leading icon inside the trigger pill. |
| `searchPlaceholder` | `string` | No | `"Search..."` | Placeholder for the embedded dropdown search input. |
| `emptyMessage` | `string` | No | `"No matching options"` | Empty-state message when no options match the query. |
| `title` | `string` | No | `undefined` | Tooltip/title attribute for the trigger. |
| `clearTitle` | `string` | No | `"Clear filter"` | Accessible label/title for the quick clear (`X`) button. |
| `accent` | `"primary" \| "emerald"` | No | `"primary"` | Semantic color accent applied when a specific option is selected. |
| `className` | `string` | No | `undefined` | Additional Tailwind CSS classes for the outer wrapper. |

## Keyboard & Accessibility Behavior

- **Auto-focus**: Opening the dropdown focuses the embedded search input immediately.
- **Real-Time Filtering**: Filters options on every keystroke using trimmed, case-insensitive substring matching and shows a match counter or empty state.
- **Keyboard Navigation**: Supports `ArrowDown`, `ArrowUp`, `Enter` (select highlighted item or sole match), and `Escape` (dismiss without changing selection).
- **Dismissal & Cleanup**: Closes automatically on outside `mousedown` or option selection, resetting the typed query.
- **ARIA**: Exposes `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `role="listbox"`, `role="option"`, and `aria-selected`.

## Usage Example

```tsx
import { SearchableSelect } from "@/components/molecules/SearchableSelect";
import { CircleDot } from "lucide-react";

export function StartEntityFilter({ options, value, onChange }) {
  return (
    <SearchableSelect
      icon={CircleDot}
      prefixLabel="Start:"
      options={options}
      value={value}
      onChange={onChange}
      allLabel={`All (${options.length})`}
      searchPlaceholder="Filter start entity..."
      accent="primary"
    />
  );
}
```
