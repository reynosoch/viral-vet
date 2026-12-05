# Alpha Clínica Veterinaria
Prototipo comercial no oficial en español. Todos los pacientes, familias, citas, fechas e historiales son ficticios. La fotografía es ilustrativa. El sitio funciona sin servidor de datos, sin formularios externos y sin conexión a WhatsApp.

## Probar la demo
1. En Inicio, selecciona Solicitar una cita y elige un paciente, servicio y horario de ejemplo.
2. En Recepción, confirma o cancela la solicitud.
3. En Pacientes, selecciona el expediente para ver el estado de la cita.
4. En Vacunación, abre la vista previa de WhatsApp y simula un recordatorio.

Los cambios se guardan en la sesión de la pestaña y sobreviven a una recarga. En navegadores con almacenamiento desactivado se conservan en memoria.

## Compilar y publicar
Usa Node.js 18 o posterior. Ejecuta `npm run build` y sirve la carpeta `docs` con un servidor estático. GitHub Pages publica desde `main /docs`. Los archivos de trabajo están en `site`.

## Auditoría y personalización Alpha
- Marca: imagen de perfil de WhatsApp proporcionada por el usuario (recorte de la captura, resolución limitada), sin inventar un símbolo. No es un archivo maestro autorizado; solicitarlo antes de la publicación oficial.
- Paleta propuesta a partir de la referencia: #8DBEE4, #286B9B, #173C56, #EAF4FA, #FAFCFD, #293D49.
- Historia y eslogan: archivo de publicaciones de Alpha: https://www.findhealthclinics.org/MX/Chihuahua/269801533034821/Alpha-Hospital-Veterinario%3A-el-trato-humano-para-su-mascota (31 años en octubre de 2025; apertura de 1994). La identidad histórica se compara con https://d3ekkvinch1ig5.cloudfront.net/dog-service/638905303.png, imagen alojada por tercero; no se usa esa imagen en el sitio.
- Dirección Ocampo 806 y valoración 4.6/210 en corte 1-sep-2026: https://www.clubmascotahospital.com/lugares/alpha-clinica-veterinaria/ ; teléfono 614 230 8484 en https://www.zonacomercial.com.mx/chihuahua/alpha-clinica-veterinaria/ y contacto de WhatsApp confirmado por el usuario. No publicar horarios ni tratar la calificación como vigente sin confirmación. Medicina felina y cirugía son categorías de demostración basadas en la investigación, a validar con la clínica.
- La demo resuelve las necesidades de auditoría: información concentrada, solicitud de citas, confirmación humana, expedientes ficticios y recordatorios simulados. No utiliza WhatsApp real ni datos personales; producción requeriría consentimiento y validación de la clínica.

## Agenda de recepción (demo)
- Calendario mensual/semanal, fecha seleccionable, lista de citas, navegación y filtros por paciente/familia, servicio y estado.
- Bloqueo de horarios ocupados, registro, reprogramación (requiere nueva confirmación), inicio y cierre de consulta, no asistencia y cancelación.
- Indicadores calculados sobre las citas de ejemplo y centro de recordatorios de citas/vacunas, con previsualización sin conexión a WhatsApp.
- Horarios de demostración de 30 minutos, no representan la disponibilidad real de Alpha. Los datos se conservan en sessionStorage de la pestaña y no se comparten entre dispositivos.
