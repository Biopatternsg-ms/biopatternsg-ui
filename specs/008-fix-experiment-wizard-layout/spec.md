# Feature Specification: Corrección de Diseño y Navegación del Asistente de Configuración de Experimentos

**Feature Branch**: `008-fix-experiment-wizard-layout`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "basado en /home/yacson/Proyectos/biopatternsg-ms/SDD/UI/07-fix-experiment-configuration-wizard-layout"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visualizar el Asistente de Configuración Sin Superposición ni Desbordamiento (Priority: P1)

Como investigador clínico que crea o edita un experimento, quiero que el asistente de configuración de 4 pasos (*General Configuration*, *Model Parameters*, *Expert Objects* y *Search Configuration*) se muestre dentro de una única tarjeta centrada con el indicador de progreso horizontal ubicado en la parte superior y el contenido del paso activo debajo, para leer todas las etiquetas, encabezados y campos sin superposición de texto ni desbordamiento visual en cualquier tamaño de pantalla.

**Why this priority**: Actualmente la regresión de diseño provoca que el cuarto paso (*"Search Configuration — Levels & Pubtator"*) se desborde fuera de su contenedor y se superponga directamente sobre el título y subtítulo del formulario activo, degradando críticamente la legibilidad y usabilidad en ambos flujos de creación y edición de experimentos.

**Independent Test**: Se puede probar abriendo las rutas de creación y edición de experimentos en tamaños de pantalla de escritorio (`>= 1024px`), tableta (`640px–1023px`) y móvil (`< 640px`), recorriendo los 4 pasos y verificando que el indicador de progreso permanece completamente contenido dentro de la tarjeta centrada sin desbordamientos ni colisiones de texto.

**Acceptance Scenarios**:

1. **Given** un investigador accede a la vista de creación o edición de un experimento en una pantalla de escritorio (`>= 1024px`), **When** visualiza el asistente de configuración, **Then** el indicador horizontal de los 4 pasos aparece centrado en la parte superior de una única tarjeta contenedora y el contenido del paso activo se muestra debajo, con cero desbordamiento horizontal y cero superposición sobre el encabezado o subtítulo del paso.
2. **Given** el investigador avanza por los cuatro pasos del asistente (*General Configuration*, *Model Parameters*, *Expert Objects* y *Search Configuration*), **When** observa cada paso dentro de la tarjeta, **Then** todos los pasos presentan márgenes, espaciado y alineación de botones consistentes, sin saltos bruscos de altura vertical al cambiar de un paso a otro.
3. **Given** un investigador accede al asistente desde una pantalla de tableta (`640px–1023px`) o móvil (`< 640px`), **When** inspecciona el indicador de progreso horizontal, **Then** las etiquetas de los 4 pasos se ajustan limpiamente dentro de los límites de la tarjeta sin recortarse fuera del contenedor ni invadir otros elementos de la página.

---

### User Story 2 - Navegar Directamente Entre Pasos Mediante el Indicador de Progreso (Priority: P1)

Como investigador clínico que edita un experimento existente o ya guardó la información básica de un experimento nuevo, quiero poder hacer clic directamente en cualquiera de los pasos del indicador de progreso para saltar al paso que necesito modificar, y recibir un aviso claro si intento adelantarme antes de guardar la información básica del paso inicial.

**Why this priority**: La pérdida de navegación directa en el indicador de progreso obliga al investigador a recorrer secuencialmente pasos innecesarios al ajustar parámetros de un experimento ya creado, reduciendo significativamente la eficiencia en flujos iterativos.

**Independent Test**: Se puede probar en modo edición haciendo clic directamente en los pasos 1 a 4 del indicador de progreso y comprobando el cambio inmediato de vista; y en modo creación (sin guardar el Paso 1), haciendo clic en los pasos 2, 3 o 4 y verificando que se bloquea el salto y aparece el mensaje de error informativo.

**Acceptance Scenarios**:

1. **Given** un investigador abre un experimento existente en modo edición, **When** hace clic directamente en cualquiera de los 4 pasos en el indicador de progreso (*General Configuration*, *Model Parameters*, *Expert Objects* o *Search Configuration*), **Then** el asistente navega de inmediato al paso seleccionado.
2. **Given** un investigador está creando un experimento nuevo y aún no ha guardado el Paso 1 (*General Configuration*), **When** hace clic en los pasos 2, 3 o 4 del indicador de progreso, **Then** el sistema impide saltar de paso y muestra un diálogo modal de error con el mensaje `"Basic experiment information must be saved first."`.
3. **Given** un investigador está creando un experimento nuevo y ya guardó exitosamente el Paso 1 (*General Configuration*), **When** hace clic en cualquiera de los 4 pasos del indicador de progreso, **Then** el asistente permite navegar directamente al paso seleccionado.
4. **Given** un investigador se encuentra en cualquiera de los pasos 2, 3 o 4, **When** hace clic en el Paso 1 (*General Configuration*) en el indicador de progreso, **Then** el asistente siempre navega de regreso al Paso 1.

