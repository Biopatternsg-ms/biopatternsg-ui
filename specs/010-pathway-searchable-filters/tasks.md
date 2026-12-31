---

description: "Actionable task list for Pathway Filters two-row layout and SearchableSelect molecule"
---

# Tasks: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Input**: Design documents from `/specs/010-pathway-searchable-filters/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/searchable-select-component.md`, `quickstart.md`

**Tests**: Automated unit tests are not requested in the specification; verification relies on Atomic Design static audits, TypeScript strict build (`npm run build`), ESLint (`npm run lint`), and manual UI/keyboard verification per `quickstart.md`.

**Organization**: Tasks are grouped by user story (P1 → P1 → P2) to enable clean incremental delivery and independent testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story mapping (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths included in every task description

---

## Phase 1: User Story 2 & 3 Core — Reusable `SearchableSelect` Molecule (Priority: P1/P2) 🎯 Foundation

**Goal**: Implement a reusable, accessible, domain-agnostic `SearchableSelect` molecule supporting real-time character-by-character case-insensitive filtering, `"All (N)"` reset, quick clear (`X`), keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), outside-click dismissal, and semantic accent themes (`primary` / `emerald`) with zero inline styles.

**Independent Test**: Render `SearchableSelect` with 350+ options, verify auto-focus on open, character-by-character substring filtering, empty-state display, `"All (N)"` and `X` reset, keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), and outside-click dismissal.

### Implementation for Reusable SearchableSelect

- [X] T001 [US2] Create `SearchableSelect` molecule (`SearchableSelectOption`, `SearchableSelectAccent`, `SearchableSelectProps`) with trigger pill (`icon`, `prefixLabel`, truncated active label, chevron, clear `X` button), popover dropdown, auto-focused internal search input, real-time case-insensitive trimmed substring filtering via `useMemo`, `"All (N)"` reset row, match count / empty state, and semantic accent styling (`primary`, `emerald`) using only Tailwind CSS tokens and `cn()` in `src/components/molecules/SearchableSelect.tsx`
- [X] T002 [US3] Implement full keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), `scrollIntoView({ block: "nearest" })` for highlighted options, WAI-ARIA attributes (`aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `role="listbox"`, `role="option"`, `aria-selected`), outside-click `mousedown` dismissal with cleanup, and search query reset on close in `src/components/molecules/SearchableSelect.tsx` (depends on T001)

**Checkpoint**: Reusable `SearchableSelect` molecule is complete, domain-agnostic, accessible, and ready for integration.

---

## Phase 2: User Story 1 & 2 Integration — Two-Row Filter Bar & Start/End Searchable Selects (Priority: P1) 🎯 MVP

**Goal**: Reorganize the filter bar in `PathwayListView.tsx` into 2 clearly separated rows (Row 1: Search bar + Start searchable select + End searchable select + Favorites toggle; Row 2: Length label + available step pills) and wire `SearchableSelect` to `availableStartObjects` and `availableEndObjects`.

**Independent Test**: Open `/dashboard/experiments/:networkId/pathways/:experimentId` across desktop, tablet, and mobile viewports; verify Row 1 holds Search, Start, End, and Favorites while Row 2 holds Length and step pills; verify typing in Start/End filters options per keystroke and selecting an entity updates pathway results and resets page to 1.

### Implementation for PathwayListView Integration

- [X] T003 [US1] Reorganize the filter bar container in `src/modules/dashboard/experiments/PathwayListView.tsx` into two distinct rows (`flex flex-col gap-3`): Row 1 containing the entity search input, Start selector, End selector, and Favorites toggle; Row 2 (separated by a subtle top border `pt-2.5 border-t border-outline-variant/10`) containing the `Length:` label and all available step-count pills (`All`, `2 steps`, `3 steps`, ...)
- [X] T004 [US2] Replace the native `<select>` elements for Start and End filters in `src/modules/dashboard/experiments/PathwayListView.tsx` with `<SearchableSelect />` mapped via `useMemo` from `availableStartObjects` (`accent="primary"`, `icon={CircleDot}`, `prefixLabel="Start:"`) and `availableEndObjects` (`accent="emerald"`, `icon={Target}`, `prefixLabel="End:"`), preserving `handleStartObjectChange`, `handleEndObjectChange`, active highlights, and pagination reset (depends on T001, T002, T003)

**Checkpoint**: Inferred Biological Pathways filter bar renders in 2 clean rows with instant character-by-character search inside Start and End selectors.

---

## Phase 3: SDD Component Documentation Synchronization (Constitution Principle II)

**Goal**: Document the new `SearchableSelect` molecule and register it in the component catalog master per Constitution Principle II.

**Independent Test**: Verify `.agents/components/molecules/SearchableSelect.md` exists with complete props/behavior documentation and `.agents/components/README.md` lists `SearchableSelect` with updated totals.

### Implementation for Documentation Sync

- [X] T005 [P] [US3] Create component documentation for `SearchableSelect` covering overview, dependencies, props table (`SearchableSelectOption`, `SearchableSelectAccent`, `SearchableSelectProps`), keyboard/ARIA behavior, and TSX usage example in `.agents/components/molecules/SearchableSelect.md`
- [X] T006 [P] [US3] Register `SearchableSelect` in the Molecules table and update molecule/total counts (`14` → `15` molecules, `41` → `42` total) in `.agents/components/README.md`

**Checkpoint**: SDD documentation is 100% synchronized with `src/components/`.

---

## Phase 4: Polish & Cross-Cutting Verification

**Purpose**: Run Atomic Design compliance checks, TypeScript compilation, and ESLint verification gates.

- [X] T007 Run static Atomic Design & style checks from `specs/010-pathway-searchable-filters/quickstart.md` confirming zero `style={{` attributes and zero forbidden imports (`organisms/`, `services/`, `context/`, `react-router`) in `src/components/molecules/SearchableSelect.tsx`
- [X] T008 Run `npm run build` (`tsc -b && vite build`) and `npm run lint` (`eslint .`) in `services/biopatternsg-ui` and verify zero TypeScript or ESLint errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (T001–T002)**: Builds `src/components/molecules/SearchableSelect.tsx` (can be authored as one cohesive component implementation).
- **Phase 2 (T003–T004)**: Updates `src/modules/dashboard/experiments/PathwayListView.tsx` (depends on Phase 1 for `SearchableSelect` import).
- **Phase 3 (T005–T006)**: Documentation sync — T005 and T006 run in parallel with each other and with Phase 2 once `SearchableSelectProps` is finalized in T001.
- **Phase 4 (T007–T008)**: Final static audit, build, and lint verification after T001–T006 complete.

### Parallel Execution Examples

```text
# Batch 1:
- T001 + T002: Create src/components/molecules/SearchableSelect.tsx

# Batch 2 (parallel across independent files):
- T003 + T004: Update src/modules/dashboard/experiments/PathwayListView.tsx
- T005: Create .agents/components/molecules/SearchableSelect.md
- T006: Update .agents/components/README.md

# Batch 3 (final verification):
- T007: Static Atomic Design & style audit
- T008: npm run build && npm run lint
```

---

## Implementation Strategy

### MVP First

1. Implement `SearchableSelect` molecule (T001–T002).
2. Integrate two-row layout + `SearchableSelect` into `PathwayListView.tsx` (T003–T004).
3. Synchronize SDD docs (T005–T006) in parallel with integration.
4. Run full static, build, and lint validation (T007–T008).
