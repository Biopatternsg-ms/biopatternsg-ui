---

description: "Actionable task list for renaming pubmed-integration endpoints and stage identifiers to knowledge-base-service"
---

# Tasks: Rename Knowledge Base Service Integration

**Input**: Design documents from `/specs/009-rename-knowledge-base-service/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/knowledge-base-routes.md`, `quickstart.md`

**Tests**: Automated unit tests are not requested in the specification; verification relies on static grep audits, TypeScript strict build (`npm run build`), ESLint (`npm run lint`), and manual runtime validation per `quickstart.md`.

**Organization**: Tasks are grouped by user story (P1 → P1 → P2) to enable independent implementation and verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story mapping (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths included in every task description

---

## Phase 1: Setup (Baseline Verification)

**Purpose**: Verify clean baseline before applying coordinated rename edits.

- [X] T001 Audit all current occurrences of `pubmed/`, `PUBMED_INTEGRATION`, `pubmed-integration`, and `VITE_PUBMED_URL` across `src/`, `vite.config.ts`, `.env.development`, and `README.md` to confirm baseline scope

---

## Phase 2: User Story 1 - Seamless Knowledge Base Operations After Service Rename (Priority: P1) 🎯 MVP

**Goal**: Route all 9 Knowledge Base HTTP endpoints and local development proxy traffic to `/knowledge-base/...` using clean `KB_*` / `kb*` constants.

**Independent Test**: Run `grep -rn '"pubmed/' src/` (0 matches), `grep -rn '"/pubmed"' vite.config.ts` (0 matches), and `npm run build` (0 TypeScript errors), then confirm all Knowledge Base requests target `/knowledge-base/...` in dev and production modes.

### Implementation for User Story 1

- [X] T002 [US1] Rename all Knowledge Base path constants (`PUBMED_ALIGNED_RESULTS_PATH`, `PUBMED_SYNONYMS_BY_NAME_PATH`, `PUBMED_KB_EVENTS_BY_TERM_PATH`, `PUBMED_KB_EVENTS_BY_RESTRICTION_PATH`, `PUBMED_GENERATE_KB_PATH`, `PUBMED_KB_CONFIG_PATH`, `PUBMED_FIND_ROLES_PATH`, `PUBMED_BIOLOGICAL_OBJECTS_PATH`), their corresponding `*_ENDPOINT` exports, and `pubmedBiologicalObjectsResetEndpoint(pipelineId)` to `KB_*` / `kbBiologicalObjectsResetEndpoint(pipelineId)` using `"knowledge-base/..."` route prefixes in `src/services/apiConfig.ts`
- [X] T003 [US1] Update all imports and `authFetch(...)` call sites (`saveKbConfig`, `getKbConfig`, `generateKnowledgeBase`, `getAlignedResults`, `getSynonymsByName`, `getKbEventsByTerm`, `getKbEventsByRestriction`, `getBiologicalObjects`, `updateBiologicalObjects`, `confirmBiologicalRoles`, `resetBiologicalObjects`) from `PUBMED_*_ENDPOINT` / `pubmedBiologicalObjectsResetEndpoint` to `KB_*_ENDPOINT` / `kbBiologicalObjectsResetEndpoint` in `src/services/experimentService.ts` (depends on T002)
- [X] T004 [P] [US1] Update Vite dev reverse proxy entry from `"/pubmed"` with `env.VITE_PUBMED_URL` to `"/knowledge-base"` with `env.VITE_KNOWLEDGE_BASE_URL` in `vite.config.ts`
- [X] T005 [P] [US1] Rename environment variable `VITE_PUBMED_URL` to `VITE_KNOWLEDGE_BASE_URL` in `.env.development`

**Checkpoint**: All Knowledge Base HTTP calls and local dev proxy paths resolve to `/knowledge-base/...`.

---

## Phase 3: User Story 2 - Accurate Experiment Execution Stage Tracking (Priority: P1)

**Goal**: Align the "Build Knowledge Bases" stage identifier with `PipelineStage.KNOWLEDGE_BASE_SERVICE` emitted by `config-and-control` while preserving all sub-step IDs and labels.

**Independent Test**: Verify `grep -rn 'PUBMED_INTEGRATION' src/` returns 0 matches and `src/modules/dashboard/experiments/ExperimentExecution.tsx` defines `id: "KNOWLEDGE_BASE_SERVICE"` while preserving `SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, and `BUILD_KNOWLEDGE_BASE`.

### Implementation for User Story 2

- [X] T006 [P] [US2] Update stage identifier from `id: "PUBMED_INTEGRATION"` to `id: "KNOWLEDGE_BASE_SERVICE"` while keeping `name: "Build Knowledge Bases"` and all `stepIds` (`SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, `BUILD_KNOWLEDGE_BASE`, etc.) unchanged in `src/modules/dashboard/experiments/ExperimentExecution.tsx`