---

### User Story 3 - Mantener Jerarquía Visual Clara y Comportamiento Intacto de Validación (Priority: P2)

Como investigador clínico, quiero que la página del asistente muestre un encabezado principal prominente que distinga claramente si estoy creando o editando un experimento, que el botón `"Previous"` sea legible y armónico incluso cuando está deshabilitado en el primer paso, y que todas las validaciones y el guardado de datos en los 4 pasos continúen funcionando exactamente igual.

**Why this priority**: Restaurar la jerarquía tipográfica del encabezado y la claridad visual de los controles de pie de página devuelve coherencia con el sistema de diseño *The Clinical Lens* y asegura que la corrección visual no introduzca regresiones funcionales en el envío de formularios.

**Independent Test**: Se puede probar abriendo la vista de creación y la vista de edición para verificar el título principal (`"Register New Experiment"` vs. `"Edit Experiment"`), revisando la legibilidad del botón `"Previous"` en el Paso 1 (deshabilitado) y en pasos posteriores (habilitado), e intentando enviar datos inválidos y válidos en los 4 pasos para confirmar que la validación y persistencia operan sin cambios.

**Acceptance Scenarios**:

1. **Given** un investigador abre la ruta de creación de experimento, **When** observa el encabezado de la página, **Then** visualiza un título principal prominente con el texto `"Register New Experiment"`.
2. **Given** un investigador abre la ruta de edición de un experimento existente, **When** observa el encabezado de la página, **Then** visualiza un título principal prominente con el texto `"Edit Experiment"`.
3. **Given** un investigador se encuentra en el Paso 1 del asistente, **When** observa el pie de página del formulario, **Then** el botón `"Previous"` aparece deshabilitado con un estilo limpio y legible acorde a *The Clinical Lens*, sin aspecto deslavado ni pérdida de contraste.
4. **Given** un investigador completa o intenta enviar datos en cualquiera de los 4 pasos del asistente, **When** envía información inválida o válida, **Then** las reglas de validación existentes se aplican y los datos válidos se guardan correctamente sin ninguna regresión funcional.

---

### Edge Cases

- **Cambio rápido de tamaño de ventana (resize)**: Al redimensionar la ventana entre escritorio, tableta y móvil mientras el asistente está abierto en cualquier paso, el indicador de progreso y el contenido del paso deben reajustarse dentro de la tarjeta sin provocar desbordamiento horizontal de la página.
- **Paso con poco contenido vertical frente a paso con contenido extenso**: Al alternar entre pasos con menos campos y pasos más extensos, el área de contenido debe conservar una altura mínima estable para evitar cambios bruscos de tamaño en la tarjeta contenedora.
- **Clic repetido en el paso actualmente activo**: Hacer clic sobre el paso que ya está activo en el indicador de progreso no debe provocar recargas innecesarias, pérdida de datos no guardados ni errores visuales.
- **Reintento tras bloqueo en modo creación**: Si el investigador intenta saltar al Paso 2 antes de guardar el Paso 1, cierra el modal de error `"Basic experiment information must be saved first."`, guarda el Paso 1 y vuelve a hacer clic en los pasos 2–4 en el indicador de progreso, la navegación directa debe quedar habilitada de inmediato sin necesidad de recargar la página.
- **Etiquetas largas en pantallas estrechas**: En dispositivos móviles o tabletas estrechas, las etiquetas de dos líneas del indicador de progreso (como *"Search Configuration — Levels & Pubtator"*) deben ajustarse o envolverse dentro de su propia columna sin superponerse con las columnas vecinas ni salirse de la tarjeta.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El asistente de configuración de experimentos (tanto en creación como en edición) MUST presentarse dentro de una única tarjeta centrada en la pantalla, reemplazando la disposición en dos columnas que provocaba la colisión visual.
- **FR-002**: El indicador horizontal de progreso de 4 pasos (*General Configuration*, *Model Parameters*, *Expert Objects* y *Search Configuration*) MUST ubicarse en la parte superior interna de la tarjeta centrada, ocupando el ancho disponible sin desbordarse fuera de los bordes de la tarjeta ni superponerse sobre el encabezado, subtítulo o campos del paso activo.
- **FR-003**: El área de contenido del paso activo dentro de la tarjeta MUST mantener una altura mínima consistente en los 4 pasos para prevenir saltos verticales bruscos al cambiar entre pasos.
- **FR-004**: El indicador de progreso MUST admitir navegación directa mediante clic en sus pasos siguiendo estas reglas:
  - Hacer clic en el Paso 1 (*General Configuration*) MUST navegar siempre al Paso 1.
  - Hacer clic en los Pasos 2, 3 o 4 MUST navegar directamente al paso seleccionado cuando exista un experimento guardado (en modo edición o tras guardar el Paso 1 en modo creación).
  - Hacer clic en los Pasos 2, 3 o 4 antes de guardar el Paso 1 en modo creación MUST bloquear la navegación y mostrar un diálogo modal de error con el mensaje `"Basic experiment information must be saved first."`.
