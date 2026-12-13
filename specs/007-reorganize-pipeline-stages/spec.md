# Feature Specification: Reorganización del Pipeline — Separación de Base de Conocimiento e Inferencias

**Feature Branch**: `007-reorganize-pipeline-stages`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "basado en /home/yacson/Proyectos/biopatternsg-ms/SDD/UI/reorganizar_pipeline"

## Clarifications

### Session 2026-12-13

- Q: Cuando un investigador abre "Configure Knowledge Base" por primera vez en un experimento que aún no tiene configuración guardada, ¿qué nivel de restricción debe mostrarse preseleccionado por defecto? → A: `Restricted` preseleccionado por defecto.
- Q: Si un investigador accede directamente a "Configure Knowledge Base" o "Configure Inferences" antes de que se haya completado su etapa prerrequisito, ¿cómo debe comportarse la pantalla? → A: Mostrar la vista en modo bloqueado/solo lectura con un aviso indicando el prerrequisito faltante y el botón de guardado deshabilitado.
- Q: Al pulsar "Save and Complete" en "Configure Knowledge Base", ¿debe mostrarse un diálogo de confirmación antes de guardar la configuración y disparar el descubrimiento automático de roles? → A: Mostrar siempre un diálogo de confirmación antes de guardar (consistente con las demás pantallas manuales).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configurar el Nivel de Restricción de la Base de Conocimiento de Forma Independiente (Priority: P1)

Como investigador clínico, después de completar la actualización de objetos biológicos alineados en un experimento, quiero acceder a una pantalla dedicada de **"Configure Knowledge Base"** para definir el nivel de restricción (*Very Restricted* o *Restricted*) de la base de conocimiento, de modo que pueda controlar el rigor del descubrimiento automático de roles biológicos sin mezclar esta decisión con los parámetros de inferencia de rutas.

**Why this priority**: Separar la configuración de la base de conocimiento de la configuración de inferencias es el cambio estructural central del nuevo pipeline. Sin esta etapa independiente, el flujo de construcción de la base de conocimiento no puede iniciarse ni desbloquear el descubrimiento y la verificación de roles biológicos.

**Independent Test**: Se puede probar de forma independiente abriendo un experimento cuya actualización de objetos alineados esté completada, navegando a "Configure Knowledge Base", seleccionando un nivel de restricción, guardando y verificando que se muestra la confirmación, se redirige al monitor de ejecución y la configuración queda persistida al volver a abrir la vista.

**Acceptance Scenarios**:

1. **Given** un experimento con la etapa de actualización de objetos alineados completada, **When** el investigador accede a "Configure Knowledge Base", **Then** visualiza la tarjeta de selección de nivel de restricción (*Very Restricted* / *Restricted*) con el diseño actual de *The Clinical Lens* y un aviso informativo que explica que al guardar se ejecutará el descubrimiento automático de roles ("Find Biological Roles (MeSH)") antes de pasar a "Verify Biological Roles".
2. **Given** el investigador ha seleccionado un nivel de restricción válido en "Configure Knowledge Base", **When** pulsa "Save and Complete" y confirma en el diálogo de confirmación, **Then** el sistema guarda la configuración de restricción, limpia de forma *best-effort* los resultados de rutas inferidas obsoletos, muestra un modal de confirmación de éxito y redirige al monitor de ejecución del experimento.
3. **Given** un experimento que ya tiene un nivel de restricción guardado, **When** el investigador reabre "Configure Knowledge Base", **Then** la pantalla precarga y muestra seleccionado el nivel de restricción actualmente vigente.
4. **Given** un experimento cuya etapa de actualización de objetos alineados aún no está completada, **When** el investigador intenta acceder o completar "Configure Knowledge Base", **Then** el sistema impide completar la configuración y comunica claramente que falta completar el prerrequisito.

---

### User Story 2 - Verificar y Confirmar Roles Biológicos con Trazabilidad de MeSH (Priority: P1)

