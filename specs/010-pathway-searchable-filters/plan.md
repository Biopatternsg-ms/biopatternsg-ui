# Implementation Plan: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Branch**: `010-pathway-searchable-filters` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-pathway-searchable-filters/spec.md`

## Summary

Redesign the filter panel in `src/modules/dashboard/experiments/PathwayListView.tsx` into a clean two-row layout—Row 1 containing the entity search input, searchable `Start` entity selector, searchable `End` entity selector, and `Favorites` toggle; Row 2 containing the `Length:` label and all available step-count filter pills—and introduce a reusable, domain-agnostic **`SearchableSelect`** molecule (`src/components/molecules/SearchableSelect.tsx`) featuring real-time character-by-character filtering, auto-focused embedded search, `"All (N)"` reset, quick clear (`X`), keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), and outside-click dismissal. Synchronize SDD documentation in `.agents/components/molecules/SearchableSelect.md` and `.agents/components/README.md`.

## Technical Context

**Language/Version**: TypeScript `~6.0.2`, React `19.2.6`

**Primary Dependencies**: Vite `8.0.12`, Tailwind CSS `3.4.19`, `lucide-react` `1.14.0`, `clsx` / `tailwind-merge` (`@/lib/utils` `cn`)

**Storage**: N/A (client-side filtering over already-loaded `availableStartObjects` and `availableEndObjects` arrays; selecting an option triggers existing server-side filtered pathway pagination)

**Testing**: TypeScript strict build (`npm run build` / `tsc -b && vite build`), ESLint (`npm run lint`), Atomic Design dependency audit, and manual E2E/keyboard verification per `quickstart.md`

**Target Platform**: Modern web browsers (desktop `>= 1024px`, tablet `640px–1023px`, mobile `< 640px`)

**Project Type**: Single-project frontend SPA (`services/biopatternsg-ui`)

**Performance Goals**: Instantaneous (<50ms) client-side filtering across 500+ options via memoized substring matching (`useMemo`)

**Constraints**: Strict adherence to 3-level Atomic Design (reusable molecule with zero business logic or service imports), zero inline styles (pure Tailwind CSS semantic tokens), and mandatory SDD component documentation sync (Constitution Principle II)

**Scale/Scope**: 1 new reusable molecule (`SearchableSelect.tsx`), 1 updated module view (`PathwayListView.tsx`), 2 documentation files (`.agents/components/molecules/SearchableSelect.md` and `.agents/components/README.md`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Standard | Pre-Design Gate | Post-Design Gate | Assessment |
| :--- | :---: | :---: | :--- |
| **I. Strict Atomic Design Hierarchy** | PASS | PASS | `SearchableSelect` is placed in `src/components/molecules/`, composes only icons/native controls, has zero business logic, and never imports from `organisms/`, `services/`, `context/`, or `react-router-dom`. |
| **II. Continuous Documentation Synchronization** | PASS | PASS | Dedicated tasks create `.agents/components/molecules/SearchableSelect.md` and register it in `.agents/components/README.md` in the same implementation pass. |
| **III. Pure Domain Modeling (`domain/models/`)** | PASS | PASS | `SearchableSelectOption` is a generic UI control prop type (not a business domain entity); no business models are added inline. |
| **IV. Mandatory Adapter Pattern** | PASS | PASS | No backend API DTOs or adapter contracts are changed. |
| **V. Encapsulated Service Layer & Centralized HTTP** | PASS | PASS | Zero HTTP requests added; `PathwayListView` continues invoking existing `experimentService` calls. |
| **VI. Declarative, Type-Safe Forms** | PASS | PASS | Filter toolbar controls are reactive query filters, not form submission entities. |
| **VII. Robust Security & RBAC** | PASS | PASS | No routes, roles, or auth tokens touched. |
| **Quality Standards (Zero Inline Styles / `cn`)** | PASS | PASS | All styling uses Tailwind utility classes, *The Clinical Lens* semantic tokens, and `cn()`. Zero `style={{ ... }}` attributes. |

## Project Structure

### Documentation (this feature)

```text
specs/010-pathway-searchable-filters/
├── plan.md                                      # This file (/speckit-plan command output)
├── research.md                                  # Phase 0 output (/speckit-plan command)
├── data-model.md                                # Phase 1 output (/speckit-plan command)
├── quickstart.md                                # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── searchable-select-component.md           # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md                          # Spec quality checklist (/speckit-specify output)
└── tasks.md                                     # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
services/biopatternsg-ui/
├── .agents/
│   └── components/
│       ├── README.md                            # Register SearchableSelect & update molecule count (14 -> 15)
│       └── molecules/
│           └── SearchableSelect.md              # New SDD component specification for SearchableSelect
└── src/
    ├── components/
    │   └── molecules/
    │       └── SearchableSelect.tsx             # New reusable searchable dropdown molecule
    └── modules/
        └── dashboard/
            └── experiments/
                └── PathwayListView.tsx          # Reorganize filter bar into 2 rows & integrate SearchableSelect
```

**Structure Decision**: Follows the established 3-level Atomic Design component architecture (`src/components/molecules/`) and vertical feature module layout (`src/modules/dashboard/experiments/`), keeping `SearchableSelect` reusable for any future filterable dropdown across the application.

## Complexity Tracking

No Constitution violations exist. This table is intentionally empty.
