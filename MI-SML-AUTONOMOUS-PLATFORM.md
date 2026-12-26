# Mi SML — contrato de producto autónomo

## Regla principal
La plataforma debe aportar valor y ejecutar sus flujos sin que Chen tenga que cargar vídeos, redactar informes, crear rutinas, publicar correcciones o actualizar manualmente el progreso. El entrenador dirige el trabajo presencial; el software gestiona la experiencia digital del alumno.

## Referencia funcional: JAB AI
- El alumno graba o sube un vídeo de entrenamiento desde su móvil.
- El sistema analiza automáticamente la ronda y presenta recuentos estimados de acciones, puntuación, momentos clave reproducibles, fortalezas, aspectos a mejorar, hábito prioritario y ejercicio correctivo.
- Cada resultado conserva disciplina, duración, fecha, versión del modelo y confianza. Las estimaciones inciertas deben mostrarse como no concluyentes, nunca como hechos.
- El alumno consulta el historial y compara ejecuciones equivalentes.

## Módulos autónomos
1. **Movement Analysis:** captura/subida de vídeo, validación de calidad, procesamiento de visión artificial, resultados visuales y reproducción por timestamp. Boxeo, Muay Thai y K1.
2. **Academia:** itinerario adaptativo por experiencia, disciplina, objetivos y resultados; lecciones con pruebas y progreso automático.
3. **Rutinas:** planificación individual generada y ajustada a partir del perfil, carga, disponibilidad, material y evolución. Sin formulario de creación por parte del entrenador.
4. **Informes:** resumen automático a partir de sesiones y datos realmente registrados; no inventar una sesión si no hay fuente.
5. **Seguimiento:** métricas, objetivos, tendencias, historial y recomendaciones calculados desde eventos verificables.
6. **Bonos y pagos:** sincronización con los registros de sesiones y pagos existentes; nunca alterar saldos con un almacén no transaccional.
7. **Experiencia:** notificaciones y recordatorios automáticos basados en eventos reales y preferencias del alumno.

## Restricciones de producto y seguridad
- No mostrar formularios administrativos como requisito para que el alumno reciba valor.
- No sustituir IA real por texto estático, puntuaciones inventadas ni botones simulados.
- No permitir que un alumno acceda a vídeos o análisis de otra cuenta.
- Almacenar vídeo de forma privada; usar URLs firmadas o endpoints autenticados; definir retención y borrado.
- Registrar consentimiento y política de tratamiento de vídeos antes de procesarlos.
- Cada análisis debe incluir límites, confianza y versión del modelo. No diagnosticar lesiones.
- Separar datos transaccionales (bonos/pagos) de almacenamiento de ficheros (vídeos).

## Orden de entrega
1. Contratos de datos, privacidad, almacenamiento privado y flujo de subida.
2. Primer vertical real de Movement Analysis: vídeo de alumno → procesamiento IA validado → resultado visual con timestamps → historial.
3. Academia adaptativa conectada a resultados reales.
4. Rutinas automáticas conectadas a perfil y carga.
5. Informes y seguimiento automáticos basados en eventos de sesión fiables.
6. Notificaciones, pagos y bonos sincronizados y probados de extremo a extremo.

## Estado conocido al iniciar esta reforma
- El dashboard consultaba Movement Analysis de Airtable como evaluaciones visibles publicadas por el entrenador.
- Las rutinas visibles dependían de registros publicados por el entrenador.
- La generación de rutinas existente era un formulario administrativo que creaba borradores privados; no era un flujo autónomo del alumno.
- No se ha verificado un motor de visión artificial de vídeo, una cola de procesamiento ni un almacenamiento privado de vídeo conectado. Por tanto, no se puede afirmar que Movement Analysis automático esté operativo todavía.
