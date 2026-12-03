# MI SML Academy · plataforma de aprendizaje y entrenamiento autónomo

Documento de arquitectura (fase 1). Rama: `feature/mi-sml-academy-platform`.
Objetivo: que un alumno pueda empezar desde cero y progresar hasta nivel avanzado en boxeo, Muay Thai y K-1 con la escuela (aprender), la biblioteca (ver cómo se hace), el entrenamiento (practicar), el profesor IA (orientación) y el seguimiento (progresar), sin depender de que el entrenador suba material. La cámara llega después como un componente más.

## 1. Qué existe y se reutiliza (no se reescribe)

| Pieza existente | Dónde | Uso en la plataforma |
|---|---|---|
| Lecciones y módulos (01 Fundamentos, 02 Movilidad, 03 Integración, 04 Defensa) | `server/academyContent.mjs`, `src/Academy/Academia.jsx` | Siguen igual. El currículo nuevo las referencia por título. |
| Vídeos por título de lección | `src/Academy/lessonVideos.js` | Sin cambios. Los ejercicios nuevos tienen su propio campo `video` (opcional). |
| Progreso del alumno (completadas, practicadas, checks, perfil) | `server/academyProgress.js` + Airtable `Progreso Academy` | Fuente de verdad del progreso de lecciones. No se toca el esquema. |
| Autenticación Auth0 y verificador | `server/miSmlAuth.js`, `server/miSml.js` | Todas las funciones nuevas usan el mismo verificador. |
| Coach IA conversacional | `netlify/functions/mi-sml-coach.mjs` | Se amplía: recupera conocimiento y ejercicios validados antes de responder. |
| Límite diario, región EU, clave Gemini en cabecera | coach (commit anterior) | Mismo patrón en las funciones nuevas. |
| Tests con `node --test` | `server/*.test.mjs` | Se añade `academyPlatform.test.mjs` y se engancha a `test:mi-sml-all`. |

## 2. Sistemas nuevos

```
                ┌──────────────────────────────────────────────┐
                │                 Alumno (web)                 │
                └───────┬───────────┬───────────┬──────────────┘
                        │           │           │
        Academy (existe)│  Coach IA │  Sesiones │ Evaluaciones
                        │           │           │
        ┌───────────────▼─┐   ┌─────▼─────┐  ┌──▼────────┐  ┌────────────┐
        │ academyContent  │   │ Retrieval │  │ Generador │  │ Assessment │
        │ (lecciones)     │   │ (RAG léxico)│ │ de sesiones│ │ + Niveles  │
        └───────┬─────────┘   └─────┬─────┘  └──┬────────┘  └──┬─────────┘
                │             ┌─────▼────────────▼──┐           │
                │             │  Base de conocimiento│          │
                │             │  Biblioteca de       │◄─────────┘
                └────────────►│  entrenamiento       │
                              │  Currículo           │
                              └──────────────────────┘
```

| Sistema | Archivo | Responsabilidad |
|---|---|---|
| Base de conocimiento | `server/academyKnowledge.mjs` | Entradas estructuradas (biomecánica, táctica, física, ciencia, seguridad, psicología, teoría) con puntos clave y cautelas. Única fuente que el coach puede citar. |
| Biblioteca de entrenamiento | `server/trainingLibrary.mjs` | Fichas de ejercicio y round (sombra, saco, manoplas, paos, compañero, física) con etiquetas, estructura por tiempos, errores, variantes y criterios de progreso. Reglas de seguridad por nivel. |
| Currículo | `server/academyCurriculum.mjs` | Competencias por deporte (boxeo, Muay Thai, K-1) y nivel (inicial, intermedio, avanzado): saber, comprender, ejecutar, demostrar. Enlaza lecciones, ejercicios y conocimiento. Marca lecciones aún por escribir. |
| Evaluaciones | `server/academyAssessments.mjs` | Banco de preguntas teóricas con explicación y rúbricas prácticas (autoevaluación hoy; cámara/entrenador después). |
| Niveles | `server/academyLevels.mjs` | Criterios objetivos para superar cada nivel (lecciones, teoría, práctica, sesiones registradas). Función pura `evaluateLevel`. |
| Recuperación | `server/academyRetrieval.mjs` | Búsqueda léxica sobre conocimiento + biblioteca para dar contexto al coach. |
| Generador de sesiones | `server/sessionGenerator.mjs` | Genera sesiones con reglas deterministas y valida cualquier propuesta de la IA contra la biblioteca. Adapta la siguiente sesión según el resultado. |

