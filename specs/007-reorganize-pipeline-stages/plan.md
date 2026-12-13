# Implementation Plan: Reorganización del Pipeline — Separación de Base de Conocimiento e Inferencias

**Branch**: `007-reorganize-pipeline-stages` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/007-reorganize-pipeline-stages/spec.md` (basada en ADR-001 / `05-spec-biopatternsg-ui.md`)

## Summary

Separar la configuración de la Base de Conocimiento (`ConfigureKnowledgeBase`) de la configuración de Inferencias (`ConfigureInferences`), migrar los endpoints de configuración de KB y objetos biológicos hacia `pubmed-integration` diferenciando explícitamente `meshRoles` (solo lectura) y `confirmedRoles` (editables), y reorganizar el agrupamiento y etiquetas del Monitor de Ejecución (`Build Knowledge Bases` vs `Inferences`) preservando al 100% el sistema de diseño *The Clinical Lens* y cumpliendo los principios de la Constitución de `biopatternsg-ui`.

## Technical Context

**Language/Version**: TypeScript ~6.0.2 / React 19.2.6 (ESM, Vite 8.0.12)

**Primary Dependencies**: React Router DOM 7.15.1, React Hook Form 7.76.0, Zod 4.4.3 (`@hookform/resolvers` 5.4.0), Tailwind CSS 3.4.19, Lucide React 1.14.0, Radix UI (`dialog`, `checkbox`, `label`, etc.)

**Storage**: N/A en cliente (persistencia gestionada por microservicios backend `pubmed-integration`, `inferences` y `config-and-control`; sesión vía `src/core/http/tokenStorage.ts`)

**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) y validación funcional E2E documentada en `quickstart.md`

**Target Platform**: Navegadores web modernos (SPA de escritorio para investigadores clínicos)

**Project Type**: Web application (Single-Page Application frontend en arquitectura de microservicios)

**Performance Goals**: Respuesta interactiva inmediata (<100ms en cambios de formulario y filtros de tabla de objetos biológicos); sin regresiones de renderizado ni fugas de memoria en suscripciones/efectos

**Constraints**: Cero estilos en línea (`style={{ ... }}`), uso obligatorio de `cn(...)` y tokens de *The Clinical Lens*, comunicación HTTP exclusivamente vía `authFetch` (`src/core/http/httpClient.ts`), sin URLs absolutas hardcodeadas, y preservación exacta del proxy en `vite.config.ts`

**Scale/Scope**: 1 nueva vista de módulo (`ConfigureKnowledgeBase`), 3 vistas de módulo refactorizadas (`UpdateBiologicalObjects`, `ConfigureInferences`, `ExperimentExecution`), 1 molécula actualizada (`PipelineStatus`), 1 nuevo esquema Zod (`kbConfigSchema`), 1 esquema actualizado (`inferenceConfigSchema`), actualizaciones en `apiConfig`, `experimentService`, `experimentAdapter`, `services/models/Experiment`, `domain/models/Experiment` y `App.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Pre-Design Status | Post-Design Status | Verification Notes |
|---|---|---|---|
| **I. Strict Atomic Design Hierarchy** | PASS | PASS | La nueva vista `ConfigureKnowledgeBase.tsx` y las vistas actualizadas residen en `src/modules/dashboard/experiments/`. La molécula `PipelineStatus.tsx` solo actualiza `STEP_LABELS` sin importar organismos ni estado global. |
| **II. Continuous Documentation Synchronization** | PASS | PASS | Si se modifica `src/components/molecules/PipelineStatus.tsx`, se actualizará su documentación correspondiente en `.agents/components/molecules/PipelineStatus.md` en la misma tarea. No se crean nuevos componentes en `src/components/`. |
| **III. Pure Domain Modeling** | PASS | PASS | `KbConfig` y el campo `confirmedRoles` en `BiologicalObjectItem` se declaran en `src/domain/models/Experiment.ts` sin imports de React, servicios ni adaptadores. |
| **IV. Mandatory Adapter Pattern** | PASS | PASS | `experimentAdapter.ts` media la transformación entre DTOs (`KbConfigResponseDto`, `BiologicalObjectItemDto`, `InferenceConfigDto`) y modelos de dominio/payloads (`toKbConfigDomain`, `toBiologicalObjectDomain`, `toSaveBiologicalRolesPayload`, `toInferenceConfigPayload`). |
| **V. Encapsulated Service Layer & Centralized HTTP** | PASS | PASS | Todos los nuevos endpoints (`PUBMED_KB_CONFIG_*`, `PUBMED_FIND_ROLES_*`, `PUBMED_BIOLOGICAL_OBJECTS_*`) se declaran en `src/services/apiConfig.ts` y se consumen mediante `authFetch` en `src/services/experimentService.ts`. Sin `fetch()` directo ni URLs hardcodeadas. |
| **VI. Declarative, Type-Safe Forms (RHF + Zod)** | PASS | PASS | `ConfigureKnowledgeBase.tsx` usa React Hook Form + `kbConfigSchema.ts` (`z.enum(["RESTRICTED", "VERY_RESTRICTED"]).default("RESTRICTED")`). `ConfigureInferences.tsx` usa `inferenceConfigSchema.ts` actualizado sin `restrictionLevel`. |
| **VII. Robust Security & RBAC** | PASS | PASS | La nueva ruta `/dashboard/experiments/:networkId/kb-config/:experimentId` se registra dentro de `<ProtectedRoute />` bajo el prefijo `/dashboard` cubierto por `PROTECTED_ROUTES`. |
| **Quality Standards (Zero Inline Styles & Clinical Lens)** | PASS | PASS | Todas las vistas usan utilidades de Tailwind, `cn(...)` y tokens de *The Clinical Lens* preservando el diseño aprobado en Figma. |

