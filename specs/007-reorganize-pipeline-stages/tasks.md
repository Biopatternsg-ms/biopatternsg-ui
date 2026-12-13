---

description: "Task list for Reorganización del Pipeline — Separación de Base de Conocimiento e Inferencias (ADR-001)"
---

# Tasks: Reorganización del Pipeline — Separación de Base de Conocimiento e Inferencias

**Input**: Design documents from `/specs/007-reorganize-pipeline-stages/`

**Prerequisites**: `plan.md` (required), `spec.md` (required for user stories), `research.md`, `data-model.md`, `contracts/pipeline-api-contracts.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas unitarias/automatizadas adicionales en la especificación; la validación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios E2E de `quickstart.md`.

**Organization**: Las tareas están agrupadas por historia de usuario (US1–US4) para permitir implementación incremental y verificación independiente de cada incremento.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Todas las tareas incluyen rutas exactas de archivo

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verificar la configuración base de proxy local y el estado inicial de compilación antes de iniciar los cambios.

- [X] T001 Verify local proxy routes (`/pubmed`, `/inferences`, `/config-and-control`) in `vite.config.ts` and confirm clean baseline compilation with `npx tsc --noEmit`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Actualizar los contratos de endpoints, modelos puros de dominio, DTOs de transporte y adaptadores compartidos que bloquean a todas las historias de usuario.

**⚠️ CRITICAL**: Ninguna historia de usuario debe iniciar antes de completar esta fase.

- [X] T002 Add `PUBMED_KB_CONFIG_PATH = "pubmed/kb-config"`, `PUBMED_KB_CONFIG_ENDPOINT`, `PUBMED_FIND_ROLES_PATH = "pubmed/find-roles"`, `PUBMED_FIND_ROLES_ENDPOINT`, `PUBMED_BIOLOGICAL_OBJECTS_PATH = "pubmed/biological-objects"`, `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT`, and `pubmedBiologicalObjectsResetEndpoint(pipelineId)` (`${CONFIG_AND_CONTROL}/pubmed/biological-objects/${pipelineId}/reset`), and remove `INFERENCES_BIOLOGICAL_OBJECTS_PATH` and `INFERENCES_BIOLOGICAL_OBJECTS_ENDPOINT` in `src/services/apiConfig.ts`
- [X] T003 [P] Add pure domain interface `KbConfig` (`pipelineId: string`, `restrictionLevel: RestrictionLevel`) and add explicit `confirmedRoles: string[]` alongside `meshRoles: string[]` in `BiologicalObjectItem` in `src/domain/models/Experiment.ts`
- [X] T004 [P] Add `KbConfigResponseDto` (`pipelineId: string`, `restrictionLevel: RestrictionLevelDto`), add optional `confirmedRoles?: string[]` to `BiologicalObjectItemDto`, remove `restrictionLevel` from `InferenceConfigDto`, and make `restrictionLevel?: RestrictionLevelDto` optional in `InferenceResponseDto` in `src/services/models/Experiment.ts`
- [X] T005 Update `src/adapters/experimentAdapter.ts` to add `toKbConfigDomain(dto)` (defaulting `restrictionLevel` to `"RESTRICTED"`), map `meshRoles` and `confirmedRoles` (`dto.confirmedRoles ?? dto.roles ?? []`, keeping `roles` synchronized) in `toBiologicalObjectDomain`, read `confirmedRoles` in `toSaveBiologicalRolesPayload`, and remove `restrictionLevel` from `InferenceConfigPayload` and `toInferenceConfigPayload`

**Checkpoint**: Fundaciones listas — las historias de usuario pueden implementarse en paralelo o en orden de prioridad.

---

## Phase 3: User Story 1 - Configurar el Nivel de Restricción de la Base de Conocimiento de Forma Independiente (Priority: P1) 🎯 MVP

**Goal**: Habilitar la vista independiente `"Configure Knowledge Base"` para consultar y guardar `restrictionLevel` (`RESTRICTED` / `VERY_RESTRICTED`) en `pubmed-integration`, con valor inicial `RESTRICTED`, bloqueo por prerrequisito (`UPDATE_ALIGNED_OBJECTS === "COMPLETED"`), diálogo de confirmación previo, limpieza *best-effort* de pathways y redirección al monitor.

**Independent Test**: Abrir `/dashboard/experiments/:networkId/kb-config/:experimentId` primero sin prerrequisito cumplido (confirmar modo bloqueado/solo lectura y botón deshabilitado) y luego con `UPDATE_ALIGNED_OBJECTS === "COMPLETED"` (confirmar preselección `"RESTRICTED"`, aviso de `Find Biological Roles (MeSH)`, diálogo de confirmación al pulsar `"Save and Complete"`, envío de `POST /pubmed/kb-config`, limpieza *best-effort* de pathways, modal de éxito y redirección al monitor).

### Implementation for User Story 1

- [X] T006 [P] [US1] Create Zod schema `kbConfigSchema` validating `restrictionLevel: z.enum(["RESTRICTED", "VERY_RESTRICTED"]).default("RESTRICTED")` and export `KbConfigFormValues` in `src/schemas/experiments/kbConfigSchema.ts`
- [X] T007 [P] [US1] Implement `saveKbConfig(pipelineId: string, restrictionLevel: RestrictionLevel): Promise<Response>` (`POST /pubmed/kb-config` with `{ pipelineId, restrictionLevel }`) and `getKbConfigByPipelineId(pipelineId: string): Promise<KbConfig | null>` (`GET /pubmed/kb-config/{pipelineId}` adapted via `toKbConfigDomain`) in `src/services/experimentService.ts`
- [X] T008 [US1] Create `ConfigureKnowledgeBase` view in `src/modules/dashboard/experiments/ConfigureKnowledgeBase.tsx` preserving *The Clinical Lens* Restriction Level card (`Very Restricted` / `Restricted`, default `"RESTRICTED"` via React Hook Form + `kbConfigSchema`), showing the informational notice about `Find Biological Roles (MeSH)` before `Verify Biological Roles`, enforcing prerequisite `UPDATE_ALIGNED_OBJECTS === "COMPLETED"` (locked/read-only state with warning banner and disabled `"Save and Complete"` when unmet), and showing a confirmation dialog on `"Save and Complete"` before executing `saveKbConfig`, best-effort `DELETE /inferences/pathways/{pipelineId}`, `SuccessModal`, and redirect to `/dashboard/experiments/:networkId/execution/:experimentId`
- [X] T009 [US1] Register protected route `/dashboard/experiments/:networkId/kb-config/:experimentId` rendering `ConfigureKnowledgeBase` inside `<ProtectedRoute />` / `<DashboardLayout />` in `src/App.tsx`

**Checkpoint**: User Story 1 completamente funcional y verificable de forma independiente (MVP).

---

## Phase 4: User Story 2 - Verificar y Confirmar Roles Biológicos con Trazabilidad de MeSH (Priority: P1)

**Goal**: Actualizar `"Verify Biological Roles"` (`UpdateBiologicalObjects.tsx`) para consumir los endpoints de `pubmed-integration`, mostrar el modo de restricción desde `getKbConfigByPipelineId`, diferenciar `"MESH ROLES"` (solo lectura) y `"CONFIRMED ROLES"` (chips editables), guardar cambios en `kb_objects` y restablecer a MeSH preservando trazabilidad.

**Independent Test**: Abrir `"Verify Biological Roles"` (`/dashboard/experiments/:networkId/biological-objects/:experimentId`), verificar el modo de restricción en el encabezado desde `/pubmed/kb-config/{pipelineId}`, comprobar columnas `"MESH ROLES"` (solo lectura) y `"CONFIRMED ROLES"` (editable), editar chips y guardar con `"Confirm & Save Roles"`, y ejecutar el restablecimiento a MeSH comprobando que `MESH ROLES` permanece intacto.

### Implementation for User Story 2

- [X] T010 [US2] Migrate `getBiologicalObjects` (`GET /pubmed/biological-objects/{pipelineId}`), `updateBiologicalObjects` / `saveBiologicalObjectsRoles` (`PUT /pubmed/biological-objects/{pipelineId}`), and `resetBiologicalObjectsRoles` (`POST /pubmed/biological-objects/{pipelineId}/reset` via `pubmedBiologicalObjectsResetEndpoint`) to `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT` in `src/services/experimentService.ts`
- [X] T011 [US2] Update `src/modules/dashboard/experiments/UpdateBiologicalObjects.tsx` to display visible label `"Verify Biological Roles"`, load header `restrictionLevel` from `experimentService.getKbConfigByPipelineId(pipelineId)` (fallback `"RESTRICTED"`), display read-only `meshRoles` in column `"MESH ROLES"` and editable `confirmedRoles` chips in column `"CONFIRMED ROLES"`, persist `confirmedRoles` via `PUT /pubmed/biological-objects/{pipelineId}` on `"Confirm & Save Roles"`, and reset via `POST /pubmed/biological-objects/{pipelineId}/reset` without losing `meshRoles` traceability

**Checkpoint**: User Stories 1 y 2 funcionan y se validan de forma independiente.

---

## Phase 5: User Story 3 - Configurar Parámetros de Inferencia Sin Alterar Roles Biológicos Verificados (Priority: P1)

**Goal**: Refactorizar `"Configure Inferences"` para exigir `UPDATE_BIOLOGICAL_OBJECTS === "COMPLETED"`, eliminar *Restriction Level* del formulario y del payload `POST /inferences`, y al guardar reiniciar únicamente `INFER_PATHWAYS` a `PENDING` preservando los roles biológicos confirmados.

**Independent Test**: Abrir `/dashboard/experiments/:networkId/inferences-config/:experimentId` antes de completar `"Verify Biological Roles"` (verificar modo bloqueado/solo lectura); luego, con `"Verify Biological Roles"` completado, verificar ausencia de *Restriction Level*, modificar `Summarize KB`, `Effective Maximum Depth` o reglas Prolog (`Start`, `Intermediate`, `End`), guardar y confirmar que `POST /inferences` no envía `restrictionLevel` y solo `INFER_PATHWAYS` vuelve a `PENDING` sin afectar roles confirmados.

### Implementation for User Story 3

- [X] T012 [P] [US3] Remove `restrictionLevel` from `inferenceConfigSchema` (keeping `summarizeKb`, `maxDepth` integer `1..20`, and the 6 Prolog role arrays with `.min(1)`) in `src/schemas/experiments/inferenceConfigSchema.ts`
- [X] T013 [P] [US3] Update `saveInferenceConfig` in `src/services/experimentService.ts` so `POST /inferences` sends `{ pipelineId, summarizeKb, maxDepth, startFirstRoles, startSecondRoles, intermediateFirstRoles, intermediateSecondRoles, endFirstRoles, endSecondRoles }` without `restrictionLevel`
- [X] T014 [US3] Refactor `src/modules/dashboard/experiments/ConfigureInferences.tsx` to enforce prerequisite `UPDATE_BIOLOGICAL_OBJECTS === "COMPLETED"` (locked/read-only view with warning banner and disabled `"Save and Complete"` when unmet), remove the *Restriction Level* card while preserving *Pathway Search Parameters* (`Summarize KB`, `Effective Maximum Depth`) and the 3 Prolog rule cards (`Start`, `Intermediate`, `End`), and on `"Save and Complete"` invoke `saveInferenceConfig` without `restrictionLevel`, best-effort `DELETE /inferences/pathways/{pipelineId}`, and `updatePipelineStep(pipelineId, "INFER_PATHWAYS", "PENDING")` exclusively (removing any reset of `UPDATE_BIOLOGICAL_OBJECTS` or trigger of `FIND_ROLES`)

**Checkpoint**: User Stories 1, 2 y 3 funcionan de forma independiente y preservan los roles verificados al iterar inferencias.

---

## Phase 6: User Story 4 - Visualizar el Nuevo Orden y Agrupación de Etapas en el Monitor de Ejecución (Priority: P2)

**Goal**: Reflejar el nuevo orden, agrupación y etiquetas del pipeline en el Monitor de Ejecución (`Build Knowledge Bases` hasta `Verify Biological Roles` e `Inferences` con `Configure Inferences`, `Select Closing Objects` e `Infer Biological Pathways`), con ícono de engrane azul y enlace directo en los pasos manuales.

**Independent Test**: Abrir el monitor de ejecución de un experimento (`/dashboard/experiments/:networkId/execution/:experimentId`) y verificar que `"Build Knowledge Bases"` incluye `"Configure Knowledge Base"`, `"Find Biological Roles"` y `"Verify Biological Roles"`, que `"Inferences"` contiene únicamente `"Configure Inferences"`, `"Select Closing Objects"` e `"Infer Biological Pathways"`, y que los pasos manuales muestran el ícono de engrane azul con navegación correcta.

### Implementation for User Story 4

- [X] T015 [P] [US4] Update `STEP_LABELS` in `src/components/molecules/PipelineStatus.tsx` to map `CONFIGURE_KNOWLEDGE_BASE` (`CONFIGURE_KNOWLEDGE_BASE`, `configure_knowledge_base`, `step-configure_knowledge_base`, `Configure Knowledge Base`) to `"Configure Knowledge Base"` and `UPDATE_BIOLOGICAL_OBJECTS` / `UPDATE_OBJECT_ROLES` (all key variants) to `"Verify Biological Roles"`
- [X] T016 [P] [US4] Synchronize component documentation for updated `STEP_LABELS` in `.agents/components/molecules/PipelineStatus.md` per Constitution Principle II
- [X] T017 [US4] Update `STAGE_DEFINITIONS`, `MANUAL_STEP_CONFIG`, `isManualStep`, `getManualStepConfig`, and blue gear manual-step indicators in `src/modules/dashboard/experiments/ExperimentExecution.tsx` (and fallback execution steps in `src/services/experimentService.ts`) so `CONFIGURE_KNOWLEDGE_BASE` maps to `"Configure Knowledge Base"` (`/dashboard/experiments/:networkId/kb-config/:experimentId`), `UPDATE_BIOLOGICAL_OBJECTS` displays as `"Verify Biological Roles"` (`/dashboard/experiments/:networkId/biological-objects/:experimentId`), `"Build Knowledge Bases"` groups all steps up through `"Verify Biological Roles"` (including `"Configure Knowledge Base"` and `"Find Biological Roles"`), and `"Inferences"` groups only `"Configure Inferences"`, `"Select Closing Objects"`, and `"Infer Biological Pathways"`

**Checkpoint**: Todas las historias de usuario (US1–US4) están integradas y son verificables en el monitor de ejecución.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Auditoría de cumplimiento constitucional, limpieza de referencias obsoletas y verificación final de compilación y linting.

- [X] T018 Audit modified and created files (`src/modules/dashboard/experiments/ConfigureKnowledgeBase.tsx`, `src/modules/dashboard/experiments/UpdateBiologicalObjects.tsx`, `src/modules/dashboard/experiments/ConfigureInferences.tsx`, `src/modules/dashboard/experiments/ExperimentExecution.tsx`, `src/components/molecules/PipelineStatus.tsx`, `src/services/apiConfig.ts`, `src/services/experimentService.ts`) to confirm zero inline `style={{ ... }}` attributes, strict *The Clinical Lens* Tailwind tokens with `cn(...)`, and zero remaining references to `INFERENCES_BIOLOGICAL_OBJECTS_ENDPOINT`
- [X] T019 Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` from repository root and verify all validation scenarios in `specs/007-reorganize-pipeline-stages/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias — puede iniciar de inmediato (`T001`).
- **Foundational (Phase 2)**: Depende de Phase 1 — **BLOQUEA** todas las historias de usuario (`T002`–`T005`; `T003` y `T004` en paralelo, luego `T005`).
- **User Stories (Phases 3–6)**: Todas dependen de la finalización de Phase 2.
  - **US1 (Phase 3)**, **US2 (Phase 4)**, **US3 (Phase 5)** y **US4 (Phase 6)** pueden ejecutarse en paralelo (coordinando ediciones en `src/services/experimentService.ts`) o secuencialmente en orden `US1 → US2 → US3 → US4`.
- **Polish (Phase 7)**: Depende de la finalización de US1–US4 (`T018`–`T019`).

### Parallel Opportunities

- **Phase 2**: `T003` (`src/domain/models/Experiment.ts`) y `T004` (`src/services/models/Experiment.ts`) en paralelo con `T002` (`src/services/apiConfig.ts`).
- **Phase 3 (US1)**: `T006` (`kbConfigSchema.ts`) y `T007` (`experimentService.ts`) en paralelo antes de `T008` (`ConfigureKnowledgeBase.tsx`).
- **Phase 5 (US3)**: `T012` (`inferenceConfigSchema.ts`) y `T013` (`experimentService.ts`) en paralelo antes de `T014` (`ConfigureInferences.tsx`).
- **Phase 6 (US4)**: `T015` (`PipelineStatus.tsx`) y `T016` (`.agents/components/molecules/PipelineStatus.md`) en paralelo con la preparación de `T017` (`ExperimentExecution.tsx`).

### Parallel Example: User Story 1

```bash
# Ejecutar en paralelo los artefactos base de US1:
Task T006: Create kbConfigSchema in src/schemas/experiments/kbConfigSchema.ts
Task T007: Add saveKbConfig & getKbConfigByPipelineId in src/services/experimentService.ts

