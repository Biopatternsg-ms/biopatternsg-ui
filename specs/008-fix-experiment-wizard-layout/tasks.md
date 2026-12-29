---

description: "Actionable task list for fixing the Experiment Configuration Wizard layout and navigation regression"
---

# Tasks: Corrección de Diseño y Navegación del Asistente de Configuración de Experimentos

**Input**: Design documents from `/specs/008-fix-experiment-wizard-layout/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/ui-contracts.md](contracts/ui-contracts.md), [quickstart.md](quickstart.md)

**Tests**: No se solicitaron pruebas unitarias automatizadas adicionales en la especificación; la verificación se realiza mediante compilación TypeScript (`npm run build`), linting (`npm run lint`) y los escenarios visuales/interactivos documentados en [quickstart.md](quickstart.md).

**Organization**: Las tareas están agrupadas por historia de usuario (US1, US2, US3) para permitir implementación y verificación incremental, manteniendo la sincronización documental obligatoria de la Constitución (Principio II).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencia en tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`[US1]`, `[US2]`, `[US3]`)
- Todas las descripciones incluyen rutas de archivo exactas relativas a la raíz de `services/biopatternsg-ui`

---

## Phase 1: Setup (Baseline Verification)

**Purpose**: Confirmar el estado limpio de los archivos objetivo y las dependencias antes de aplicar cambios.

- [X] T001 Verificar el estado actual y compilación base del proyecto ejecutando `npm run build` sobre `package.json` y revisando los archivos objetivo `src/modules/dashboard/experiments/CreateExperiment.tsx` y `src/components/molecules/Stepper.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Reforzar la molécula compartida `Stepper` contra desbordamiento horizontal en cualquier ancho de contenedor y mantener sincronizada su documentación de componente antes de integrarla en el asistente.

**⚠️ CRITICAL**: Completar esta fase antes de validar las historias de usuario del asistente.

- [X] T002 Actualizar el layout responsivo defensivo en `src/components/molecules/Stepper.tsx` reemplazando el ancho rígido `w-32` en los contenedores de etiquetas por columnas flexibles (`flex-1 min-w-0 px-1` por paso y `w-full max-w-[8rem] break-words` en el bloque de texto `hidden sm:block min-h-[3.5rem]`) sin añadir estilos inline nuevos
- [X] T003 [P] Sincronizar la documentación del componente en `.agents/components/molecules/Stepper.md` actualizando la interfaz `Step` (`title: string`, `description?: string`, eliminando la propiedad obsoleta `id`) y documentando el comportamiento responsivo defensivo contra overflow (Principio II de la Constitución)

**Checkpoint**: `Stepper` escala de forma segura en desktop (`>= 1024px`), tablet (`640px–1023px`) y móvil (`< 640px`), con su ficha documental sincronizada.

---

## Phase 3: User Story 1 - Visualizar el Asistente de Configuración Sin Superposición ni Desbordamiento (Priority: P1) 🎯 MVP

**Goal**: Restaurar la tarjeta única centrada (`max-w-3xl glass-panel`) con el `<Stepper />` horizontal en la parte superior y el contenido del paso activo debajo con altura mínima estable (`min-h-[250px]`), eliminando por completo la superposición del Paso 4 sobre el título del formulario en creación y edición.

**Independent Test**: Abrir `/dashboard/experiments/:networkId/create` y `/dashboard/experiments/:networkId/update/:experimentId` en desktop (`>= 1024px`), tablet (`640px–1023px`) y móvil (`< 640px`), recorriendo los 4 pasos y comprobando 0 píxeles de desbordamiento horizontal, 0 colisiones de texto y altura vertical estable.

### Implementation for User Story 1

- [X] T004 [US1] Reemplazar la grilla de 2 columnas (`grid-cols-1 lg:grid-cols-12`, `lg:col-span-4`, `lg:col-span-8`) en `src/modules/dashboard/experiments/CreateExperiment.tsx` por el contenedor de tarjeta única centrada (`flex justify-center` + `w-full max-w-3xl glass-panel p-8 rounded-2xl border border-outline-variant/15 shadow-xl relative overflow-hidden`), ubicar `<Stepper />` en `<div className="mb-12 mt-4 px-4 sm:px-8">` y envolver `{renderStepContent()}` en `<div className="min-h-[250px]">`
- [X] T005 [P] [US1] Auditar el layout de las 4 sub-vistas de pasos (`src/modules/dashboard/experiments/createExperiment/StepGeneralConfig.tsx`, `src/modules/dashboard/experiments/createExperiment/StepModelParameters.tsx`, `src/modules/dashboard/experiments/createExperiment/StepExpertObjects.tsx` y `src/modules/dashboard/experiments/createExperiment/StepSearchConfig.tsx`) para confirmar ausencia de desbordamientos o anchos incompatibles dentro de la tarjeta `max-w-3xl`

