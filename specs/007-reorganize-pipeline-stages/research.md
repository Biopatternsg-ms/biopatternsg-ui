# Research & Technical Decisions: Reorganización del Pipeline (ADR-001)

**Feature**: `007-reorganize-pipeline-stages` | **Date**: 2026-12-13

## 1. Separación de Configuración de Base de Conocimiento e Inferencias

- **Decision**: Crear una vista independiente `src/modules/dashboard/experiments/ConfigureKnowledgeBase.tsx` en la ruta `/dashboard/experiments/:networkId/kb-config/:experimentId` (protegida automáticamente bajo `/dashboard` en `PROTECTED_ROUTES`), extrayendo la tarjeta *Restriction Level* (`Very Restricted` / `Restricted`) de `ConfigureInferences.tsx` y añadiendo el aviso informativo sobre el disparo de `Find Biological Roles (MeSH)`.
- **Rationale**: Desacopla la construcción de la base de conocimiento de la iteración sobre parámetros de inferencia (ADR-001), preservando al 100% la estética de *The Clinical Lens* sin crear componentes atómicos innecesarios ni alterar las propuestas aprobadas en Figma.
- **Alternatives considered**:
  - *Mantener ambas configuraciones en una sola vista con pestañas*: Rechazado porque rompe la secuencia de etapas del pipeline (`UPDATE_ALIGNED_OBJECTS` → `CONFIGURE_KNOWLEDGE_BASE` → `FIND_ROLES` → `UPDATE_BIOLOGICAL_OBJECTS` → `CONFIGURE_INFERENCES`) y dificulta el bloqueo independiente por prerrequisitos.
  - *Extraer un organismo genérico para la tarjeta de Restriction Level*: Rechazado porque la tarjeta solo se usa en `ConfigureKnowledgeBase.tsx` y crear un organismo único añadiría indirección innecesaria; sin embargo, reutiliza los átomos y moléculas existentes (`Button`, `Badge`, `Breadcrumb`, `SuccessModal`, `ErrorModal`, `LoadingSpinner`).

## 2. Esquemas Zod y Validación Declarativa

- **Decision**: Crear `src/schemas/experiments/kbConfigSchema.ts` validando `restrictionLevel: z.enum(["RESTRICTED", "VERY_RESTRICTED"]).default("RESTRICTED")` y remover `restrictionLevel` de `src/schemas/experiments/inferenceConfigSchema.ts`.
- **Rationale**: Cumple con el Principio VI de la Constitución (*Declarative, Type-Safe Forms*) y con la clarificación de sesión 2026-12-13 (`Restricted` como valor preseleccionado por defecto cuando no existe configuración previa).
- **Alternatives considered**:
  - *Validación manual con `useState` en `ConfigureKnowledgeBase.tsx`*: Rechazado porque viola el Principio VI de la Constitución.

## 3. Migración de Contratos de Objetos Biológicos (`meshRoles` vs `confirmedRoles`)

- **Decision**: Actualizar `BiologicalObjectItemDto` (`src/services/models/Experiment.ts`), `BiologicalObjectItem` (`src/domain/models/Experiment.ts`) y `experimentAdapter.ts` para modelar explícitamente `meshRoles: string[]` (solo lectura) y `confirmedRoles: string[]` (editable), manteniendo compatibilidad de lectura con `dto.roles` como fallback en el adaptador y manteniendo `roles` sincronizado si algún consumidor auxiliar (`SelectClosingObjects`) lo lee.
- **Rationale**: Cumple con los Principios III y IV de la Constitución (*Pure Domain Modeling* y *Mandatory Adapter Pattern*), protege a la UI de cambios de contrato entre `inferences` y `pubmed-integration`, y garantiza trazabilidad completa entre los roles automáticos de MeSH y los roles confirmados por el investigador.
- **Alternatives considered**:
  - *Consumir el DTO de `pubmed-integration` directamente en `UpdateBiologicalObjects.tsx`*: Rechazado porque viola el Principio IV de la Constitución.
  - *Eliminar por completo `roles` sin revisar consumidores*: Rechazado porque `SelectClosingObjects.tsx` y utilidades existentes pueden inspeccionar `obj.confirmedRoles` o `obj.roles`; mapear explícitamente `confirmedRoles` en `BiologicalObjectItem` y actualizar los consumidores mantiene tipado estricto sin regresiones.

## 4. Endpoints de `pubmed-integration` y Compatibilidad del Proxy Local

