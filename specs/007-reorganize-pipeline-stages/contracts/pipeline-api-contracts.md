# Interface Contracts: Pipeline API & UI Routing (ADR-001)

**Feature**: `007-reorganize-pipeline-stages` | **Date**: 2026-12-13

## 1. Backend HTTP Contracts (`src/services/apiConfig.ts` & `src/services/experimentService.ts`)

Todos los endpoints utilizan rutas relativas en desarrollo (proxy en `vite.config.ts` para `/pubmed`, `/inferences` y `/config-and-control`) y `VITE_API_URL` en producción a través de `authFetch` (`src/core/http/httpClient.ts`).

### 1.1 Knowledge Base Configuration (`pubmed-integration`)

| Endpoint Constant | Method & Path | Request Body | Response | Service Method |
|---|---|---|---|---|
| `PUBMED_KB_CONFIG_ENDPOINT` | `GET /pubmed/kb-config/{pipelineId}` | — | `200 OK`: `{ pipelineId: string, restrictionLevel: "RESTRICTED" \| "VERY_RESTRICTED" }` (o `404`/`null` si aún no existe) | `experimentService.getKbConfigByPipelineId(pipelineId)` |
| `PUBMED_KB_CONFIG_ENDPOINT` | `POST /pubmed/kb-config` | `{ pipelineId: string, restrictionLevel: "RESTRICTED" \| "VERY_RESTRICTED" }` | `200 OK` / `201 Created` | `experimentService.saveKbConfig(pipelineId, restrictionLevel)` |
| `PUBMED_FIND_ROLES_ENDPOINT` | `/pubmed/find-roles` | *(constante registrada en `apiConfig.ts`)* | — | Referencia de configuración de API |

### 1.2 Biological Objects & Roles Verification (`pubmed-integration`)

| Endpoint Constant | Method & Path | Request Body | Response | Service Method |
|---|---|---|---|---|
| `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT` | `GET /pubmed/biological-objects/{pipelineId}` | — | `200 OK`: `BiologicalObjectItemDto[]` (incluye `meshRoles` y `confirmedRoles`) | `experimentService.getBiologicalObjects(pipelineId)` |
| `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT` | `PUT /pubmed/biological-objects/{pipelineId}` | `{ roles: Record<string, string[]> }` *(mapa símbolo → `confirmedRoles`)* | `200 OK` | `experimentService.updateBiologicalObjects(pipelineId, roles)` *(y alias `saveBiologicalObjectsRoles` si se mantiene compatibilidad)* |
| `pubmedBiologicalObjectsResetEndpoint(pipelineId)` | `POST /pubmed/biological-objects/{pipelineId}/reset` | — | `200 OK` | `experimentService.resetBiologicalObjectsRoles(pipelineId)` |

> **Nota**: `INFERENCES_BIOLOGICAL_OBJECTS_ENDPOINT` se reemplaza completamente por `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT`.

### 1.3 Inferences Configuration & Pathway Cleanup (`inferences` & `config-and-control`)

| Endpoint Constant | Method & Path | Request Body | Response | Service Method |
|---|---|---|---|---|
| `PIPELINES_INFERENCE_CONFIG_ENDPOINT` | `GET /inferences/pipeline/{pipelineId}` | — | `200 OK`: `InferenceResponseDto` | `experimentService.getInferenceByPipelineId(pipelineId)` |
| `PIPELINES_INFERENCE_CONFIG_ENDPOINT` | `POST /inferences` | `{ pipelineId, summarizeKb, maxDepth, startFirstRoles, startSecondRoles, intermediateFirstRoles, intermediateSecondRoles, endFirstRoles, endSecondRoles }` *(sin `restrictionLevel`)* | `200 OK` / `201 Created` | `experimentService.saveInferenceConfig(pipelineId, config)` |
| `deletePathwaysEndpoint(pipelineId)` | `DELETE /inferences/pathways/{pipelineId}` | — | `200 OK` / `204 No Content` *(best-effort)* | `experimentService.deletePathways(pipelineId)` *(o método existente de borrado de pathways)* |
| `${PIPELINES_ENDPOINT}/update-step` | `PATCH /config-and-control/pipelines/update-step` | `{ id: pipelineId, step: "INFER_PATHWAYS", status: "PENDING" }` | `200 OK` | `experimentService.updatePipelineStep(pipelineId, "INFER_PATHWAYS", "PENDING")` |

---

## 2. UI Route Contracts (`src/App.tsx` & `src/routes/protectedRoutes.ts`)

Todas las rutas viven bajo `/dashboard`, cubiertas automáticamente por `PROTECTED_ROUTES` y `<ProtectedRoute />`.

| Route Pattern | View Component | Visible Label | Prerequisite Step | Manual Step Icon |
|---|---|---|---|---|
| `/dashboard/experiments/:networkId/kb-config/:experimentId` | `ConfigureKnowledgeBase` *(nueva)* | `Configure Knowledge Base` | `UPDATE_ALIGNED_OBJECTS === "COMPLETED"` | Engrane azul (`Settings`) |
| `/dashboard/experiments/:networkId/biological-objects/:experimentId` | `UpdateBiologicalObjects` *(actualizada)* | `Verify Biological Roles` | `FIND_ROLES === "COMPLETED"` | Engrane azul (`Settings`) |
| `/dashboard/experiments/:networkId/inferences-config/:experimentId` | `ConfigureInferences` *(refactorizada)* | `Configure Inferences` | `UPDATE_BIOLOGICAL_OBJECTS === "COMPLETED"` | Engrane azul (`Settings`) |
| `/dashboard/experiments/:networkId/execution/:experimentId` | `ExperimentExecution` *(actualizada)* | `Experiment Execution` | — | Monitor principal |
