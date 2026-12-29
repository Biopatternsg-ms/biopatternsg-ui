# Implementation Plan: Corrección de Diseño y Navegación del Asistente de Configuración de Experimentos

**Branch**: `008-fix-experiment-wizard-layout` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-fix-experiment-wizard-layout/spec.md`

## Summary

Restaurar la disposición de tarjeta única centrada (`max-w-3xl glass-panel`) en el asistente de configuración de experimentos (`CreateExperiment.tsx`) para las rutas de creación y edición, ubicando el `<Stepper />` horizontal en la parte superior interna de la tarjeta y el contenido del paso activo debajo con altura mínima estable (`min-h-[250px]`). Además, reconectar la navegación directa por clic (`onStepClick`) con guarda para exigir el guardado previo del Paso 0, restaurar la jerarquía del encabezado (`<h1>` `text-3xl` con `"Register New Experiment"` / `"Edit Experiment"`) y el estilo `variant="ghost"` del botón `"Previous"`, reforzar el escalado responsivo defensivo en `Stepper.tsx` para prevenir cualquier desbordamiento en tablet/móvil y sincronizar `.agents/components/molecules/Stepper.md` conforme al Principio II de la Constitución. Todo ello preservando intactos `FormProvider`, React Hook Form y la validación Zod (`createExperimentSchema`).

## Technical Context

**Language/Version**: TypeScript ~6.0.2, React 19.2.6  
**Primary Dependencies**: React Router DOM 7.15.1, React Hook Form 7.76.0, Zod 4.4.3, `@hookform/resolvers` 5.4.0, Tailwind CSS 3.4.19, `lucide-react` 1.14.0, `clsx` + `tailwind-merge` (`cn`)  
**Storage**: N/A (sin cambios en persistencia ni contratos de API; reutiliza `experimentService` y `experimentAdapter` existentes)  
**Testing**: Validación estática con TypeScript (`npm run build` / `tsc -b`), ESLint (`npm run lint`) y verificación manual/visual en navegador en viewports desktop (`>= 1024px`), tablet (`640px–1023px`) y móvil (`< 640px`)  
**Target Platform**: Navegadores web modernos (SPA servida con Vite 8.0.12)  
**Project Type**: Web application (frontend SPA — `services/biopatternsg-ui`)  
**Performance Goals**: Cero layout shift horizontal y transiciones fluidas entre los 4 pasos sin saltos verticales bruscos (`min-h-[250px]`)  
**Constraints**: Cumplimiento estricto de los tokens semánticos de *The Clinical Lens* (cero estilos inline nuevos), preservación intacta de validación Zod / React Hook Form y sincronización obligatoria de `.agents/components/molecules/Stepper.md`  
**Scale/Scope**: 2 archivos fuente principales (`src/modules/dashboard/experiments/CreateExperiment.tsx`, `src/components/molecules/Stepper.tsx`), 1 documento de componente (`.agents/components/molecules/Stepper.md`) y verificación visual de 4 sub-vistas de pasos (`StepGeneralConfig`, `StepModelParameters`, `StepExpertObjects`, `StepSearchConfig`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Estándar | Estado | Evaluación |
| :--- | :---: | :--- |
| **I. Strict Atomic Design Hierarchy** | PASS | `Stepper` permanece como Molécula pura en `src/components/molecules/Stepper.tsx` sin lógica de negocio ni llamadas de red. `CreateExperiment` permanece como vista de módulo en `src/modules/dashboard/experiments/CreateExperiment.tsx`. |
| **II. Continuous Documentation Synchronization** | PASS | Al modificar `src/components/molecules/Stepper.tsx` para añadir protección defensiva contra desbordamiento, se actualizará `.agents/components/molecules/Stepper.md` en la misma tarea (incluyendo alineación de la interfaz `Step`). |
| **III. Pure Domain Modeling** | PASS | No se declaran modelos de dominio inline; se continúa consumiendo `Experiment` y `TranscriptionFactorConfig` desde `src/domain/models/Experiment.ts`. |
| **IV. Mandatory Adapter Pattern** | PASS | Se preservan sin cambios `toExperimentDomain` y `toCreateExperimentPayload` en `src/adapters/experimentAdapter.ts`. |
| **V. Encapsulated Service Layer & Centralized HTTP** | PASS | Todas las operaciones continúan delegadas a `experimentService` sin llamadas directas a `fetch`. |
| **VI. Declarative, Type-Safe Forms (RHF + Zod)** | PASS | Se preserva íntegramente `FormProvider`, `useForm`, `zodResolver(createExperimentSchema)` y la validación por paso existente. |
| **VII. Robust Security & RBAC** | PASS | Las rutas protegidas `/dashboard/experiments/:networkId/create` y `/dashboard/experiments/:networkId/update/:experimentId` permanecen intactas bajo `<ProtectedRoute />`. |
| **Quality Standard #1 (Zero Inline Styles)** | PASS | Todos los ajustes de layout en `CreateExperiment.tsx` y `Stepper.tsx` usarán únicamente clases utilitarias Tailwind y tokens de *The Clinical Lens*. Se mantiene exclusivamente el `style={{ width: ... }}` dinámico preexistente de la barra de progreso en `Stepper.tsx`. |
| **Quality Standard #2 (Safe Class Merging)** | PASS | Se mantiene el uso de `cn(...)` desde `@/lib/utils` para composición condicional de clases en `Stepper.tsx`. |

*Post-Design Re-Check (Phase 1)*: **PASS** — Ninguna violación introducida; no se requiere entrada en Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/008-fix-experiment-wizard-layout/
├── plan.md              # Este archivo (salida de /speckit-plan)
├── research.md          # Salida Fase 0: análisis de causa raíz y decisiones de diseño responsivo
├── data-model.md        # Salida Fase 1: estado del asistente y máquina de transición de pasos
├── quickstart.md        # Salida Fase 1: guía de verificación end-to-end y matriz de viewports
├── contracts/
│   └── ui-contracts.md  # Salida Fase 1: contratos de Stepper y CreateExperiment Wizard
└── tasks.md             # Salida Fase 2 (generado por /speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── molecules/
│       └── Stepper.tsx                                   # Refuerzo responsivo defensivo contra overflow
└── modules/
    └── dashboard/
        └── experiments/
            ├── CreateExperiment.tsx                      # Restauración de tarjeta única, onStepClick, header h1 y footer ghost
            └── createExperiment/
                ├── StepGeneralConfig.tsx                 # Verificación visual (sin cambios funcionales)
                ├── StepModelParameters.tsx               # Verificación visual (sin cambios funcionales)
                ├── StepExpertObjects.tsx                 # Verificación visual (sin cambios funcionales)
                └── StepSearchConfig.tsx                  # Verificación visual (sin cambios funcionales)

.agents/
└── components/
    └── molecules/
        └── Stepper.md                                    # Actualización documental obligatoria (Principio II)
```

**Structure Decision**: Frontend SPA estructurado bajo Atomic Design (`src/components/`) y módulos de dominio (`src/modules/`). Los cambios se concentran exclusivamente en el módulo `experiments` (`CreateExperiment.tsx`) y la molécula compartida `Stepper.tsx` junto con su ficha documental en `.agents/components/molecules/Stepper.md`.

## Complexity Tracking

No hay violaciones a la Constitución que requieran justificación.
