# Interface Contract: Knowledge Base Service Routes & Pipeline Stage

**Feature**: `009-rename-knowledge-base-service`
**Coordinated Contracts**: `REQ-KBS-RENAME-01`, `REQ-KRAKEND-RENAME-01`, `REQ-CC-RENAME-01`

## 1. HTTP Gateway Route Contract (UI → KrakenD → `knowledge-base-service`)

All Knowledge Base HTTP calls in `src/services/experimentService.ts` MUST target the following paths relative to `CONFIG_AND_CONTROL` (`""` in dev via Vite proxy; `/api` in production):

| Method | Retired Route | New Route Contract | Consumer Method (`experimentService.ts`) |
| :--- | :--- | :--- | :--- |
| `POST` | `/pubmed/kb-config` | `/knowledge-base/kb-config` | `saveKbConfig` |
| `GET` | `/pubmed/kb-config/{pipelineId}` | `/knowledge-base/kb-config/{pipelineId}` | `getKbConfig` |
| `POST` | `/pubmed/generate-kb` | `/knowledge-base/generate-kb` | `generateKnowledgeBase` |
| `GET` | `/pubmed/aligned-results/{pipelineId}` | `/knowledge-base/aligned-results/{pipelineId}` | `getAlignedResults` |
| `GET` | `/pubmed/synonyms/{pipelineId}/by-name/{name}` | `/knowledge-base/synonyms/{pipelineId}/by-name/{name}` | `getSynonymsByName` |
| `GET` | `/pubmed/kb-events/{pipelineId}/by-term/{term}` | `/knowledge-base/kb-events/{pipelineId}/by-term/{term}` | `getKbEventsByTerm` |
| `POST` | `/pubmed/kb-events/{pipelineId}/by-restriction` | `/knowledge-base/kb-events/{pipelineId}/by-restriction` | `getKbEventsByRestriction` |
| `GET` | `/pubmed/biological-objects/{pipelineId}` | `/knowledge-base/biological-objects/{pipelineId}` | `getBiologicalObjects` |
| `PUT` | `/pubmed/biological-objects/{pipelineId}` | `/knowledge-base/biological-objects/{pipelineId}` | `updateBiologicalObjects` / `confirmBiologicalRoles` |
| `POST` | `/pubmed/biological-objects/{pipelineId}/reset` | `/knowledge-base/biological-objects/{pipelineId}/reset` | `resetBiologicalObjects` |
| `POST` | `/pubmed/find-roles` | `/knowledge-base/find-roles` | Reserved in `apiConfig.ts` (`KB_FIND_ROLES_ENDPOINT`) |

## 2. Local Development Proxy Contract (`vite.config.ts` & `.env.development`)

- **Proxy Key**: `"/knowledge-base"` (replaces `"/pubmed"`)
- **Environment Variable**: `VITE_KNOWLEDGE_BASE_URL` (replaces `VITE_PUBMED_URL`), defaulting to `https://bioai.redclara.net/api`

## 3. Pipeline Stage Event Contract (`config-and-control` → UI)

- **Stage Identifier**: `"KNOWLEDGE_BASE_SERVICE"` (replaces `"PUBMED_INTEGRATION"`)
- **Preserved Sub-Step Identifiers**: `SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, `BUILD_KNOWLEDGE_BASE`, and all manual KB step IDs remain unchanged.
