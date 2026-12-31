# Phase 1 Data Model: Rename Knowledge Base Service Integration

**Feature**: `009-rename-knowledge-base-service`
**Date**: 2026-12-30

## Affected Configuration & Metadata Entities

No new database tables or domain model schemas are created. The feature updates two logical integration entities:

### 1. Knowledge Base Endpoint Route Configuration (`src/services/apiConfig.ts`)

| Constant Name (New) | Path Value (New) | Replaces (Retired) |
| :--- | :--- | :--- |
| `KB_ALIGNED_RESULTS_PATH` | `"knowledge-base/aligned-results"` | `PUBMED_ALIGNED_RESULTS_PATH` |
| `KB_ALIGNED_RESULTS_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_ALIGNED_RESULTS_PATH}` | `PUBMED_ALIGNED_RESULTS_ENDPOINT` |
| `KB_SYNONYMS_BY_NAME_PATH` | `"knowledge-base/synonyms"` | `PUBMED_SYNONYMS_BY_NAME_PATH` |
| `KB_SYNONYMS_BY_NAME_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_SYNONYMS_BY_NAME_PATH}` | `PUBMED_SYNONYMS_BY_NAME_ENDPOINT` |
| `KB_EVENTS_BY_TERM_PATH` | `"knowledge-base/kb-events"` | `PUBMED_KB_EVENTS_BY_TERM_PATH` |
| `KB_EVENTS_BY_TERM_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_EVENTS_BY_TERM_PATH}` | `PUBMED_KB_EVENTS_BY_TERM_ENDPOINT` |
| `KB_EVENTS_BY_RESTRICTION_PATH` | `"knowledge-base/kb-events"` | `PUBMED_KB_EVENTS_BY_RESTRICTION_PATH` |
| `KB_EVENTS_BY_RESTRICTION_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_EVENTS_BY_RESTRICTION_PATH}` | `PUBMED_KB_EVENTS_BY_RESTRICTION_ENDPOINT` |
| `KB_GENERATE_PATH` | `"knowledge-base/generate-kb"` | `PUBMED_GENERATE_KB_PATH` |
| `KB_GENERATE_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_GENERATE_PATH}` | `PUBMED_GENERATE_KB_ENDPOINT` |
| `KB_CONFIG_PATH` | `"knowledge-base/kb-config"` | `PUBMED_KB_CONFIG_PATH` |
| `KB_CONFIG_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_CONFIG_PATH}` | `PUBMED_KB_CONFIG_ENDPOINT` |
| `KB_FIND_ROLES_PATH` | `"knowledge-base/find-roles"` | `PUBMED_FIND_ROLES_PATH` |
| `KB_FIND_ROLES_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_FIND_ROLES_PATH}` | `PUBMED_FIND_ROLES_ENDPOINT` |
| `KB_BIOLOGICAL_OBJECTS_PATH` | `"knowledge-base/biological-objects"` | `PUBMED_BIOLOGICAL_OBJECTS_PATH` |
| `KB_BIOLOGICAL_OBJECTS_ENDPOINT` | `${CONFIG_AND_CONTROL}/${KB_BIOLOGICAL_OBJECTS_PATH}` | `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT` |
| `kbBiologicalObjectsResetEndpoint(pipelineId)` | `${CONFIG_AND_CONTROL}/${KB_BIOLOGICAL_OBJECTS_PATH}/${pipelineId}/reset` | `pubmedBiologicalObjectsResetEndpoint(pipelineId)` |

### 2. Pipeline Stage Definition (`src/modules/dashboard/experiments/ExperimentExecution.tsx`)

- **Field**: `StageDefinition.id`
- **Previous Value**: `"PUBMED_INTEGRATION"`
- **New Value**: `"KNOWLEDGE_BASE_SERVICE"`
- **Unchanged Fields**:
  - `name`: `"Build Knowledge Bases"`
  - `stepIds`: Includes `"SEARCH_PUBMED_IDS"`, `"step-search_pubmed_ids"`, `"Search PubMed IDs"`, `"Pubmed Combinations Generation"`, `"SEARCH_PUBTATOR"`, `"COMBINATIONS"`, `"BUILD_KNOWLEDGE_BASE"`, etc.

## Preserved Domain Models (Unchanged)

- **`Pathway` / `PathwayEvent` (`src/domain/models/Pathway.ts`)**: `pubmedIds?: string[]` MUST remain unchanged.
- **`Experiment` / `PipelineStatus` (`src/domain/models/Experiment.ts`)**: All domain properties remain unchanged.