Como investigador clínico, una vez finalizado el descubrimiento automático de roles biológicos, quiero revisar en la pantalla **"Verify Biological Roles"** tanto los roles descubiertos automáticamente por MeSH como los roles editables confirmados por mí, y poder restablecer mis selecciones a los valores originales de MeSH en cualquier momento, para garantizar rigor científico y trazabilidad completa en cada objeto biológico.

**Why this priority**: La verificación manual de roles es el puente crítico entre la construcción de la base de conocimiento y las inferencias. Mantener visibles e inmutables los roles originales de MeSH mientras se editan los roles confirmados evita pérdida de información y permite auditar las decisiones del investigador.

**Independent Test**: Se puede probar abriendo "Verify Biological Roles" en un experimento con objetos biológicos procesados, verificando que se muestran por separado las columnas "MESH ROLES" (solo lectura) y "CONFIRMED ROLES" (editable), editando chips de roles, guardando con "Confirm & Save Roles" y probando la acción de restablecimiento a MeSH.

**Acceptance Scenarios**:

1. **Given** un experimento con el descubrimiento automático de roles completado, **When** el investigador abre "Verify Biological Roles", **Then** el encabezado muestra el modo de restricción activo proveniente de la configuración de la base de conocimiento y la tabla presenta cada objeto biológico con dos columnas diferenciadas: **"MESH ROLES"** (solo lectura) y **"CONFIRMED ROLES"** (chips editables).
2. **Given** el investigador modifica los roles seleccionados en la columna **"CONFIRMED ROLES"** de uno o más objetos biológicos, **When** pulsa "Confirm & Save Roles", **Then** el sistema persiste los roles confirmados sin alterar los valores originales de **"MESH ROLES"** y marca la verificación como completada.
3. **Given** el investigador ha modificado previamente los roles confirmados de los objetos biológicos, **When** ejecuta la acción de restablecer roles a MeSH, **Then** los roles confirmados vuelven a coincidir con los roles automáticos de MeSH manteniendo intacta la trazabilidad de la columna **"MESH ROLES"**.

---

### User Story 3 - Configurar Parámetros de Inferencia Sin Alterar Roles Biológicos Verificados (Priority: P1)

Como investigador clínico, una vez verificados los roles biológicos del experimento, quiero configurar exclusivamente los parámetros de búsqueda de rutas y las reglas de inferencia en **"Configure Inferences"** para iterar rápidamente sobre distintas estrategias de inferencia sin perder ni tener que volver a verificar los roles biológicos ya confirmados.

**Why this priority**: Permite iterar sobre hipótesis de inferencia (profundidad máxima, resumen de base de conocimiento y reglas de inicio, intermedio y fin) sin reiniciar etapas costosas de la base de conocimiento, resolviendo el acoplamiento que motivó la reorganización del pipeline.

**Independent Test**: Se puede probar abriendo "Configure Inferences" en un experimento con "Verify Biological Roles" completado, ajustando parámetros de búsqueda o reglas, guardando con "Save and Complete" y comprobando que solo la etapa de inferencia de rutas vuelve a estado pendiente mientras los roles biológicos confirmados y su estado completado permanecen intactos.

**Acceptance Scenarios**:

1. **Given** un experimento con la etapa "Verify Biological Roles" completada, **When** el investigador abre "Configure Inferences", **Then** visualiza únicamente la configuración de parámetros de búsqueda de rutas (*Summarize KB* y *Effective Maximum Depth*) y las tres tarjetas de reglas de inferencia (*Start*, *Intermediate*, *End*), sin mostrar la tarjeta de *Restriction Level*.
2. **Given** el investigador configura o modifica parámetros de búsqueda y reglas en "Configure Inferences", **When** pulsa "Save and Complete", **Then** el sistema guarda únicamente los parámetros y reglas de inferencia, limpia de forma *best-effort* las rutas inferidas previas y reinicia exclusivamente la etapa "Infer Biological Pathways" a estado pendiente, sin reiniciar "Verify Biological Roles" ni disparar nuevamente "Find Biological Roles".
3. **Given** un experimento cuya etapa "Verify Biological Roles" aún no está completada, **When** el investigador intenta acceder o completar "Configure Inferences", **Then** el sistema bloquea la finalización indicando que primero debe completarse la verificación de roles biológicos.