- **Decision**: Agregar en `src/services/apiConfig.ts` las constantes `PUBMED_KB_CONFIG_PATH`, `PUBMED_KB_CONFIG_ENDPOINT`, `PUBMED_FIND_ROLES_PATH`, `PUBMED_FIND_ROLES_ENDPOINT`, `PUBMED_BIOLOGICAL_OBJECTS_PATH`, `PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT` y la función `pubmedBiologicalObjectsResetEndpoint(pipelineId)`. Reemplazar el uso de `INFERENCES_BIOLOGICAL_OBJECTS_ENDPOINT` en `experimentService.ts`.
- **Rationale**: El proxy en `vite.config.ts` ya enruta `/pubmed`, `/inferences` y `/config-and-control`, por lo que todos los nuevos endpoints funcionan sin cambios en `vite.config.ts` tanto en desarrollo local (rutas relativas) como en producción (`VITE_API_URL`), cumpliendo el Principio V de la Constitución.
- **Alternatives considered**:
  - *Crear un servicio separado `pubmedKbService.ts`*: Evaluado, pero los métodos de ciclo de vida de un experimento/pipeline (`saveKbConfig`, `getKbConfigByPipelineId`, `getBiologicalObjects`, `updateBiologicalObjects`, `resetBiologicalObjectsRoles`) ya conviven cohesivamente en `experimentService.ts` y la especificación ADR-001 los ubica explícitamente allí.

## 5. Reorganización de Etapas y Pasos Manuales en el Monitor de Ejecución

- **Decision**: Actualizar `STAGE_DEFINITIONS`, `MANUAL_STEP_CONFIG`, `isManualStep` y `getManualStepConfig` en `ExperimentExecution.tsx`, así como `STEP_LABELS` en `PipelineStatus.tsx` y los metadatos de fallback en `experimentService.ts`:
  - Mapear `CONFIGURE_KNOWLEDGE_BASE` → `"Configure Knowledge Base"` (paso manual, ruta `kb-config`, ícono de engrane azul).
  - Renombrar el label visible de `UPDATE_BIOLOGICAL_OBJECTS` → `"Verify Biological Roles"` (paso manual, ruta `biological-objects`, ícono de engrane azul).
  - Agrupar bajo `PUBMED_INTEGRATION` (`"Build Knowledge Bases"`): desde `COMBINATIONS` hasta `UPDATE_BIOLOGICAL_OBJECTS` (`"Verify Biological Roles"`), incluyendo `CONFIGURE_KNOWLEDGE_BASE` y `FIND_ROLES`.
  - Agrupar bajo `INFERENCES` (`"Inferences"`): únicamente `CONFIGURE_INFERENCES`, `SELECT_CLOSING_OBJECTS` e `INFER_PATHWAYS`.
- **Rationale**: Refleja fielmente el nuevo orden de etapas de ADR-001, habilita la navegación directa a "Configure Knowledge Base" y garantiza que el bloqueo secuencial (`isStepActionDisabled`) funcione automáticamente según el orden del backend.
- **Alternatives considered**:
  - *Crear un nuevo grupo visual separado para Knowledge Base Config*: Rechazado porque la especificación establece explícitamente mantener los grupos `"Build Knowledge Bases"` e `"Inferences"`.

## 6. Comportamiento de Prerrequisitos y Confirmación Previa

- **Decision**:
  - En `ConfigureKnowledgeBase.tsx`: prerrequisito `UPDATE_ALIGNED_OBJECTS === "COMPLETED"`. Si no se cumple, renderizar la vista en modo bloqueado/solo lectura con banner de aviso y botón `"Save and Complete"` deshabilitado. Al pulsar `"Save and Complete"`, mostrar siempre un diálogo de confirmación previo antes de invocar `saveKbConfig`, `deletePathways` (*best-effort*), modal de éxito y redirección al monitor.
  - En `ConfigureInferences.tsx`: prerrequisito actualizado a `UPDATE_BIOLOGICAL_OBJECTS === "COMPLETED"`. Mismo comportamiento bloqueado/solo lectura si no se cumple. Al guardar, enviar `saveInferenceConfig` sin `restrictionLevel`, ejecutar `deletePathways` (*best-effort*) y resetear únicamente `INFER_PATHWAYS` a `PENDING` (eliminando el reseteo de `UPDATE_BIOLOGICAL_OBJECTS` y cualquier disparo de `FIND_ROLES`).
- **Rationale**: Alinea el comportamiento de UX con las tres clarificaciones confirmadas en `spec.md` (Sesión 2026-12-13) y con los patrones existentes de *The Clinical Lens*.
- **Alternatives considered**:
  - *Redirección automática si falta prerrequisito*: Descartada en clarificación (Opción A seleccionada).
  - *Guardado directo sin confirmación previa*: Descartada en clarificación (Opción A seleccionada).
