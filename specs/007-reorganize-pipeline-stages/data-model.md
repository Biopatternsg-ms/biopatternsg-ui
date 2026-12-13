# Data Model: Reorganización del Pipeline (ADR-001)

**Feature**: `007-reorganize-pipeline-stages` | **Date**: 2026-12-13

## 1. Pure Domain Models (`src/domain/models/Experiment.ts`)

### `KbConfig`
Representa la configuración de restricción de la Base de Conocimiento asociada a un experimento/pipeline.

| Field | Type | Required | Description |
|---|---|---|---|
| `pipelineId` | `string` | Yes | Identificador único del experimento/pipeline. |
| `restrictionLevel` | `RestrictionLevel` (`"RESTRICTED" \| "VERY_RESTRICTED"`) | Yes | Nivel de restricción aplicado al descubrimiento automático de roles (MeSH) y construcción de la base de conocimiento. |

### `BiologicalObjectItem` (actualizado)
Entidad biológica procesada en `kb_objects` con trazabilidad separada entre roles automáticos y roles confirmados.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | No | Identificador auxiliar de fila en UI. |
| `name` | `string` | Yes | Nombre principal del objeto biológico. |
| `symbol` | `string` | No | Símbolo canónico (e.g., `CYP7A1`, `FXR`). |
| `synonyms` | `string[]` | No | Lista de sinónimos conocidos. |
| `biotypes` | `string[]` | Yes | Biotipos asociados al objeto biológico. |
| `meshRoles` | `string[]` | Yes | Roles descubiertos automáticamente por MeSH (**solo lectura** en UI). |
| `confirmedRoles` | `string[]` | Yes | Roles curados/confirmados por el investigador (**editables** en UI). |
| `roles` | `string[]` | Yes | Alias sincronizado con `confirmedRoles` para compatibilidad con vistas auxiliares que leen roles activos. |
| `alternativeIds` | `string[]` | No | Identificadores alternativos. |
| `description` | `string` | No | Descripción opcional del objeto. |

### `InferenceConfigPayload` (actualizado en `src/adapters/experimentAdapter.ts`)
Parámetros de búsqueda y reglas Prolog para inferencia de rutas, **sin `restrictionLevel`**.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `summarizeKb` | `boolean` | No | `true` | Indica si se resume la base de conocimiento antes de inferir. |
| `maxDepth` | `number` | No | `10` | Profundidad máxima efectiva (1–20). |
| `startFirstRoles` | `string[]` | No | `["LIGAND"]` | Roles permitidos para el primer elemento de regla *Start*. |
| `startSecondRoles` | `string[]` | No | `["PROTEIN"]` | Roles permitidos para el segundo elemento de regla *Start*. |
| `intermediateFirstRoles` | `string[]` | No | `["PROTEIN"]` | Roles permitidos para el primer elemento de regla *Intermediate*. |
| `intermediateSecondRoles` | `string[]` | No | `["PROTEIN"]` | Roles permitidos para el segundo elemento de regla *Intermediate*. |
| `endFirstRoles` | `string[]` | No | `["PROTEIN"]` | Roles permitidos para el primer elemento de regla *End*. |
| `endSecondRoles` | `string[]` | No | `["PROTEIN"]` | Roles permitidos para el segundo elemento de regla *End*. |

---

## 2. Backend Transport DTOs (`src/services/models/Experiment.ts`)

### `KbConfigResponseDto` (nuevo)
```ts
export interface KbConfigResponseDto {
  pipelineId: string;
  restrictionLevel: RestrictionLevelDto;
}
```

### `BiologicalObjectItemDto` (actualizado)
```ts
export interface BiologicalObjectItemDto {
  symbol?: string;
  name: string;
  synonyms?: string[];
  biotypes: string[];
  meshRoles: string[];
  confirmedRoles?: string[];
  roles?: string[];
  alternativeIds?: string[];
  description?: string;
}
```
> **Regla de adaptación (`toBiologicalObjectDomain`)**: `meshRoles` se mapea siempre desde `dto.meshRoles ?? []`; `confirmedRoles` se mapea desde `dto.confirmedRoles ?? dto.roles ?? []`; `roles` se sincroniza con `confirmedRoles`.

### `InferenceConfigDto` & `InferenceResponseDto` (actualizados)
- `InferenceConfigDto`: se remueve `restrictionLevel` (el contrato de envío `POST /inferences` ya no acepta ni requiere nivel de restricción).
- `InferenceResponseDto`: `restrictionLevel` pasa a ser opcional (`restrictionLevel?: RestrictionLevelDto`) para tolerar respuestas sin ese campo durante la transición sin romper adaptadores existentes.

---

## 3. Validation Schemas (Zod)

### `src/schemas/experiments/kbConfigSchema.ts` (nuevo)
- `restrictionLevel`: `z.enum(["RESTRICTED", "VERY_RESTRICTED"]).default("RESTRICTED")`
- Tipo inferido: `KbConfigFormValues = z.infer<typeof kbConfigSchema>`

### `src/schemas/experiments/inferenceConfigSchema.ts` (actualizado)
- Se elimina `restrictionLevel`.
- Se mantienen `summarizeKb`, `maxDepth` (entero 1..20), y los 6 arreglos de roles (`start*`, `intermediate*`, `end*`, mínimo 1 rol cada uno).

---

## 4. State Transitions & Stage Grouping

```text
[Build Knowledge Bases]
  ... → GENERATE_ALIGNED_OBJECTS
      → UPDATE_ALIGNED_OBJECTS (manual)
      → CONFIGURE_KNOWLEDGE_BASE (manual: "Configure Knowledge Base")  [prereq: UPDATE_ALIGNED_OBJECTS = COMPLETED]
      → FIND_ROLES (auto: "Find Biological Roles")
      → UPDATE_BIOLOGICAL_OBJECTS (manual: "Verify Biological Roles")

[Inferences]
  → CONFIGURE_INFERENCES (manual: "Configure Inferences")              [prereq: UPDATE_BIOLOGICAL_OBJECTS = COMPLETED]
  → SELECT_CLOSING_OBJECTS (manual: "Select Closing Objects")
  → INFER_PATHWAYS (auto: "Infer Biological Pathways")
```

### Reglas de Invalidación al Guardar
1. **Guardar `Configure Knowledge Base`**:
   - Persiste `{ pipelineId, restrictionLevel }` en `pubmed-integration`.
   - Limpia rutas inferidas obsoletas (`DELETE /inferences/pathways/{pipelineId}`, *best-effort*).
   - El backend dispara `FIND_ROLES` antes de habilitar nuevamente `UPDATE_BIOLOGICAL_OBJECTS`.
2. **Confirmar `Verify Biological Roles`**:
   - Persiste mapa `{ [symbolOrName]: confirmedRoles }` en `pubmed-integration`.
   - Mantiene inmutable `meshRoles`.
3. **Guardar `Configure Inferences`**:
   - Persiste parámetros y reglas Prolog en `inferences` (sin `restrictionLevel`).
   - Limpia rutas inferidas previas (`DELETE /inferences/pathways/{pipelineId}`, *best-effort*).
   - Resetea **únicamente** `INFER_PATHWAYS` a `PENDING` (nunca modifica ni resetea `UPDATE_BIOLOGICAL_OBJECTS` ni dispara `FIND_ROLES`).
