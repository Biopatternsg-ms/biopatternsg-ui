# Phase 0 Research: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Feature**: `010-pathway-searchable-filters`
**Date**: 2026-12-31

## Research Findings & Decisions

### 1. New Reusable Molecule (`SearchableSelect.tsx`) vs. Modifying `Select.tsx` Atom or `NodeSearchSelect.tsx`
- **Decision**: Create a new generic molecule `src/components/molecules/SearchableSelect.tsx`.
- **Rationale**:
  - `src/components/atoms/Select.tsx` is a lightweight wrapper around native `<select>` used in `FormField` and React Hook Form; turning it into a stateful popover combobox would violate Atom simplicity (Principle I) and break native form select semantics.
  - `src/components/molecules/NodeSearchSelect.tsx` is coupled to `GraphNodeInput` and biological node `typeColorMap` dots for graph canvas exploration.
  - Creating `SearchableSelect` as a clean, generic molecule provides a reusable searchable dropdown for any `string[]` / `{ value, label }[]` list across the entire platform while keeping `Select` and `NodeSearchSelect` untouched.
- **Alternatives considered**:
  - Implementing inline custom dropdown state inside `PathwayListView.tsx` — rejected because duplicating dropdown logic for `Start` and `End` inside a page module violates Atomic Design reusability (Principle I).

### 2. Dropdown Popover Trigger + Embedded Auto-Focused Search Input Pattern
- **Decision**: Render a compact button trigger styled identically to the existing pill (`icon` + `prefixLabel` + truncated selected value or `"All (N)"` + chevron + optional clear `X` button). Clicking the trigger opens an absolute-positioned dropdown panel (`z-40`, `min-w-[260px]`, `max-h-64` scrollable list) with an auto-focused `<input>` at the top of the panel.
- **Rationale**: Keeps Row 1 compact (preventing the trigger from expanding unpredictably while typing) while giving the user an immediate, spacious search input inside the dropdown with clear match feedback, `"All (N)"` reset row, and scrollable results for 370+ items.
- **Alternatives considered**:
  - Inline combobox input directly inside the trigger pill — rejected because prefix labels (`Start:`, `End:`) + long entity names + clear button inside a narrow pill leave too little typing space on smaller screens.

### 3. Keyboard Navigation, Focus Management & Cleanup
- **Decision**:
  - Auto-focus the embedded search `<input>` via `useEffect` when `isOpen` transitions to `true`, and reset `searchQuery` to `""` and `highlightedIndex` to `-1` when closing.
  - Register a `mousedown` document listener only while `isOpen === true` (with cleanup on close/unmount) so clicking outside or clicking the sibling selector closes the open dropdown immediately.
  - Support `ArrowDown`, `ArrowUp`, `Enter` (select highlighted item, or select the sole matching item if index is unset), and `Escape` (close without changing selection).
  - Scroll the highlighted option into view via `scrollIntoView({ block: "nearest" })`.
- **Rationale**: Standard WAI-ARIA listbox/combobox ergonomics matching `NodeSearchSelect.tsx` conventions with zero external library bloat.

### 4. Two-Row Filter Bar Structure (`PathwayListView.tsx`)
- **Decision**: Change the filter panel container from `flex flex-col sm:flex-row ...` to `flex flex-col gap-3 bg-surface-container-low p-4 rounded-2xl border border-outline-variant/10`:
  - **Row 1**: `flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5` containing:
    - Flexible search input (`flex-1 min-w-[220px]`)
    - Grouped controls (`flex items-center gap-2 flex-wrap`): `Start` `<SearchableSelect />`, `End` `<SearchableSelect />`, and `Favorites` toggle button.
  - **Row 2**: `flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-outline-variant/10` containing:
    - `Length:` label (`SlidersHorizontal` icon)
    - `All` button + mapped `availableLengths` step pills (`2 steps`, `3 steps`, ...).
- **Rationale**: Gives Row 1 ample horizontal room for the search box, two searchable entity dropdowns, and favorites toggle, while giving Row 2 its own dedicated band with a subtle tonal hairline divider so step pills never collide with entity filters.
