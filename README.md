# Alpha Clínica Veterinaria
Demo pública en [GitHub Pages](https://reynosoch.github.io/viral-vet/). Prototipo comercial no oficial en español. Todos los pacientes, familias, citas, fechas e historiales son ficticios. La fotografía es ilustrativa. El sitio funciona sin servidor de datos, sin formularios externos y sin conexión a WhatsApp.

## Probar la demo
1. En Inicio, selecciona Solicitar una cita y elige un paciente, servicio y horario de ejemplo.
2. En Recepción, confirma o cancela la solicitud.
3. En Pacientes, selecciona el expediente para ver el estado de la cita.
4. En Vacunación, abre la vista previa de WhatsApp y simula un recordatorio.

Los cambios se guardan en la sesión de la pestaña y sobreviven a una recarga. En navegadores con almacenamiento desactivado se conservan en memoria.

## Compilar y publicar
Usa Node.js 18 o posterior. Ejecuta `npm run build` y sirve la carpeta `docs` con un servidor estático. GitHub Pages publica desde `main /docs`. Los archivos de trabajo están en `site`.

## Portada, historia y ubicación

La identidad visual conserva el avatar de referencia y la paleta de azules de Alpha. Los iconos SVG comparten trazo y color con sus controles. Los carruseles de historia y reputación se pueden recorrer con gestos, botones, indicadores o teclado. Cada referencia enlaza su fuente. El corte histórico de reputación incluye la fecha y el directorio que lo publicó.

El plano de Ocampo 806 se sirve como un recurso local. Contiene geometría real de OpenStreetMap, atribución y un pin en 28.6387614, −106.0849550. El botón **Cómo llegar** abre Google Maps con ese destino y deja al visitante elegir el origen.

La [documentación de fuentes y permisos](FUENTES.md) recoge el origen del avatar, la fotografía ilustrativa de portada, la cartografía, las publicaciones y las reseñas. Las publicaciones externas quedan enlazadas cuando su material fotográfico carece de autorización comprobada.

## Interacción y accesibilidad

Los horarios son opciones de selección única accesibles con teclado. La interfaz muestra confirmaciones visuales y respeta la preferencia de movimiento reducido. Los dispositivos compatibles pueden vibrar al seleccionar un horario, registrar, confirmar o reprogramar una cita, completar una consulta o simular un recordatorio. La demo funciona con la vibración desactivada o ausente.

Las imágenes reservan su espacio durante la carga. Las vistas del panel utilizan datos locales, con indicadores de carga únicamente mientras haya recursos pendientes.

## Agenda de recepción (demo)
- Calendario mensual/semanal, fecha seleccionable, lista de citas, navegación y filtros por paciente/familia, servicio y estado.
- Bloqueo de horarios ocupados, registro, reprogramación (requiere nueva confirmación), inicio y cierre de consulta, no asistencia y cancelación.
- Indicadores calculados sobre las citas de ejemplo y centro de recordatorios de citas/vacunas, con previsualización sin conexión a WhatsApp.
- Horarios de demostración de 30 minutos, no representan la disponibilidad real de Alpha. Los datos se conservan en sessionStorage de la pestaña y no se comparten entre dispositivos.

## Sincronización de citas
Desde recepción, **Sincronizar citas** reúne las citas locales con tres solicitudes ficticias de WhatsApp. La operación es idempotente por ID de origen; los duplicados exactos se vinculan sin sobrescribir estados, y los horarios ocupados quedan para revisión. Recepción puede proponer un horario libre y confirmar la solicitud posteriormente. Se conserva el origen al reprogramar y se muestra la hora de última sincronización. No hay API, conexión de WhatsApp real, envío de mensajes ni sincronización entre dispositivos.

### Motion en pantallas táctiles
Las entradas del hero, las secciones públicas, las vistas de recepción y las transiciones del calendario funcionan sin hover. El retrato usa transformaciones compatibles con Safari y conserva la interacción táctil. El pin del mapa espera a que su posición entre en pantalla y realiza una caída con rebotes y una onda de impacto; el efecto de caída dura 1.85 s (2.1 s en pantallas de puntero táctil). Se respeta la preferencia del sistema de reducir movimiento.

En móviles/tablets táctiles, los iconos de servicios, datos de la clínica, pasos, carruseles y enlaces reaccionan al avance y retroceso del scroll según su posición respecto al centro visible. Se usa requestAnimationFrame con listeners pasivos y se limpia al cambiar de vista; no se solicita geolocalización ni acceso a sensores. El modo escritorio conserva hover y se respeta reducir movimiento.
