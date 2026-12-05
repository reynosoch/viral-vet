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
