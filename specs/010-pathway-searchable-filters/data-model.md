# Phase 1 Data Model: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Feature**: `010-pathway-searchable-filters`
**Date**: 2026-12-31

## UI Component Data Structures (`src/components/molecules/SearchableSelect.tsx`)

### 1. `SearchableSelectOption`
Generic option descriptor for any searchable dropdown:

| Field | Type | Required | Constraints |
| :--- | :--- | :---: | :--- |
| `value` | `string` | Yes | Unique option value identifier |
| `label` | `string` | Yes | Human-readable display label matched during search |

### 2. `SearchableSelectAccent`
Semantic accent theme for active selection state (mapped strictly to Tailwind CSS classes):

- `"primary"` (default) — Used for `Start` entity filter (`bg-primary/10 border-primary/40 text-primary`)
- `"emerald"` — Used for `End` entity filter (`bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400`)

### 3. `SearchableSelectProps`
| Prop | Type | Required | Default | Description |
| :--- | :--- | :---: | :---: | :--- |
| `options` | `SearchableSelectOption[]` | Yes | — | Full list of selectable options |
| `value` | `string` | Yes | — | Currently selected option value (or `allValue`) |
| `onChange` | `(value: string) => void` | Yes | — | Callback fired on selection or clear |
| `allValue` | `string` | No | `"ALL"` | Sentinel value representing unfiltered/all state |
| `allLabel` | `string` | No | `"All"` | Display label for the reset/all option (e.g., `"All (370)"`) |
| `prefixLabel` | `string` | No | `undefined` | Short prefix shown before selected value (e.g., `"Start:"`, `"End:"`) |
| `icon` | `LucideIcon` | No | `undefined` | Optional leading icon inside the trigger |
| `searchPlaceholder` | `string` | No | `"Search..."` | Placeholder for the embedded dropdown search input |
| `emptyMessage` | `string` | No | `"No matching options"` | Message displayed when typed query yields 0 matches |
| `title` | `string` | No | `undefined` | Accessible tooltip/title attribute for the trigger |
| `clearTitle` | `string` | No | `"Clear filter"` | Tooltip/aria-label for the trigger clear (`X`) button |
| `accent` | `SearchableSelectAccent` | No | `"primary"` | Semantic active color variant (`"primary" \| "emerald"`) |
| `className` | `string` | No | `undefined` | Optional outer container Tailwind classes |

## Existing Module State Preserved (`PathwayListView.tsx`)

- `searchTerm: string` — Main free-text entity search input (Row 1)
- `startObjectFilter: string` — Active `Start` entity value or `"ALL"` (Row 1)
- `endObjectFilter: string` — Active `End` entity value or `"ALL"` (Row 1)
- `onlyFavorites: boolean` — Favorites filter toggle (Row 1)
- `lengthFilter: number | "ALL"` — Active step count filter pill (Row 2)
- `availableStartObjects: string[]` → Mapped via `useMemo` to `SearchableSelectOption[]`
- `availableEndObjects: string[]` → Mapped via `useMemo` to `SearchableSelectOption[]`