**Checkpoint**: User Story 1 (MVP) completa y verificable visualmente en ambos flujos (Create y Edit) y en los 3 rangos de viewport.

---

## Phase 4: User Story 2 - Navegar Directamente Entre Pasos Mediante el Indicador de Progreso (Priority: P1)

**Goal**: Restaurar la navegación directa por clic en los pasos del `<Stepper />` en modo edición y tras guardar el Paso 0 en modo creación, bloqueando saltos previos al guardado inicial con `ErrorModal`.

**Independent Test**: En modo edición, hacer clic directamente en los pasos 0–3 del `<Stepper />` y verificar el cambio inmediato; en modo creación sin guardar el Paso 0, hacer clic en pasos 1–3 y verificar que se muestra `ErrorModal` con `"Basic experiment information must be saved first."`, y tras guardar el Paso 0 confirmar que el clic directo queda habilitado.

### Implementation for User Story 2

- [X] T006 [US2] Conectar la prop `onStepClick` en `<Stepper />` dentro de `src/modules/dashboard/experiments/CreateExperiment.tsx` implementando exactamente las reglas de `data-model.md`: si `index === 0` navegar con `setCurrentStep(index)`; si `index > 0` y `experiment?.id` existe navegar con `setCurrentStep(index)`; en caso contrario asignar `setErrorMessage("Basic experiment information must be saved first.")` y abrir `setErrorModalOpen(true)`

**Checkpoint**: User Stories 1 y 2 operativas e independientemente verificables.

---

## Phase 5: User Story 3 - Mantener Jerarquía Visual Clara y Comportamiento Intacto de Validación (Priority: P2)

**Goal**: Restaurar el título principal `<h1>` (`"Register New Experiment"` / `"Edit Experiment"`), la legibilidad del botón `"Previous"` (`variant="ghost"`) y el separador del pie de tarjeta, preservando intactos `FormProvider` y la validación Zod (`createExperimentSchema`).

**Independent Test**: Verificar el `<h1>` en rutas Create y Edit, comprobar el contraste/legibilidad del botón `"Previous"` deshabilitado en Paso 0 y validar envíos inválidos y válidos con Zod en los 4 pasos.

### Implementation for User Story 3

- [X] T007 [US3] Restaurar el encabezado de página en `src/modules/dashboard/experiments/CreateExperiment.tsx` usando `<h1 className="font-headline text-3xl font-black text-on-surface tracking-tighter">` con texto condicional `isEditMode ? "Edit Experiment" : "Register New Experiment"` y subtítulo con `text-on-surface-variant font-body text-sm leading-relaxed`
- [X] T008 [US3] Restaurar el pie de navegación en `src/modules/dashboard/experiments/CreateExperiment.tsx` (`mt-10 pt-6 border-t border-outline-variant/10 flex justify-between items-center`) cambiando el botón `"Previous"` a `variant="ghost"` con `disabled={currentStep === 0 || isSubmitting}` y verificando que `FormProvider`, `handleNext` y `createExperimentSchema` permanecen intactos

**Checkpoint**: Todas las historias de usuario (US1, US2 y US3) implementadas y coherentes con *The Clinical Lens*.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificación de gates de calidad, cumplimiento constitucional y escenarios end-to-end.