## 3. Cómo evita inventar

1. **Técnicas e ejercicios**: la IA solo recibe un catálogo cerrado (ids de la biblioteca filtrados por deporte, nivel, material y compañero). Su respuesta se valida: ids inexistentes, tiempo fuera de presupuesto, demasiados rounds o contacto no permitido → se descarta y se usa el generador por reglas.
2. **Conocimiento**: el coach recibe solo entradas recuperadas de la base de conocimiento y se le instruye a distinguir lo que respalda la base de lo que es una hipótesis.
3. **Progreso**: solo se afirma lo que figura en `Progreso Academy` y en el historial de sesiones.

## 4. Reglas de entrenamiento (en código, no solo en el prompt)

- Límite de intensidad (RPE) por nivel; descansos mínimos; máximo de rounds por sesión y nivel.
- Sin sparring libre ni contacto a máxima potencia como tarea individual. El trabajo con compañero se limita a contacto ninguno o ligero; el sparring técnico condicionado solo en nivel avanzado, con compañero y supervisión recomendada.
- La preparación física usa peso corporal y esfuerzo percibido (RPE); no prescribe cargas máximas.
- Dolor agudo, mareo, golpe en la cabeza con síntomas o lesión: la sesión se detiene y se recomienda valoración sanitaria.
- Distinción explícita entre lo que se aprende en solitario y lo que requiere compañero o supervisión.

## 5. Datos y almacenamiento

- Contenido (conocimiento, biblioteca, currículo, evaluaciones): módulos de código versionados, revisables en pull request.
- Estado del alumno que ya existe: Airtable (`Progreso Academy`), sin cambios.
- Estado nuevo (historial de sesiones, resultados de evaluaciones): Netlify Blobs en `eu-central-1`, clave por `sub` de Auth0, con endpoint de borrado.
- Vídeos: cada ficha tiene `video` (nulo hasta que exista). Etiquetas obligatorias: deporte, material, nivel, objetivo, formato (ejercicio, round, sesión), dificultad y requisitos previos. La ficha es utilizable sin vídeo.

## 6. API (todas requieren sesión válida, `Cache-Control: no-store`)

| Ruta | Función | Descripción |
|---|---|---|
| `GET /api/academy/library` | `academy-library` | Biblioteca filtrable por deporte, material, nivel, objetivo, categoría. |
| `GET/POST /api/mi-sml/session` | `mi-sml-session` | Generar sesión (IA validada o reglas), registrar resultado y adaptar la siguiente, consultar historial. |
| `GET/POST /api/academy/assessment` | `academy-assessment` | Obtener examen por nivel y deporte, corregir en servidor, guardar resultado, estado de nivel. |
| `POST /api/mi-sml/coach` | `mi-sml-coach` (existente) | Ahora con base de conocimiento y biblioteca. |

## 7. Fases

1. **Esta rama**: arquitectura, contenido base, generador, evaluaciones, endpoints y coach ampliado, con tests.
2. **Interfaz**: pantallas de Biblioteca, "Mi sesión de hoy", Evaluaciones y mapa de niveles. Sin mezclarlo con la fase 1 para no tocar el CSS compartido (hay un control de tamaño de CSS en el build).
3. **Audiovisual**: grabar y etiquetar vídeos siguiendo las fichas; el campo `video` los enlaza sin tocar la lógica.
4. **Cámara**: análisis de movimiento como componente de evaluación práctica y de la sesión.
5. **Contenido**: redactar con el formato de lecciones las que el currículo marca como `planned`.

## 8. Decisiones abiertas

- Si el acceso a biblioteca, sesiones y evaluaciones debe limitarse a clientes activos (hoy solo exige sesión válida, como el coach).
- Umbrales de superación de nivel (por defecto: teoría 75 %, práctica completa, lecciones requeridas y sesiones mínimas).
- Revisión del contenido técnico por el entrenador antes de publicar.

## 9. Estado de la implementación (fase 1)

Todo lo descrito arriba que no es interfaz está implementado en esta rama y cubierto por `npm run test:academy-platform` (20 pruebas, incluidas 1.350 combinaciones de sesión generadas y verificadas).

### Archivos (en `server/` salvo indicación)

