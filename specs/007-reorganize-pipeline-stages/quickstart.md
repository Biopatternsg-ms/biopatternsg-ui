# Quickstart & Validation Guide: Reorganización del Pipeline (ADR-001)

**Feature**: `007-reorganize-pipeline-stages` | **Date**: 2026-12-13

## Prerequisites

- Node.js y dependencias del repositorio instaladas (`npm install`).
- Microservicios de respaldo accesibles vía proxy local (`vite.config.ts`: `/pubmed`, `/inferences`, `/config-and-control`) o mediante las variables de entorno `VITE_PUBMED_URL`, `VITE_INFERENCES_URL` y `VITE_CONFIG_AND_CONTROL_URL`.

## 1. Automated Verification Commands

Ejecutar desde la raíz del proyecto (`services/biopatternsg-ui`):

```bash
npm run lint
npx tsc --noEmit
npm run build
```

**Expected outcome**: Los tres comandos finalizan con código de salida `0` y sin errores ni advertencias críticas de tipado.

## 2. End-to-End Manual Validation Scenarios

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

### Scenario A — Monitor de Ejecución y Agrupación de Etapas
1. Abrir un experimento en `/dashboard/experiments/:networkId/execution/:experimentId`.
2. Verificar que el grupo **"Build Knowledge Bases"** incluye todas las etapas hasta **"Verify Biological Roles"**, mostrando **"Configure Knowledge Base"** y **"Find Biological Roles"** en orden secuencial.
3. Verificar que el grupo **"Inferences"** contiene únicamente **"Configure Inferences"**, **"Select Closing Objects"** e **"Infer Biological Pathways"**.
4. Confirmar que **"Configure Knowledge Base"** y **"Verify Biological Roles"** muestran el indicador de paso manual (ícono de engrane azul) y navegan a sus rutas correspondientes (ver [pipeline-api-contracts.md](./contracts/pipeline-api-contracts.md)).

### Scenario B — Configure Knowledge Base (Prerrequisito, Valor Inicial y Guardado)
1. Abrir `/dashboard/experiments/:networkId/kb-config/:experimentId` en un experimento sin `UPDATE_ALIGNED_OBJECTS === "COMPLETED"`.
   - **Expected**: La pantalla se muestra bloqueada/solo lectura con aviso del prerrequisito faltante y el botón `"Save and Complete"` deshabilitado.
2. Abrir la misma ruta en un experimento con `UPDATE_ALIGNED_OBJECTS === "COMPLETED"` y sin configuración previa.
   - **Expected**: `Restricted` aparece preseleccionado por defecto, se muestra la tarjeta de *Restriction Level* con estética de *The Clinical Lens* y el aviso informativo sobre `Find Biological Roles (MeSH)`.
3. Seleccionar un nivel de restricción, pulsar `"Save and Complete"` y confirmar en el diálogo de confirmación.
   - **Expected**: Se envía `POST /pubmed/kb-config`, se ejecuta `DELETE /inferences/pathways/{pipelineId}` (*best-effort*), aparece el modal de éxito y se redirige al monitor de ejecución.

### Scenario C — Verify Biological Roles (`MESH ROLES` vs `CONFIRMED ROLES`)
1. Navegar a **"Verify Biological Roles"** (`/dashboard/experiments/:networkId/biological-objects/:experimentId`).
2. Verificar que el encabezado muestra el nivel de restricción obtenido de `GET /pubmed/kb-config/{pipelineId}`.
3. Verificar que la tabla separa **"MESH ROLES"** (solo lectura) y **"CONFIRMED ROLES"** (chips editables).
4. Editar chips en **"CONFIRMED ROLES"** y pulsar `"Confirm & Save Roles"`.
   - **Expected**: Se envía `PUT /pubmed/biological-objects/{pipelineId}` y `MESH ROLES` permanece sin cambios.
5. Ejecutar la acción de restablecimiento a MeSH.
   - **Expected**: Se envía `POST /pubmed/biological-objects/{pipelineId}/reset` y los roles confirmados vuelven a coincidir con los roles automáticos de MeSH sin perder trazabilidad.

### Scenario D — Configure Inferences Sin Resetear Roles Confirmados
1. Abrir `/dashboard/experiments/:networkId/inferences-config/:experimentId` antes de completar `"Verify Biological Roles"`.
   - **Expected**: Pantalla en modo bloqueado/solo lectura con aviso del prerrequisito faltante y botón `"Save and Complete"` deshabilitado.
2. Abrir la misma ruta tras completar `"Verify Biological Roles"`.
   - **Expected**: No aparece la tarjeta de *Restriction Level*; permanecen `Summarize KB`, `Effective Maximum Depth` y las 3 tarjetas de reglas Prolog (`Start`, `Intermediate`, `End`).
3. Modificar parámetros/reglas y pulsar `"Save and Complete"`.
   - **Expected**: Se envía `POST /inferences` **sin `restrictionLevel`**, se ejecuta `DELETE /inferences/pathways/{pipelineId}` (*best-effort*) y solo `INFER_PATHWAYS` cambia a `PENDING`. Al volver a `"Verify Biological Roles"`, todos los `confirmedRoles` siguen intactos y la etapa sigue `COMPLETED`.