---

### User Story 4 - Visualizar el Nuevo Orden y Agrupación de Etapas en el Monitor de Ejecución (Priority: P2)

Como investigador clínico que supervisa el progreso de un experimento, quiero ver en el monitor de ejecución las etapas reorganizadas en dos grupos claros (**"Build Knowledge Bases"** e **"Inferences"**), con etiquetas precisas e indicadores visuales consistentes en los pasos manuales, para comprender de un vistazo en qué fase está el experimento y qué acción manual debo realizar a continuación.

**Why this priority**: El monitor de ejecución es el punto central de navegación y seguimiento del pipeline; reflejar la nueva estructura y nombres de etapas garantiza que el investigador siga el flujo correcto sin confusión.

**Independent Test**: Se puede probar abriendo el monitor de ejecución de un experimento y verificando que las etapas aparecen agrupadas bajo "Build Knowledge Bases" (hasta "Verify Biological Roles", incluyendo "Configure Knowledge Base" y "Find Biological Roles") e "Inferences" ("Configure Inferences", "Select Closing Objects" e "Infer Biological Pathways"), con el ícono de engrane azul y enlace directo en los pasos manuales.

**Acceptance Scenarios**:

1. **Given** el investigador abre el monitor de ejecución de un experimento, **When** inspecciona el grupo **"Build Knowledge Bases"**, **Then** visualiza todas las etapas de construcción de la base de conocimiento hasta **"Verify Biological Roles"**, incluyendo **"Configure Knowledge Base"** y **"Find Biological Roles"** en orden secuencial.
2. **Given** el investigador inspecciona el grupo **"Inferences"** en el monitor de ejecución, **When** revisa sus etapas, **Then** visualiza únicamente **"Configure Inferences"**, **"Select Closing Objects"** e **"Infer Biological Pathways"**.
3. **Given** el monitor de ejecución muestra los pasos manuales **"Configure Knowledge Base"** y **"Verify Biological Roles"**, **When** el investigador los observa o hace clic sobre ellos, **Then** ambos muestran el indicador visual de paso manual (ícono de engrane azul) y navegan a sus respectivas pantallas de configuración/verificación.

---

### Edge Cases

