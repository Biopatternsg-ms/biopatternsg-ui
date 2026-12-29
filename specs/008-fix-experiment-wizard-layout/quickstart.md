# Quickstart Validation Guide: Corrección de Diseño y Navegación del Asistente de Configuración de Experimentos

**Feature**: `008-fix-experiment-wizard-layout`  
**References**: [spec.md](spec.md) | [data-model.md](data-model.md) | [contracts/ui-contracts.md](contracts/ui-contracts.md)

## 1. Prerequisites

- Ubicarse en el directorio del servicio:
  ```bash
  cd /home/yacson/Proyectos/biopatternsg-ms/services/biopatternsg-ui
  ```
- Dependencias instaladas (`node_modules` presente) y acceso al entorno local de desarrollo (`npm run dev`).

## 2. Static Quality Gates

Ejecutar verificación de compilación TypeScript + bundle Vite y linting:

```bash
npm run build
npm run lint
```

**Expected Outcome**: Ambos comandos terminan con código `0` y cero errores.

## 3. Visual & Interactive Verification Scenarios

Iniciar el servidor de desarrollo (`npm run dev`) y verificar las dos rutas afectadas:
- **Create**: `/dashboard/experiments/:networkId/create`
- **Edit**: `/dashboard/experiments/:networkId/update/:experimentId`

### Scenario A — Layout Centrado y Cero Desbordamiento (US1)
1. Abrir la ruta **Create** y la ruta **Edit** en los siguientes anchos de viewport (DevTools Responsive Mode):
   - Desktop: `>= 1024px` (ej. `1280×800`)
   - Tablet: `640px–1023px` (ej. `768×1024` y `640×900`)
   - Mobile: `< 640px` (ej. `375×812`)
2. Verificar en los 4 pasos (*General Configuration*, *Model Parameters*, *Expert Objects*, *Search Configuration*):
   - Existe una sola tarjeta centrada (`glass-panel`) con el `<Stepper />` arriba y el formulario debajo.
   - El Paso 4 (*"Search Configuration — Levels & Pubtator"*) permanece 100% dentro de los bordes de la tarjeta sin colisionar con el título ni subtítulo del paso activo.
   - No aparece scroll horizontal inesperado ni saltos bruscos de altura al cambiar entre pasos.

### Scenario B — Navegación Directa en `<Stepper />` (US2)
1. En **Create** (antes de guardar el Paso 1):
   - Hacer clic en los pasos 2, 3 y 4 del `<Stepper />`.
   - **Expected**: Se bloquea la navegación y se abre `ErrorModal` con el mensaje `"Basic experiment information must be saved first."`.
2. Guardar exitosamente el Paso 1 (*General Configuration*):
   - Hacer clic directamente en los pasos 2, 3, 4 y de vuelta al paso 1 en el `<Stepper />`.
   - **Expected**: Cada clic navega de inmediato al paso seleccionado.
3. En **Edit** (experimento existente):
   - Hacer clic directamente en cualquiera de los 4 pasos en el `<Stepper />`.
   - **Expected**: Navegación inmediata a cualquier paso sin bloqueos.

### Scenario C — Encabezado, Botón `Previous` y Validación Zod (US3)
1. Verificar el título `<h1>` principal:
   - En **Create**: `"Register New Experiment"`
   - En **Edit**: `"Edit Experiment"`
2. En el Paso 1, verificar que el botón `"Previous"` está deshabilitado con estilo sutil y legible (`ghost`) sobre la tarjeta.
3. Intentar avanzar con campos requeridos vacíos o inválidos en los pasos 1, 2 y 4.
   - **Expected**: Se muestran los errores inline de Zod y se impide el avance hasta corregir los datos; al ingresar datos válidos, el guardado completa normalmente.

### Scenario D — Sincronización Documental (Constitution Principle II)
1. Verificar que `.agents/components/molecules/Stepper.md` está actualizado y coincide con las props y comportamiento responsivo de `src/components/molecules/Stepper.tsx`.
