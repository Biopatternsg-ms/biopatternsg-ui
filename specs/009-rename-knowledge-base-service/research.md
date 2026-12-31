# Phase 0 Research: Rename Knowledge Base Service Integration

**Feature**: `009-rename-knowledge-base-service`
**Date**: 2026-12-30

## Research Findings & Decisions

### 1. Endpoint Path & Constant Naming Strategy (`src/services/apiConfig.ts`)
- **Decision**: Rename all 8 `PUBMED_*_PATH` / `PUBMED_*_ENDPOINT` constants and `pubmedBiologicalObjectsResetEndpoint` to `KB_*_PATH` / `KB_*_ENDPOINT` and `kbBiologicalObjectsResetEndpoint`, updating all route prefixes from `"pubmed/..."` to `"knowledge-base/..."`.
- **Rationale**: Matches `REQ-UI-RENAME-01` verbatim and keeps `src/services/apiConfig.ts` aligned with KrakenD Gateway's `/api/knowledge-base/...` routes (`REQ-KRAKEND-RENAME-01`). All consumers are centralized in `src/services/experimentService.ts`, so renaming symbols in one atomic change guarantees compile-time verification via TypeScript (`tsc -b`).
- **Alternatives considered**:
  - Keeping old `PUBMED_*` constant names while only changing string values — rejected because stale symbol names cause developer confusion and violate FR-002.
  - Exporting deprecated aliases — rejected because this is a clean internal rename with a single consumer (`experimentService.ts`) and no external library callers.

### 2. Local Development Reverse Proxy Alignment (`vite.config.ts` & `.env.development`)
- **Decision**: Update the Vite dev proxy entry in `vite.config.ts` from `"/pubmed"` (using `env.VITE_PUBMED_URL`) to `"/knowledge-base"` (using `env.VITE_KNOWLEDGE_BASE_URL`), and update `.env.development` and `README.md` accordingly.
- **Rationale**: In development mode (`import.meta.env.DEV`), `CONFIG_AND_CONTROL` is `""`, so browser requests hit `/knowledge-base/...` on the Vite origin (`localhost:5173`). Without updating `vite.config.ts`, every Knowledge Base API call in local dev would return HTTP 404.
- **Alternatives considered**:
  - Keeping both `/pubmed` and `/knowledge-base` proxy rules — rejected to avoid dead configuration and match the lockstep ecosystem rename.

### 3. Experiment Execution Pipeline Stage Identifier (`ExperimentExecution.tsx`)
- **Decision**: Update `id: "PUBMED_INTEGRATION"` (line 384 of `src/modules/dashboard/experiments/ExperimentExecution.tsx`) to `id: "KNOWLEDGE_BASE_SERVICE"` while keeping `name: "Build Knowledge Bases"` and all `stepIds` (`SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, `BUILD_KNOWLEDGE_BASE`, etc.) untouched.
- **Rationale**: `config-and-control` (`REQ-CC-RENAME-01`) emits `PipelineStage.KNOWLEDGE_BASE_SERVICE`. Matching this exact string ensures live pipeline status synchronization without altering step-level display labels or step IDs.
- **Alternatives considered**:
  - Supporting both `"PUBMED_INTEGRATION"` and `"KNOWLEDGE_BASE_SERVICE"` in stage matching — rejected because the deployment is coordinated simultaneously across services and keeping the retired ID would violate SC-003.

### 4. Preservation Boundary for Scientific PubMed Identifiers
- **Decision**: Strictly preserve all scientific PubMed references across the codebase:
  - Domain & DTO fields: `pubmedIds` (`src/domain/models/Pathway.ts`, `src/adapters/pathwayAdapter.ts`, `src/modules/dashboard/experiments/UpdateAlignedObjects.tsx`, `src/components/molecules/PathwayDetailModal.tsx`, `src/services/experimentService.ts` mock data).
  - Step identifiers & UI labels: `SEARCH_PUBMED_IDS`, `"Search PubMed IDs"`, `"Pubmed Combinations Generation"` (`PipelineStatus.tsx`, `ExperimentExecution.tsx`), `pubmedIdsFound` (`metricUtils.ts`).
  - External scientific URLs & badges: `https://pubmed.ncbi.nlm.nih.gov/...`, `https://www.ncbi.nlm.nih.gov/research/pubtator3/...`, `badge_pubmed.png` (`TrustBadges.tsx`, `WorkflowSection.tsx`).
- **Rationale**: PubMed is the external biomedical literature database queried by the service; renaming the internal microservice does not change the scientific data source.
- **Alternatives considered**: None — altering scientific PubMed terminology is explicitly out of scope and harmful to researcher UX.