# Luego construir la vista y registrar la ruta:
Task T008: Create ConfigureKnowledgeBase view in src/modules/dashboard/experiments/ConfigureKnowledgeBase.tsx
Task T009: Register /dashboard/experiments/:networkId/kb-config/:experimentId in src/App.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 (Setup) y Phase 2 (Foundational).
2. Completar Phase 3 (`US1`: `ConfigureKnowledgeBase` + ruta + endpoints `pubmed/kb-config`).
3. **STOP & VALIDATE**: Verificar `US1` de forma independiente.

### Incremental Delivery

1. Setup + Foundational (`T001`–`T005`) → Contratos y adaptadores listos.
2. `US1` (`T006`–`T009`) → Configuración independiente de Base de Conocimiento (MVP).
3. `US2` (`T010`–`T011`) → Verificación de roles biológicos con `MESH ROLES` vs `CONFIRMED ROLES` sobre `pubmed-integration`.
4. `US3` (`T012`–`T014`) → Inferencias desacopladas sin resetear roles confirmados.
5. `US4` (`T015`–`T017`) → Monitor de ejecución reorganizado con nuevos grupos, etiquetas e íconos manuales.
6. Polish (`T018`–`T019`) → Auditoría de Constitución y verificación `lint` / `tsc` / `build`.