- [X] T009 Ejecutar `npm run build` y `npm run lint` en la raíz del proyecto (`package.json`) confirmando cero errores de TypeScript, compilación Vite y ESLint
- [X] T010 [P] Verificar el cumplimiento de la Constitución en `src/modules/dashboard/experiments/CreateExperiment.tsx`, `src/components/molecules/Stepper.tsx`, `.agents/components/molecules/Stepper.md` y `.agents/components/README.md` (cero estilos inline nuevos, uso exclusivo de tokens *The Clinical Lens* y documentación sincronizada)
- [X] T011 Ejecutar la verificación de escenarios visuales e interactivos descritos en `specs/008-fix-experiment-wizard-layout/quickstart.md` para las rutas Create y Edit en viewports desktop, tablet y móvil

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias — inicia de inmediato (`T001`).
- **Foundational (Phase 2)**: Depende de Phase 1 — `T002` y `T003` pueden ejecutarse en paralelo (`[P]`).
- **User Story 1 (Phase 3 - P1)**: Depende de `T002` — `T004` restaura el layout en `CreateExperiment.tsx`; `T005` puede correr en paralelo (`[P]`) al auditar los 4 archivos en `createExperiment/`.
- **User Story 2 (Phase 4 - P1)**: Depende de `T004` (mismo archivo `CreateExperiment.tsx`) — agrega `onStepClick` en `T006`.
- **User Story 3 (Phase 5 - P2)**: Depende de `T004` (mismo archivo `CreateExperiment.tsx`) — ejecuta `T007` y `T008` secuencialmente sobre `CreateExperiment.tsx`.
- **Polish (Phase 6)**: Depende de `T003`–`T008` — ejecuta `T009`, `T010` (paralelizable con revisión documental) y `T011`.

### User Story Dependencies

- **US1 (P1)**: Independiente tras Phase 2 — entrega el MVP que resuelve la regresión crítica de layout y superposición.
- **US2 (P1)**: Se apoya en el `<Stepper />` ya integrado en US1 dentro de `CreateExperiment.tsx`, pero es verificable de forma independiente.
- **US3 (P2)**: Refina encabezado y pie de navegación en `CreateExperiment.tsx` sin alterar la lógica de US1/US2 ni la validación Zod.

### Parallel Opportunities

- En **Phase 2**: `T002` (`src/components/molecules/Stepper.tsx`) y `T003` (`.agents/components/molecules/Stepper.md`) trabajan en archivos distintos y pueden ejecutarse en paralelo.
- En **Phase 3**: `T004` (`CreateExperiment.tsx`) y `T005` (auditoría de `createExperiment/Step*.tsx`) operan en archivos distintos y pueden ejecutarse en paralelo.
- En **Phase 6**: `T009` (build/lint) y `T010` (auditoría constitucional/documental) pueden ejecutarse en paralelo antes de `T011`.

---

## Parallel Example: Foundational & User Story 1

```bash
# Phase 2 en paralelo:
Task T002: "Actualizar el layout responsivo defensivo en src/components/molecules/Stepper.tsx"
Task T003: "Sincronizar la documentación del componente en .agents/components/molecules/Stepper.md"

# Phase 3 (US1) en paralelo:
Task T004: "Restaurar tarjeta única centrada y min-h-[250px] en src/modules/dashboard/experiments/CreateExperiment.tsx"
Task T005: "Auditar layout de StepGeneralConfig, StepModelParameters, StepExpertObjects y StepSearchConfig"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 (`T001`) y Phase 2 (`T002`–`T003`).
2. Completar Phase 3 — US1 (`T004`–`T005`).
3. **STOP and VALIDATE**: Comprobar que la regresión visual de superposición desapareció por completo en Create y Edit en los 3 viewports.

### Incremental Delivery

1. Phase 1 + Phase 2 → Molécula `Stepper` protegida contra overflow y documentada.
2. Phase 3 (US1) → Tarjeta única centrada restaurada (MVP).
3. Phase 4 (US2) → Navegación directa `onStepClick` con guarda de guardado inicial restaurada.
4. Phase 5 (US3) → Encabezado `<h1>`, botón `"Previous"` `ghost` y validación Zod verificados.
5. Phase 6 (Polish) → `npm run build`, `npm run lint` y checklist de `quickstart.md` aprobados.

---

## Notes

- Todas las ediciones sobre `src/modules/dashboard/experiments/CreateExperiment.tsx` (`T004`, `T006`, `T007`, `T008`) son secuenciales para evitar conflictos de edición, aunque pueden agruparse limpiamente durante `/speckit-implement`.
- No modificar endpoints de backend, payloads ni `src/schemas/experiments/createExperimentSchema.ts` (fuera de alcance según `spec.md`).
