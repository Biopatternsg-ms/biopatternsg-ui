# Implementation Plan: Rename Knowledge Base Service Integration

**Branch**: `009-rename-knowledge-base-service` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-rename-knowledge-base-service/spec.md`

## Summary

Coordinate the `biopatternsg-ui` frontend with the ecosystem-wide rename of `pubmed-integration` to `knowledge-base-service`. This plan updates all 9 Knowledge Base API endpoint paths and constants in `src/services/apiConfig.ts` (`pubmed/...` → `knowledge-base/...`), updates all imports and JSDoc comments in `src/services/experimentService.ts`, updates the pipeline stage identifier in `src/modules/dashboard/experiments/ExperimentExecution.tsx` (`PUBMED_INTEGRATION` → `KNOWLEDGE_BASE_SERVICE`), aligns the Vite local development proxy (`vite.config.ts`, `.env.development`) and `README.md` (`/pubmed` → `/knowledge-base`), and preserves all scientific PubMed domain identifiers (`pubmedIds`, `SEARCH_PUBMED_IDS`, external NCBI/PubTator citation links).

## Technical Context

**Language/Version**: TypeScript `~6.0.2`, React `19.2.6`

**Primary Dependencies**: Vite `8.0.12`, React Router DOM `7.15.1`, Tailwind CSS `3.4.19`, Zod `4.4.3`, React Hook Form `7.76.0`

**Storage**: N/A (stateless SPA client consuming REST endpoints via KrakenD Gateway; JWT tokens persisted via `src/core/http/tokenStorage.ts`)

**Testing**: TypeScript strict build (`npm run build` / `tsc -b && vite build`), ESLint (`npm run lint`), static grep verification, and manual E2E verification against KrakenD Gateway

**Target Platform**: Modern web browsers (desktop & tablet/mobile SPA served via Vite dev server or Nginx Alpine container)

**Project Type**: Single-project frontend web application (`services/biopatternsg-ui`)

**Performance Goals**: Zero runtime overhead; identical network latency and bundle size compared to baseline

**Constraints**: Lockstep deployment with `knowledge-base-service` (`REQ-KBS-RENAME-01`), `krakend-gateway` (`REQ-KRAKEND-RENAME-01`), and `config-and-control` (`REQ-CC-RENAME-01`); zero changes to UI visual layout or PubMed scientific domain terminology

**Scale/Scope**: 6 files modified across service configuration, service consumers, experiment execution stage metadata, local dev proxy, and root documentation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Standard | Pre-Design Gate | Post-Design Gate | Assessment |
| :--- | :---: | :---: | :--- |
| **I. Strict Atomic Design Hierarchy** | PASS | PASS | No new UI components or cross-level imports introduced; only service config, service layer, and module stage ID updated. |
| **II. Continuous Documentation Synchronization** | PASS | PASS | No files under `src/components/` are modified; `README.md` proxy documentation will be updated to reflect `/knowledge-base`. |
| **III. Pure Domain Modeling (`domain/models/`)** | PASS | PASS | Domain models (`Pathway.ts`, `Experiment.ts`) remain untouched; scientific `pubmedIds` fields are preserved. |
| **IV. Mandatory Adapter Pattern** | PASS | PASS | Adapters (`experimentAdapter.ts`, `pathwayAdapter.ts`) remain decoupled from raw route paths and require zero breaking changes. |
| **V. Encapsulated Service Layer & Centralized HTTP** | PASS | PASS | All route changes remain centralized in `src/services/apiConfig.ts` and consumed solely through `src/services/experimentService.ts` via `authFetch`. |
| **VI. Declarative, Type-Safe Forms** | PASS | PASS | No forms modified. |
| **VII. Robust Security & RBAC** | PASS | PASS | No route guards, roles, or token storage modified. |
| **Quality Standards (Zero Inline Styles / Tokens)** | PASS | PASS | No styling changes introduced. |

## Project Structure

### Documentation (this feature)

```text
specs/009-rename-knowledge-base-service/
├── plan.md                                 # This file (/speckit-plan command output)
├── research.md                             # Phase 0 output (/speckit-plan command)
├── data-model.md                           # Phase 1 output (/speckit-plan command)
├── quickstart.md                           # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── knowledge-base-routes.md            # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md                     # Spec quality checklist (/speckit-specify output)
└── tasks.md                                # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
services/biopatternsg-ui/
├── .env.development                                  # Update VITE_PUBMED_URL -> VITE_KNOWLEDGE_BASE_URL
├── README.md                                         # Update local proxy docs (/pubmed -> /knowledge-base)
├── vite.config.ts                                    # Update dev proxy route /pubmed -> /knowledge-base
└── src/
    ├── modules/
    │   └── dashboard/
    │       └── experiments/
    │           └── ExperimentExecution.tsx           # Update stage id PUBMED_INTEGRATION -> KNOWLEDGE_BASE_SERVICE
    └── services/
        ├── apiConfig.ts                              # Rename PUBMED_* paths/endpoints -> KB_* & pubmed/ -> knowledge-base/
        └── experimentService.ts                      # Update imports, call sites, and JSDoc comments
```

**Structure Decision**: Existing single-project Vite + React Clean Architecture structure is preserved without adding new directories or architectural layers. Every change is scoped to the exact files owning route definitions, service calls, pipeline stage metadata, and development proxy configuration.

## Complexity Tracking

No Constitution violations exist. This table is intentionally empty.
