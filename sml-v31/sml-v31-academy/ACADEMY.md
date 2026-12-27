# SML Academy: el curso

**Empiezas de cero. Acabas entrenando por tu cuenta.**

Boxeo y Muay Thai en casa: 4 semanas, 3 días por semana, unos 15 minutos.

- **Para quién**: quien no ha entrenado nunca, quien se siente incómodo empezando en un gimnasio y quien ya entrena en persona y quiere practicar entre sesiones.
- **Qué hace falta**: dos metros libres y el móvil. Se golpea siempre al aire.
- **Qué sabe hacer al acabar**: colocarse y moverse, cuatro golpes, tres patadas y la rodilla, bloquear una patada y hacer una rutina de 12 minutos sin ayuda.

## Las cuatro semanas

| | Día 1 | Día 2 | Día 3 · Entrenamiento guiado | Al acabarla |
|---|---|---|---|---|
| **1. Atreverte a empezar** | La guardia · Los desplazamientos | Jab · Cross | Tu primer 1-2 (6 min) | Te mueves sin perder la guardia y te sale el 1-2 |
| **2. Empezar a notar el cambio** | Crochet · Uppercut | Combinaciones · Juego de pies en 5 niveles | Los golpes, unidos (7 min) | Encadenas jab, cross y crochet entrando y saliendo |
| **3. Sentir que tu cuerpo responde** | Movilidad de cadera · Teep | Low kick · Middle kick | Tres patadas y vuelta a la guardia (9 min) | Pateas y vuelves a la guardia sin perder el equilibrio |
| **4. Mirar atrás y ver tu progreso** | Rodillas · Bloqueo de patada | Manos y piernas · Salir por el lado | La rutina completa (12 min) | Entrenas 12 minutos por tu cuenta |

Extra, fuera de las cuatro semanas y solo para quien va al gimnasio: siete ejercicios de fuerza.

## Cómo es cada pieza

**Lección** (unos 7 minutos): vídeo corto que se repite y se para en cada paso → dibujo con lo que hay que mirar → fallos típicos → reloj con una tarea por ronda → tres señales para saber si ya sale.

**Fallos típicos**: el fallo al lado de cómo se hace, en un vídeo que se repite, y debajo qué cambiar. Lo llevan 15 de las 16 lecciones; la de movilidad es un estiramiento y lleva solo el texto. Lo hace un muñeco 3D propio: para corregir una postura, ver `scripts/muneco/LEEME.md`.

**Entrenamiento**: a pantalla completa, con el móvil en el suelo. El entrenador hace cada ronda en el vídeo, el reloj avisa de los descansos y al final hay tres señales para saber si pasar de semana. En la semana 1 se graba medio minuto de 1-2; en la 4 se repite y se comparan los dos vídeos.

**De dónde sale**: los pasos son los rótulos de los vídeos del entrenador, y el entrenamiento 4 es su rutina en solitario. Los entrenamientos 1, 2 y 3, los tiempos de trabajo y descanso y las posturas del muñeco son una propuesta: falta que el entrenador los revise.

## Qué falta por grabar

Todos los vídeos son mudos. En este orden:

1. **Defensa contra golpes** (esquiva y bloqueo con las manos). El curso no la tiene porque no hay vídeo.
2. **Vídeo propio, explicado, para cinco lecciones** que ahora usan trozos de otros vídeos: uppercut, combinaciones, bloqueo de patada, manos y piernas, y salir por el lado.
3. **La voz del entrenador en las demás**: un minuto por lección, sin rótulos encima (la web ya los escribe).

Para cambiar un vídeo basta con sustituir el archivo y ajustar sus segundos en `server/academyContent.mjs`; `npm run test:academy` avisa si algo no cuadra.
