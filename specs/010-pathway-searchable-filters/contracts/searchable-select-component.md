# UI Component Contract: `SearchableSelect` Molecule & `PathwayListView` Filter Bar

**Feature**: `010-pathway-searchable-filters`
**Component Path**: `src/components/molecules/SearchableSelect.tsx`
**Consumer Path**: `src/modules/dashboard/experiments/PathwayListView.tsx`

## 1. Filtering Behavior Contract

- **Trigger**: Typing any character in the embedded dropdown `<input>` updates `searchQuery` synchronously.
- **Matching Rule**:
  ```ts
  const normalized = searchQuery.trim().toLowerCase();
  const filteredOptions = normalized
    ? options.filter((opt) => opt.label.toLowerCase().includes(normalized))
    : options;
  ```
- **Reset on Close**: Whenever the dropdown closes (via option select, `Escape`, or outside click), `searchQuery` resets to `""` and `highlightedIndex` resets to `-1`.
- **"All" Option Visibility**: Shown at the top of the list when `searchQuery.trim() === ""` (or always accessible via the clear `X` button on the trigger when active).

## 2. Keyboard & ARIA Contract

- **Trigger Button**:
  - `type="button"`
  - `aria-haspopup="listbox"`
  - `aria-expanded={isOpen}`
  - `aria-controls={listboxId}`
- **Dropdown List**:
  - `id={listboxId}`
  - `role="listbox"`
  - Each option item: `role="option"`, `aria-selected={isSelected}`
- **Key Bindings (while open)**:
  - `ArrowDown`: Move highlight to next visible item (wraps or clamps cleanly).
  - `ArrowUp`: Move highlight to previous visible item.
  - `Enter`: Select currently highlighted item (if none highlighted and exactly 1 filtered option exists, selects that option).
  - `Escape`: Close dropdown without changing `value` and return focus to trigger.

## 3. Two-Row Filter Panel Layout Contract (`PathwayListView.tsx`)

- **Row 1**:
  1. Search input (`Search by entity name (e.g. RELA, CHOLESTEROL)...`)
  2. `Start` `<SearchableSelect accent="primary" icon={CircleDot} prefixLabel="Start:" ... />`
  3. `End` `<SearchableSelect accent="emerald" icon={Target} prefixLabel="End:" ... />`
  4. `Favorites` toggle button (`Star` icon + `"Favorites"`)
- **Row 2**:
  1. `Length:` label with `SlidersHorizontal` icon
  2. `"All"` pill + all dynamically available step-count pills (`2 steps`, `3 steps`, ...)
