# Data Model & State Machine: Asistente de Configuración de Experimentos

**Feature**: `008-fix-experiment-wizard-layout`  
**Date**: 2026-12-29

Este cambio no modifica modelos de dominio en `src/domain/models/` ni esquemas Zod en `src/schemas/`. A continuación se documentan las entidades de estado de interfaz y las transiciones de navegación del asistente.

## 1. Entities

### `WizardStep` (Contrato de `Step` en `Stepper.tsx`)

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `title` | `string` | Yes | Título visible del paso en el indicador horizontal (`General Configuration`, `Model Parameters`, `Expert Objects`, `Search Configuration`). |
| `description` | `string` | No | Subtítulo breve mostrado debajo del título en viewports `>= sm` (`Basic information`, `Hyperparameters`, `Search objects`, `Levels & Pubtator`). |

### `ExperimentWizardState` (Estado local de `CreateExperiment.tsx`)

| Field | Type | Source | Description |
| :--- | :--- | :--- | :--- |
| `isEditMode` | `boolean` | `Boolean(experimentId)` desde URL | Determina título de página (`"Edit Experiment"` vs. `"Register New Experiment"`) y carga inicial del experimento. |
| `currentStep` | `0 \| 1 \| 2 \| 3` | Estado local (`useState(0)`) | Índice 0-based del paso activo renderizado dentro de la tarjeta centrada. |
| `experiment` | `Experiment \| null` | Cargado en modo edición o devuelto al guardar Paso 0 | Su propiedad `experiment?.id` habilita la navegación directa a pasos `1..3` y marca `nameReadOnly` en el Paso 0. |
| `isSubmitting` | `boolean` | Estado local | Deshabilita los botones `"Previous"` y `"Next"`/`"Save"` durante peticiones en curso. |
| `errorModalOpen` / `errorMessage` | `boolean` / `string` | Estado local | Controla el `ErrorModal`, incluyendo el bloqueo de salto de paso (`"Basic experiment information must be saved first."`). |
| `methods` | `UseFormReturn<CreateExperimentFormValues>` | React Hook Form + `zodResolver(createExperimentSchema)` | Estado del formulario compartido mediante `<FormProvider>` con los 4 sub-componentes de pasos (sin cambios). |

## 2. Step Navigation State Machine

```text
Estado Inicial:
  - Modo Creación: currentStep = 0, experiment = null
  - Modo Edición:  currentStep = 0, experiment = Experiment (con id)

Transiciones por clic directo en Stepper (onStepClick(targetIndex)):
  1. targetIndex === 0
     -> currentStep = 0 (siempre permitido)
  2. targetIndex in {1, 2, 3} AND experiment?.id existe
     -> currentStep = targetIndex (navegación directa permitida)
  3. targetIndex in {1, 2, 3} AND !experiment?.id
     -> currentStep permanece sin cambio
     -> errorMessage = "Basic experiment information must be saved first."
     -> errorModalOpen = true

Transiciones por botones del pie de tarjeta:
  - "Previous" (habilitado cuando currentStep > 0 && !isSubmitting):
     -> currentStep = currentStep - 1
  - "Next" / "Create Experiment" / "Save Changes" (habilitado cuando !isSubmitting):
     -> Ejecuta validación Zod del paso actual y persistencia vía experimentService
     -> Si tiene éxito en pasos 0..2: actualiza experiment y avanza currentStep + 1
     -> Si tiene éxito en paso 3: abre SuccessModal
```

## 3. Validation Rules Preserved

- Todas las reglas definidas en `src/schemas/experiments/createExperimentSchema.ts` permanecen sin cambios.
- Los campos validados por `methods.trigger(...)` en cada paso (`0`, `1`, `2`, `3`) permanecen idénticos.