| Pieza | Archivo | Contenido |
|---|---|---|
| Taxonomía | `trainingTaxonomy.mjs` | Deportes, niveles, material, objetivos, categorías y equivalencias con el perfil del coach. |
| Biblioteca | `trainingLibrary.mjs` + `trainingData/{kit,solo,partner}.mjs` | 34 fichas (9 física, 6 sombra, 6 saco, 5 manoplas, 4 paos, 4 compañero) con estructura por tiempos, errores, variantes y criterios de progreso. Reglas de seguridad por nivel (`LEVEL_RULES`) y `validateLibrary`. |
| Conocimiento | `academyKnowledge.mjs` | 35 entradas (teoría, técnica, biomecánica, táctica, física, ciencia, seguridad, psicología) con nivel de respaldo (`consenso`, `evidencia-moderada`, `practica`). |
| Currículo | `academyCurriculum.mjs` | 3 deportes × 3 niveles con competencias (saber, comprender, ejecutar, demostrar), lecciones, ejercicios, conocimiento y contenidos `planned` aún por escribir. |
| Evaluaciones | `academyAssessments.mjs` | 29 preguntas teóricas corregidas en servidor (opciones mezcladas con ids opacos, sin respuestas en el examen) y 12 rúbricas prácticas con modo `solo`, `companero` o `supervision`. |
| Niveles | `academyLevels.mjs` | `evaluateLevel` y `currentLevel`: lecciones, teoría ≥ 75 %, rúbricas, sesiones mínimas (6/10/12). |
| Generador | `sessionGenerator.mjs` | Sesión por reglas; la IA solo propone ids y rounds y `validatePlan` decide; adaptación según el diario; bloqueo por síntomas graves. |
| Recuperación | `academyRetrieval.mjs` | Búsqueda léxica sobre conocimiento, lecciones y ejercicios (con sinónimos del alumno) para el coach. |
| Diario y límites | `trainingJournal.mjs` | Diario (máx. 200), evaluaciones guardadas y límites diarios sobre un almacén inyectable. |
| HTTP común | `academyHttp.mjs` | Auth0, JSON, almacén Netlify Blobs en `eu-central-1`. |
| Funciones | `netlify/functions/academy-library.mjs`, `mi-sml-session.mjs`, `academy-assessment.mjs` | Rutas `/api/academy/library`, `/api/mi-sml/session`, `/api/academy/assessment`. |
| Coach | `netlify/functions/mi-sml-coach.mjs` | Ahora recibe conocimiento recuperado, diario real, progreso de la Academy y, si pide una sesión, una sesión base validada. Su prompt ya no le permite inventar ejercicios. |

### Variables de entorno

`GEMINI_API_KEY` y `JAB_AI_COACH_MODEL` (ya existentes), `COACH_DAILY_LIMIT` (30 mensajes/día), `SESSION_AI_DAILY_LIMIT` (10 sesiones con IA/día; si se agota o no hay clave, se usa el generador por reglas).

### Decisiones tomadas respecto al diseño

- El sparring técnico condicionado (`COM-04`) exige supervisión **obligatoria** (más estricta que «recomendada»): solo entra si el alumno declara que hay un entrenador presente y ha registrado `COM-02` y `COM-03`; nunca con limitaciones declaradas.
- `SAC-04` (patadas y rodillas al saco) es de nivel intermedio, y «Bloqueo con la guardia» y «Crochet» pasan al nivel inicial del itinerario; el test de coherencia del currículo evita que un ejercicio exija lecciones de un nivel posterior.
- Dolor agudo, mareo, dolor en el pecho, falta de aire o golpe en la cabeza: no se genera sesión. Cualquier otra limitación: sesión suave, sin contacto ni impacto y con esfuerzo ≤ 5.

### Límites conocidos

- Las rúbricas prácticas son autoevaluación. Las que exigen supervisión no se pueden marcar desde la app y falta un flujo de confirmación del entrenador (`confirmed` va siempre vacío).
- Los ejercicios y las lecciones de Defensa no tienen vídeo (`video: null`); las fichas funcionan sin él.
- No hay interfaz todavía (fase 2). Las rutas ya devuelven todo lo necesario para construirla.
- Contenido pendiente señalado en el currículo: uppercut, combinaciones largas, codos, clinch, táctica por deporte y preparación competitiva.
- El contenido técnico y de seguridad debe revisarlo el entrenador antes de publicarlo.