- **Limpieza *best-effort* sin rutas previas o con fallo no crítico**: Al guardar en "Configure Knowledge Base" o en "Configure Inferences", si no existen rutas inferidas previas o si la limpieza de rutas obsoletas falla, el guardado principal, el modal de confirmación y la redirección al monitor de ejecución deben completarse normalmente sin bloquear al usuario.
- **Experimento sin configuración previa de base de conocimiento**: Al abrir "Configure Knowledge Base" por primera vez (cuando aún no existe configuración guardada), la vista debe inicializarse sin errores con el nivel `Restricted` preseleccionado por defecto.
- **Objeto biológico sin roles sugeridos por MeSH**: Si algún objeto biológico no tiene roles automáticos en "MESH ROLES", la columna de solo lectura debe reflejar el estado vacío claramente mientras permite al investigador asignar o confirmar roles en "CONFIRMED ROLES".
- **Reconfiguración posterior de la Base de Conocimiento**: Si el investigador regresa a "Configure Knowledge Base" y guarda un nuevo nivel de restricción después de haber verificado roles previamente, la pantalla debe haber advertido previamente que se volverá a disparar el descubrimiento automático de roles ("Find Biological Roles (MeSH)") antes de verificar roles nuevamente, y limpiar rutas inferidas obsoletas.
- **Múltiples iteraciones en "Configure Inferences"**: Guardar cambios repetidamente en "Configure Inferences" nunca debe sobrescribir, vaciar ni marcar como pendiente la verificación de roles biológicos ya confirmada.
- **Acceso directo por enlace a vistas sin prerrequisito cumplido**: Si un investigador navega directamente a "Configure Knowledge Base" o "Configure Inferences" sin haber completado su etapa prerrequisito correspondiente, la pantalla debe mostrarse en modo bloqueado/solo lectura con un aviso visible indicando el prerrequisito faltante y el botón "Save and Complete" deshabilitado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST proveer una pantalla independiente **"Configure Knowledge Base"** accesible desde el monitor de ejecución para consultar y guardar el nivel de restricción de la base de conocimiento (*Very Restricted* o *Restricted*) de un experimento, mostrando `Restricted` preseleccionado por defecto cuando el experimento aún no tenga una configuración guardada.
- **FR-002**: El sistema MUST exigir como prerrequisito para "Configure Knowledge Base" que la etapa de actualización de objetos alineados esté completada; si el prerrequisito no se cumple, la pantalla MUST mostrarse en modo bloqueado/solo lectura con un aviso del prerrequisito faltante y el botón "Save and Complete" deshabilitado.
- **FR-003**: La pantalla "Configure Knowledge Base" MUST mostrar un aviso informativo indicando que al guardar se disparará el descubrimiento automático de roles biológicos ("Find Biological Roles (MeSH)") antes de continuar a "Verify Biological Roles".
- **FR-004**: Al pulsar "Save and Complete" en "Configure Knowledge Base", el sistema MUST mostrar un diálogo de confirmación previo y, una vez confirmado por el investigador, guardar el nivel de restricción seleccionado, intentar limpiar las rutas inferidas previas de forma *best-effort*, mostrar un modal de confirmación de éxito y redirigir al monitor de ejecución.
- **FR-005**: La pantalla de verificación de objetos biológicos MUST presentarse al usuario bajo la etiqueta visible **"Verify Biological Roles"** y mostrar en su encabezado el nivel de restricción activo proveniente de la configuración de la base de conocimiento.
- **FR-006**: La pantalla "Verify Biological Roles" MUST mostrar por separado para cada objeto biológico los roles descubiertos automáticamente (**"MESH ROLES"**, solo lectura) y los roles curados por el usuario (**"CONFIRMED ROLES"**, editables mediante chips).
- **FR-007**: Los usuarios MUST poder confirmar y guardar sus selecciones de roles confirmados mediante "Confirm & Save Roles", así como restablecer todos los roles confirmados a los roles automáticos originales de MeSH sin perder la visualización de "MESH ROLES".
- **FR-008**: La pantalla **"Configure Inferences"** MUST exigir como prerrequisito que la etapa "Verify Biological Roles" esté completada (en lugar de la etapa de actualización de objetos alineados); si el prerrequisito no se cumple, la pantalla MUST mostrarse en modo bloqueado/solo lectura con un aviso del prerrequisito faltante y el botón "Save and Complete" deshabilitado.
- **FR-009**: La pantalla "Configure Inferences" MUST remover la selección de *Restriction Level* y conservar únicamente los parámetros de búsqueda de rutas (*Summarize KB* y *Effective Maximum Depth*) junto con las tres secciones de reglas de inferencia (*Start*, *Intermediate* y *End*).
- **FR-010**: Al ejecutar "Save and Complete" en "Configure Inferences", el sistema MUST guardar la configuración de inferencia sin incluir nivel de restricción, intentar limpiar las rutas inferidas previas de forma *best-effort* y reiniciar exclusivamente la etapa "Infer Biological Pathways" a estado pendiente, sin modificar ni reiniciar "Verify Biological Roles" ni disparar "Find Biological Roles".
- **FR-011**: El monitor de ejecución del experimento MUST agrupar bajo **"Build Knowledge Bases"** todas las etapas hasta "Verify Biological Roles", incluyendo explícitamente "Configure Knowledge Base" y "Find Biological Roles".
- **FR-012**: El monitor de ejecución del experimento MUST agrupar bajo **"Inferences"** únicamente las etapas "Configure Inferences", "Select Closing Objects" e "Infer Biological Pathways".
- **FR-013**: El monitor de ejecución MUST identificar "Configure Knowledge Base" y "Verify Biological Roles" como pasos manuales mediante el indicador visual de engrane azul y proveer navegación directa a sus respectivas vistas.
- **FR-014**: Todas las vistas creadas o modificadas MUST conservar íntegramente el sistema de diseño actual (*The Clinical Lens*) y las propuestas visuales aprobadas, sin introducir regresiones visuales ni cambios de estilo no solicitados.

