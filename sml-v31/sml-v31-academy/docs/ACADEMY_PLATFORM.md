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