**Checkpoint**: Experiment Execution stage tracking matches `config-and-control`'s `KNOWLEDGE_BASE_SERVICE` stage ID.

---

## Phase 4: User Story 3 - Preserved PubMed Scientific Domain Semantics & Updated Documentation (Priority: P2)

**Goal**: Eliminate stale `pubmed-integration` and `/pubmed` service references in JSDoc comments and documentation while strictly preserving scientific PubMed fields (`pubmedIds`), step labels (`Search PubMed IDs`), and external NCBI/PubTator citation links.

**Independent Test**: Confirm zero matches for `pubmed-integration` in `src/` and `README.md`, while confirming `pubmedIds` in `src/domain/models/Pathway.ts` and `SEARCH_PUBMED_IDS` in `src/components/molecules/PipelineStatus.tsx` remain intact.

### Implementation for User Story 3

- [X] T007 [US3] Update all JSDoc comments referencing `pubmed-integration` and `/pubmed/...` endpoints to reference `knowledge-base-service` and `/knowledge-base/...` (leaving mock `pubmedIds` fields untouched) in `src/services/experimentService.ts`
- [X] T008 [P] [US3] Update local reverse proxy documentation from `/pubmed` to `/knowledge-base` (preserving scientific PubMed literature references) in `README.md`

**Checkpoint**: Code comments and root documentation reflect `knowledge-base-service` with zero corruption of scientific PubMed terminology.

---

## Phase 5: Polish & Cross-Cutting Verification

**Purpose**: Run static audits, TypeScript compilation, ESLint, and quickstart verification gates.

- [X] T009 Run static grep audits from `specs/009-rename-knowledge-base-service/quickstart.md` to confirm zero stale `"pubmed/"`, `"PUBMED_INTEGRATION"`, `pubmed-integration`, `"/pubmed"`, or `VITE_PUBMED_URL` references and confirm preservation of `pubmedIds` and `SEARCH_PUBMED_IDS`
- [X] T010 Run `npm run build` (`tsc -b && vite build`) and `npm run lint` (`eslint .`) in `services/biopatternsg-ui` and verify zero TypeScript or ESLint errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: T001 — runs first to confirm baseline.
- **Phase 2 (US1 — Endpoints & Proxy)**: T002 blocks T003 (same symbol imports); T004 and T005 are independent and run in parallel with T002/T003.
- **Phase 3 (US2 — Stage ID)**: T006 is completely independent of Phase 2 and can run in parallel with T002–T005.
- **Phase 4 (US3 — Comments & Docs)**: T007 edits `src/services/experimentService.ts` (run alongside or after T003); T008 (`README.md`) runs in parallel.
- **Phase 5 (Verification)**: T009 and T010 run after T002–T008 complete.

### Parallel Execution Examples

```text
# Batch 1 (parallel across independent files):
- T002: src/services/apiConfig.ts
- T004: vite.config.ts
- T005: .env.development
- T006: src/modules/dashboard/experiments/ExperimentExecution.tsx
- T008: README.md

# Batch 2 (after T002 completes):
- T003 + T007: src/services/experimentService.ts (endpoints + JSDoc comments in one cohesive pass)

# Batch 3 (final verification):
- T009: Static grep audits
- T010: npm run build && npm run lint
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete Phase 1 (T001) baseline check.
2. Complete Phase 2 (T002–T005) and Phase 3 (T006) — both are Priority P1 and required together for lockstep deployment with `knowledge-base-service`, `krakend-gateway`, and `config-and-control`.
3. Complete Phase 4 (T007–T008) comment/doc cleanup.
4. Validate via Phase 5 (T009–T010) before committing and deploying simultaneously with backend services.
