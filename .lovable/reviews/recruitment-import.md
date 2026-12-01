# Validación de importación de vacantes

Regla: las vacantes diligenciadas deben reconocer las áreas y subáreas registradas; una subárea no debe asignarse silenciosamente a otra área.

| Punto revisado | Resultado |
| --- | --- |
| Plantilla descargada en OSH Recruitment | Código leído: escribe los mismos diez campos que consume la importación. Sin cambio. |
| Selección y validación del archivo | Código leído y ejecutado con sesión y archivo adjunto: ahora espera la recarga de áreas, subáreas y responsables. |
| Resolución de subárea | Código leído, probado y ejecutado: Housekeeping reconoce Comfort & Housekeeping; Tecnología en Operaciones sigue rechazada hasta la decisión del usuario. |
| Vista previa y botón Importar | Código leído y pantalla comprobada: nueve filas válidas; conserva cargo y área en la fila rechazada. |
| Confirmación de importación | Código leído: solo envía payloads validados, mantiene creador y actualiza las listas; no se ejecutó para no registrar vacantes sin solicitud. |
| Formulario manual de RRHH | Código leído: usa identificadores de catálogo y limpia subárea al cambiar área. Sin cambio. |
| Solicitud desde áreas | Código leído: usa el mismo formulario con subáreas filtradas, área asignada y solicitud pendiente. Sin cambio. |
| Listado y detalle de vacantes | Código leído: muestran nombres a partir de los identificadores registrados. Sin cambio. |
| Tablas y funciones de Recruitment | Migraciones leídas: referencias a catálogos, códigos automáticos, aprobación protegida; la sincronización de Selección y Desarrollo solo vincula candidatos por ID de vacante y no interpreta nombres de áreas. Sin cambio. |

La búsqueda de escritores de vacantes en pantallas y funciones no encontró otro importador de vacantes. No se modificaron registros existentes, permisos, aprobaciones ni la organización registrada.

Verificación: seis pruebas aprobadas, pantalla con archivo real muestra nueve válidas y una fila pendiente de corrección, compilación automática sin errores.