- **FR-005**: La vista del asistente MUST mostrar un encabezado principal de primer nivel claramente jerarquizado con el texto `"Register New Experiment"` en modo creación y `"Edit Experiment"` en modo edición.
- **FR-006**: El botón `"Previous"` del pie de navegación del asistente MUST presentar un estilo sutil, limpio y legible en estado habilitado y deshabilitado, coherente con los tokens visuales del sistema de diseño *The Clinical Lens*.
- **FR-007**: El indicador de progreso horizontal MUST escalar y adaptarse de forma defensiva en anchos de pantalla de escritorio (`>= 1024px`), tableta (`640px–1023px`) y móvil (`< 640px`), garantizando que las etiquetas de los pasos nunca desborden el contenedor padre.
- **FR-008**: Todas las reglas de validación de formularios, mensajes de error por campo y flujos de guardado existentes en los 4 pasos del asistente MUST permanecer completamente funcionales e inalterados.
- **FR-009**: Si se modifica algún componente compartido del sistema de diseño para corregir el desbordamiento responsivo, su documentación de componente asociada MUST actualizarse en la misma entrega para mantener la sincronización documental del proyecto.

### Key Entities

- **Configuración de Experimento (Experiment Configuration)**: Conjunto de parámetros de un experimento distribuidos en cuatro pasos secuenciales (*General Configuration*, *Model Parameters*, *Expert Objects* y *Search Configuration*), que cuenta con un identificador persistido una vez guardado el paso inicial o al abrirse en modo edición.
- **Paso del Asistente (Wizard Step)**: Etapa numerada dentro del indicador horizontal de progreso con título, descripción breve, estado de selección y regla de accesibilidad directa según si la configuración básica del experimento ya fue guardada.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de las vistas de los 4 pasos del asistente en modo creación y modo edición se renderizan dentro de la tarjeta centrada con 0 píxeles de desbordamiento horizontal y 0 superposiciones de texto en escritorio (`>= 1024px`), tableta (`640px–1023px`) y móvil (`< 640px`).
- **SC-002**: El 100% de los intentos de navegación directa mediante clic en el indicador de progreso responden en una sola interacción cuando el experimento ya existe (modo edición o tras guardar el Paso 1), y el 100% de los intentos de salto previos al guardado inicial son bloqueados con el mensaje `"Basic experiment information must be saved first."`.
- **SC-003**: El 100% de las validaciones de formulario y operaciones de guardado en los 4 pasos completan exitosamente sin regresiones respecto al comportamiento previo a esta corrección.
- **SC-004**: El 100% de los elementos restaurados (título principal de página, alineación de pie de página, legibilidad del botón `"Previous"` deshabilitado y estabilidad vertical entre pasos) cumplen con los estándares visuales de *The Clinical Lens* en verificación visual directa.

## Assumptions

- Las rutas existentes de creación y edición de experimentos en el panel de control no cambian.
- Los contratos de comunicación con el backend, la estructura de los datos del experimento y las reglas de validación de los campos de los 4 pasos quedan fuera del alcance de esta corrección y se preservan sin cambios.
- Las etiquetas visibles de los pasos, títulos de página, botones y mensajes de error se mantienen en inglés (`"Register New Experiment"`, `"Edit Experiment"`, `"Previous"`, `"Basic experiment information must be saved first."`, *"General Configuration"*, *"Model Parameters"*, *"Expert Objects"*, *"Search Configuration"*) por consistencia con el resto de la interfaz de usuario.
