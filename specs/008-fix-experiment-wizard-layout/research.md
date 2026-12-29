# Research & Technical Decisions: Corrección de Diseño y Navegación del Asistente de Configuración de Experimentos

**Feature**: `008-fix-experiment-wizard-layout`  
**Date**: 2026-12-29

## 1. Análisis de Causa Raíz de la Regresión (Commit `9f5748f`)

- **Decision**: Restaurar la estructura de tarjeta única centrada (`flex justify-center` + `w-full max-w-3xl glass-panel p-8 rounded-2xl border border-outline-variant/15 shadow-xl relative overflow-hidden`) original previa al commit `9f5748f`, conservando el envoltorio `<FormProvider {...methods}>` y la lógica de validación Zod introducidos en dicho commit.
- **Rationale**: Al inspeccionar `git show 9f5748f~1:src/modules/dashboard/experiments/CreateExperiment.tsx` frente a la versión actual, se confirmó que la migración a React Hook Form + Zod reemplazó accidentalmente la tarjeta centrada por una grilla de 2 columnas (`grid-cols-1 lg:grid-cols-12`) con `<Stepper />` horizontal encerrado en un panel estrecho de `lg:col-span-4`. Dado que `Stepper.tsx` renderiza 4 pasos horizontales con etiquetas `w-32` (`128px`, total `>= 512px`), el Paso 4 (*"Search Configuration — Levels & Pubtator"*) desborda el panel izquierdo y colisiona directamente sobre el encabezado de la tarjeta derecha.
- **Alternatives considered**:
  - *Convertir `Stepper` a orientación vertical dentro de `lg:col-span-4`*: Rechazado porque rompe la propuesta visual original del asistente en *The Clinical Lens*, introduce complejidad innecesaria en un componente molécula compartido y contradice el requerimiento explícito de restaurar la tarjeta única centrada.
  - *Añadir `overflow-x-auto` al panel `lg:col-span-4`*: Rechazado porque oculta el Paso 4 tras scroll horizontal y degrada la UX en escritorio.

## 2. Restauración de Navegación Interactiva (`onStepClick`)

- **Decision**: Re-conectar la prop `onStepClick` de `<Stepper />` en `CreateExperiment.tsx` con la regla exacta previa a la regresión:
  - Si `index === 0`: ejecutar `setCurrentStep(0)` incondicionalmente.
  - Si `index > 0` y `experiment?.id` existe: ejecutar `setCurrentStep(index)`.
  - Si `index > 0` y no existe `experiment?.id`: establecer `errorMessage` en `"Basic experiment information must be saved first."` y abrir `ErrorModal` (`setErrorModalOpen(true)`).
- **Rationale**: Permite navegación rápida en modo edición y tras completar el Paso 0 en modo creación, a la vez que impide llegar a pasos que dependen de un `experiment.id` persistido en backend antes de crear el registro inicial.
- **Alternatives considered**:
  - *Deshabilitar botones de pasos 1–3 visualmente sin modal*: Rechazado porque el requerimiento y el flujo previo exigen retroalimentación explícita mediante `ErrorModal` con el mensaje `"Basic experiment information must be saved first."`.

## 3. Escalado Responsivo Defensivo en `Stepper.tsx`

- **Decision**: Refactorizar las columnas de pasos en `src/components/molecules/Stepper.tsx` reemplazando el ancho fijo `w-32` del contenedor de etiquetas por columnas flexibles defensivas (`flex-1 min-w-0 px-1` en el contenedor del paso y `w-full max-w-[8rem] break-words` en el contenedor de etiquetas `hidden sm:block min-h-[3.5rem]`), sin añadir ningún estilo inline nuevo.
- **Rationale**:
  - Se comprobó mediante `grep -rn "Stepper" src/` que `CreateExperiment.tsx` es el único consumidor actual del componente `<Stepper />`.
  - En viewports de tableta estrecha (`640px`–`767px`), incluso dentro de la tarjeta única `max-w-3xl` con `p-8` y `px-4 sm:px-8`, 4 bloques rígidos `w-32` (`512px`) pueden acercarse o exceder el ancho interior disponible si existe sidebar o padding del layout del dashboard.
  - Con `flex-1 min-w-0` + `w-full max-w-[8rem]`, en escritorio (`>= 768px`) mantiene el ancho visual de `8rem` (`128px`) por paso y en contenedores más estrechos se contrae limpiamente envolviendo texto sin desbordamiento.
  - Cumple estrictamente el Estándar de Calidad #1 (cero estilos inline nuevos) y dispara la actualización de `.agents/components/molecules/Stepper.md` (Principio II), donde además se corregirá la propiedad obsoleta `id` en la tabla de la interfaz `Step`.
- **Alternatives considered**:
  - *No modificar `Stepper.tsx` y confiar solo en `max-w-3xl`*: Rechazado porque en tabletas estrechas (`640px`) 4 columnas fijas `w-32` aún presentan riesgo de colisión horizontal.

## 4. Restauración de Encabezado, Altura Mínima y Botón `Previous`

- **Decision**:
  - Restaurar el encabezado principal de página a `<h1 className="font-headline text-3xl font-black text-on-surface tracking-tighter">` mostrando `"Edit Experiment"` en modo edición y `"Register New Experiment"` en modo creación.
  - Envolver `{renderStepContent()}` en `<div className="min-h-[250px]">` para evitar saltos bruscos de altura al alternar entre pasos.
  - Restaurar `variant="ghost"` en el botón `"Previous"` manteniendo `disabled={currentStep === 0 || isSubmitting}`.
  - Conservar el texto del botón final (`isEditMode ? "Save Changes" : "Create Experiment"`), la lógica `handleNext` con `methods.trigger(...)` y los modales `SuccessModal` / `ErrorModal` existentes.
- **Rationale**: Recupera la jerarquía visual y legibilidad exacta bajo los tokens de *The Clinical Lens* sin alterar el contrato de envío ni la validación Zod implementada en `REQ-UI-ARCH-05`.
- **Alternatives considered**:
  - *Mantener `variant="outline"` en `"Previous"`*: Rechazado porque su estado deshabilitado produce apariencia deslavada sobre `glass-panel`, identificada explícitamente como regresión en `REQ-UI-BUG-07`.