### Key Entities

- **Configuración de Base de Conocimiento (Knowledge Base Configuration)**: Parámetro asociado a un experimento que define el nivel de restricción (*Very Restricted* o *Restricted*) aplicado para la construcción de la base de conocimiento y el descubrimiento automático de roles biológicos.
- **Objeto Biológico (Biological Object)**: Entidad biológica perteneciente a un experimento que mantiene dos conjuntos diferenciados de roles: los roles automáticos detectados por MeSH (*MeSH Roles*, inmutables desde la interfaz) y los roles confirmados por el investigador (*Confirmed Roles*, editables y restablecibles).
- **Configuración de Inferencias (Inference Configuration)**: Conjunto de parámetros de búsqueda de rutas (*Summarize KB*, *Effective Maximum Depth*) y reglas de inferencia divididas en tres grupos (*Start*, *Intermediate*, *End*), totalmente desacoplado del nivel de restricción de la base de conocimiento.
- **Etapa y Grupo de Pipeline (Pipeline Stage & Stage Group)**: Unidad de progreso dentro del monitor de ejecución con nombre visible, tipo (automática o manual), estado de ejecución, prerrequisito y pertenencia a uno de los dos grupos principales ("Build Knowledge Bases" o "Inferences").

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Los investigadores pueden completar de principio a fin las tres etapas manuales reorganizadas ("Configure Knowledge Base", "Verify Biological Roles" y "Configure Inferences") en orden secuencial, con un 100% de cumplimiento en la validación de prerrequisitos entre etapas.
- **SC-002**: El 100% de los guardados realizados en "Configure Inferences" preservan intactos los roles biológicos confirmados previamente y mantienen completada la etapa "Verify Biological Roles", reduciendo a cero los reinicios innecesarios de verificación de roles al iterar sobre reglas de inferencia.
- **SC-003**: En "Verify Biological Roles", el 100% de los objetos biológicos presentan de forma diferenciada sus roles automáticos de MeSH (solo lectura) y sus roles confirmados (editables), permitiendo restablecer a los valores originales de MeSH en una sola acción con 0% de pérdida de trazabilidad.
- **SC-004**: El monitor de ejecución refleja el 100% de las etapas bajo su grupo correspondiente ("Build Knowledge Bases" vs. "Inferences") y ofrece navegación directa con indicador visual de engrane azul en todos los pasos manuales reorganizados.
- **SC-005**: Todas las vistas afectadas mantienen un 100% de fidelidad visual respecto al sistema de diseño *The Clinical Lens* y las propuestas aprobadas, con cero defectos de presentación o accesibilidad introducidos por la reorganización.

## Assumptions

- Los servicios de respaldo necesarios para almacenar y recuperar la configuración de la base de conocimiento, gestionar objetos biológicos con roles MeSH y confirmados, restablecer roles a MeSH, guardar configuraciones de inferencia sin nivel de restricción y limpiar rutas inferidas ya existen o se despliegan en coordinación según ADR-001.
- El control de acceso y roles de usuario vigentes para las pantallas de experimentos del dashboard se mantienen sin cambios para la nueva vista "Configure Knowledge Base" y las vistas actualizadas.
- La pantalla de selección de objetos de cierre ("Select Closing Objects") y la visualización de resultados de rutas inferidas no requieren cambios funcionales más allá de su ubicación en el grupo "Inferences" del monitor de ejecución.
- La limpieza de rutas inferidas previas al guardar configuraciones se ejecuta como operación *best-effort* porque un experimento recién configurado puede no tener aún rutas inferidas almacenadas.
- Las etiquetas visibles de las etapas, botones y columnas de la interfaz se mantienen en inglés consistente con el resto de la aplicación (*Configure Knowledge Base*, *Find Biological Roles*, *Verify Biological Roles*, *Build Knowledge Bases*, *Inferences*, *MESH ROLES*, *CONFIRMED ROLES*, *Save and Complete*, *Confirm & Save Roles*).