## Project Structure

### Documentation (this feature)

```text
specs/007-reorganize-pipeline-stages/
├── plan.md                                 # Plan de implementación (/speckit-plan)
├── research.md                             # Decisiones técnicas y alternativas (Phase 0)
├── data-model.md                           # Modelos de dominio, DTOs, esquemas y transiciones (Phase 1)
├── quickstart.md                           # Guía de validación estática y E2E (Phase 1)
├── contracts/
│   └── pipeline-api-contracts.md           # Contratos HTTP y rutas UI (Phase 1)
├── checklists/
│   └── requirements.md                     # Checklist de calidad de la especificación
└── tasks.md                                # Pendiente (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── App.tsx                                                    # Registrar ruta /dashboard/experiments/:networkId/kb-config/:experimentId
├── domain/
│   └── models/
│       └── Experiment.ts                                      # Agregar KbConfig y confirmedRoles en BiologicalObjectItem
├── schemas/
│   └── experiments/
│       ├── kbConfigSchema.ts                                  # [NEW] Esquema Zod para restrictionLevel (default RESTRICTED)
│       └── inferenceConfigSchema.ts                           # Remover restrictionLevel
├── services/
│   ├── apiConfig.ts                                           # Agregar endpoints PUBMED_* y reemplazar uso de INFERENCES_BIOLOGICAL_OBJECTS_ENDPOINT
│   ├── experimentService.ts                                   # Agregar saveKbConfig/getKbConfigByPipelineId; migrar biological-objects a /pubmed; quitar restrictionLevel de saveInferenceConfig
│   └── models/
│       └── Experiment.ts                                      # Agregar KbConfigResponseDto; agregar confirmedRoles en BiologicalObjectItemDto; remover restrictionLevel de InferenceConfigDto
├── adapters/
│   └── experimentAdapter.ts                                   # Agregar toKbConfigDomain; mapear meshRoles + confirmedRoles; quitar restrictionLevel de toInferenceConfigPayload
├── components/
│   └── molecules/
│       └── PipelineStatus.tsx                                 # Mapear CONFIGURE_KNOWLEDGE_BASE -> "Configure Knowledge Base" y UPDATE_BIOLOGICAL_OBJECTS -> "Verify Biological Roles"
└── modules/
    └── dashboard/
        └── experiments/
            ├── ConfigureKnowledgeBase.tsx                     # [NEW] Vista independiente de Restriction Level (prerrequisito UPDATE_ALIGNED_OBJECTS, confirmación previa, best-effort delete pathways)
            ├── UpdateBiologicalObjects.tsx                    # Etiqueta "Verify Biological Roles", leer restrictionLevel desde getKbConfigByPipelineId, columnas MESH ROLES y CONFIRMED ROLES, endpoints /pubmed
            ├── ConfigureInferences.tsx                        # Prerrequisito UPDATE_BIOLOGICAL_OBJECTS, remover Restriction Level, resetear solo INFER_PATHWAYS a PENDING
            └── ExperimentExecution.tsx                        # Agrupar hasta Verify Biological Roles bajo "Build Knowledge Bases"; solo Configure Inferences / Select Closing Objects / Infer Biological Pathways bajo "Inferences"; engrane azul en pasos manuales

.agents/
└── components/
    └── molecules/
        └── PipelineStatus.md                                  # Sincronizar documentación por actualización de STEP_LABELS (Principio II)
```

**Structure Decision**: Se mantiene la arquitectura modular existente de `biopatternsg-ui` (Atomic Design de 3 niveles + capas `domain/`, `services/`, `adapters/`, `schemas/`, `modules/`). No se introducen proyectos adicionales ni nuevas dependencias externas.

## Complexity Tracking

> No existen violaciones a la Constitución del proyecto que requieran justificación.
