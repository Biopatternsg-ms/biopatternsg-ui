# UI Component & Route Contracts: Experiment Configuration Wizard

**Feature**: `008-fix-experiment-wizard-layout`  
**Date**: 2026-12-29

## 1. Affected Routes Contract

| Route | Mode | Page Heading (`<h1>`) | Initial `experiment?.id` | Direct Stepper Jump (`1..3`) |
| :--- | :--- | :--- | :--- | :--- |
| `/dashboard/experiments/:networkId/create` | Create | `"Register New Experiment"` | `undefined` hasta guardar Paso 0 | Bloqueado con `ErrorModal` antes de guardar Paso 0; habilitado después de guardar Paso 0 |
| `/dashboard/experiments/:networkId/update/:experimentId` | Edit | `"Edit Experiment"` | Presente tras carga inicial | Habilitado para pasos `0..3` |

## 2. `CreateExperiment` Wizard Layout Contract

- **Outer Wrapper**: `<FormProvider {...methods}>` envolviendo `Breadcrumb`, Page Header, Glass Card Container, `SuccessModal` y `ErrorModal`.
- **Page Header**:
  - Heading `<h1>` con tipografía de encabezado principal (`font-headline text-3xl font-black text-on-surface tracking-tighter`).
  - Subtítulo descriptivo con `text-on-surface-variant font-body text-sm leading-relaxed`.
- **Wizard Container**:
  - Centrado horizontalmente (`flex justify-center`) con una única tarjeta de ancho acotado (`w-full max-w-3xl glass-panel p-8 rounded-2xl border border-outline-variant/15 shadow-xl relative overflow-hidden`).
  - Sección superior interna para `<Stepper />` con margen inferior y padding horizontal (`mb-12 mt-4 px-4 sm:px-8`).
  - Sección central de contenido con altura mínima estable (`min-h-[250px]`) renderizando `{renderStepContent()}`.
  - Pie de tarjeta (`mt-10 pt-6 border-t border-outline-variant/10 flex justify-between items-center`) con:
    - Botón `"Previous"` usando `variant="ghost"`, deshabilitado cuando `currentStep === 0 || isSubmitting`.
    - Botón de avance/guardado usando `variant="primary"`, deshabilitado cuando `isSubmitting`.

## 3. `Stepper` Molecule Contract (`src/components/molecules/Stepper.tsx`)

### Props

```ts
export interface Step {
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
  onStepClick?: (index: number) => void;
}
```

### Responsive Overflow Contract

- El componente MUST ocupar `w-full` sin desbordar jamás el ancho de su contenedor padre.
- Cada columna de paso MUST participar en distribución flexible con contracción segura (`flex-1 min-w-0 px-1`) y limitar el bloque de texto con `w-full max-w-[8rem] break-words` (en lugar de un ancho rígido `w-32` sin contracción).
- En viewports `< 640px` (móvil), las etiquetas permanecen ocultas (`hidden sm:block`) mostrando los círculos numerados alineados con 0 overflow.
- En viewports `>= 640px` (tableta y escritorio), los 4 títulos y descripciones se muestran sin solaparse entre sí ni salirse de la tarjeta.
- El atributo `style` queda restringido exclusivamente al cálculo dinámico del ancho de la barra de progreso (`style={{ width: `${progressPercent}%` }}`).

## 4. Documentation Synchronization Contract (Constitution Principle II)

- `.agents/components/molecules/Stepper.md` MUST reflejar:
  - La interfaz real `Step` (`title`, `description?`, eliminando la referencia obsoleta a `id`).
  - El comportamiento responsivo defensivo contra desbordamiento horizontal en contenedores estrechos.
