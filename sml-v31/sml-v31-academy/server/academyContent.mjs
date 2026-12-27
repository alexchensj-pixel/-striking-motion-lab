// Contenido de SML Academy. Única fuente de los textos: la web y el entrenador de MI SML leen de aquí.
//
// EL CURSO: 4 semanas × 3 días. Los días 1 y 2 traen dos lecciones; el día 3, un entrenamiento guiado con lo de la semana.
// En total, 16 lecciones y 4 entrenamientos, más un extra de fuerza para quien va al gimnasio.
//
// La referencia son los rótulos que el entrenador escribe en sus vídeos. Si un texto y su vídeo no dicen lo mismo, manda el vídeo.
//
// - `title` es la clave de los enlaces (?lesson=…) y del progreso guardado en la ficha: no cambiarlo. Para mostrar otro nombre, `nombre`.
// - `clave` es la del progreso guardado en el dispositivo. Las que llevan números vienen de la primera versión: no cambiarlas.
// - `id` da nombre a su miniatura (mini-id.webp). `dia`: día de la semana en el que toca.
// - `clips`: `id` es el archivo (id.mp4 / id.jpg). Salen de scripts/clips-academy.mjs. Los de las técnicas son los vídeos del entrenador
//   con sus textos y sus flechas. `cerca`: centro del cuerpo (x, y en %) y aumento del botón «De cerca». `lento`: empieza a media
//   velocidad. Los que se guardan verticales enteros llevan `y`, qué parte se ve (0 = arriba, 100 = abajo), y a veces `ratio`.
// - `steps[].t`: segundo del vídeo en el que se ve ese paso; `clip`, en qué vídeo (0 si no se indica); `foto`, su miniatura;
//   `quieto`: al tocarlo, el vídeo se para en esa postura.
// - `lamina.marcas`: rótulos escritos sobre el dibujo, con el número de su paso. `x`,`y` = sitio del número; `a` = punto del
//   cuerpo que señala (en %). El texto cae hacia fuera. `cadena`: une los puntos con una línea, en orden.
// - `commonErrors`: los dos fallos típicos. El que lleva `clip` se ve en vídeo, el fallo a la izquierda y cómo se hace a la derecha
//   (error-id.mp4 / error-id.webp), con `error` y `correction` debajo de cada mitad.
// - `lema`: las palabras que van debajo del título en el cuaderno. `test`: su prueba de control.
// - `drill`: el reloj de la lección. Una ronda por cada elemento de `series`; `trabajo` y `descanso`, en segundos.
// - Entrenamientos (`tipo: 'entreno'`): cada paso es una ronda, con el vídeo que se repite mientras dura (`clip`).

export const MODULES = [
  {
    id: '01', title: 'Semana 1',
    cambio: 'Atreverte a empezar',
    description: 'Te colocas, te mueves y das tus dos primeros golpes. Al principio se siente extraño. Es normal.',
    alAcabar: 'Te mueves sin perder la guardia y te sale el 1-2.',
    lessons: [
      {
        id: 'guardia', clave: '0-0', dia: 1,
        title: 'La guardia', short: 'Tu posición de partida',
        key: 'Todo sale de aquí y todo vuelve aquí: te mueves, pegas y recuperas la guardia.',
        objective: 'Colocarte de forma que puedas protegerte, moverte y pegar sin perder el equilibrio.',
        lema: 'Base de todo el combate',
        test: 'Desde tu guardia, levanta apenas el pie de delante, sin saltar ni inclinarte. Si pierdes el equilibrio, lleva más peso atrás y repite.',
        clips: [{ id: 'guardia', title: 'La guardia en cuatro pasos', cerca: [38.6, 79.4, 2.3] }],
        steps: [
          { title: 'Abre la pierna dominante', text: 'Es con la que chutarías un balón. Se queda detrás, con los hombros alineados con las rodillas.', t: 0, foto: 'guardia-1' },
          { title: 'Orienta los pies', text: 'El de atrás mira un poco hacia fuera, en diagonal: así patearás más rápido. El de delante, al frente.', t: 4.14, foto: 'guardia-2' },
          { title: 'Baja y protégete', text: 'Flexiona un poco las rodillas. Manos arriba, como si te pusieras una cinta alrededor de la cabeza. Codos cerrados, tocando las costillas.', t: 9.8, foto: 'guardia-3' },
          { title: 'Carga el peso atrás', text: 'Entre el 70 y el 80 % en la pierna de atrás. La de delante queda ligera para bloquear una patada baja o mantener la distancia con un teep (patada frontal).', t: 18.87, foto: 'guardia-4' },
        ],
        lamina: { img: 'guardia', marcas: [
          { n: 1, t: 'Pierna dominante, detrás', x: 26, y: 60, a: [41, 70] },
          { n: 2, t: 'Pie en diagonal', x: 26, y: 86, a: [37.5, 93] },
          { n: 3, t: 'Manos arriba, codos a las costillas', x: 67, y: 14, a: [56.5, 24] },
          { n: 4, t: 'Esta, ligera: el 70-80 % va atrás', x: 68, y: 60, a: [58.5, 66] },
        ] },
        drill: { text: 'Sin prisa. Si te lías, vuelve al primer paso.', trabajo: 30, descanso: 20, series: ['Colócate y respira', 'Levanta el pie de delante sin inclinarte', 'Deshaz la guardia y vuelve a ella', 'Camina, párate y en guardia'] },
        commonErrors: [
          { clip: 'error-guardia', error: 'Las manos se te bajan sin darte cuenta.', correction: 'Vuelve a pensar en la cinta: manos a los lados de la cabeza.' },
          { error: 'Te pones en tensión.', correction: 'Suelta los hombros y respira. Tienes que poder moverte en cualquier momento.' },
        ],
        check: [
          'Levanto el pie de delante sin inclinarme.',
          'Los codos tocan las costillas y las manos siguen arriba.',
          'El pie de atrás mira en diagonal; el de delante, al frente.',
        ],
        integrate: 'Camina por la habitación, párate de golpe y colócate en guardia. Repítelo hasta que salga sin pensar.',
        foundation: [
          'Con el peso atrás, la pierna de delante queda libre. Puedes levantarla para bloquear o para frenar a quien se acerca sin tener que recolocarte antes.',
          'Esta guardia es la de Muay Thai, donde también hay que parar patadas. En boxeo el peso suele ir más repartido.',
        ],
      },
      {
        id: 'desplazamientos', clave: '0-1', dia: 1,
        title: 'Los desplazamientos', short: 'Moverte sin perder la guardia',
        key: 'Primero se mueve el pie más cercano a donde vas. Después acompaña el otro.',
        objective: 'Ir hacia delante, hacia atrás y a los lados sin cruzar los pies.',
        lema: 'Movilidad · Oportunidad',
        test: 'Haz tres pasos cortos hacia delante, hacia atrás y a cada lado. Para después de cada uno: los pies no se cruzan y las manos siguen arriba.',
        clips: [{ id: 'desplazamientos', title: 'Primero el pie más cercano', cerca: [40.4, 77.2, 2.3] }],
        steps: [
          { title: 'Mueve el pie más cercano', text: 'Si vas hacia delante, el de delante. Si vas hacia atrás, el de atrás. A un lado, el de ese lado.', t: 2.97, foto: 'desplazamientos-1', quieto: true },
          { title: 'Acompaña con el otro', text: 'Avanza lo mismo que el primero para recuperar la postura. Vuelves a estar en guardia.', t: 3.44, foto: 'desplazamientos-2', quieto: true },
        ],
        lamina: { img: 'pies' },
        drill: { text: 'Pasos cortos. Para un segundo después de cada uno y mira tus pies.', trabajo: 40, descanso: 20, series: ['Adelante y atrás', 'A un lado y al otro', 'Cambia de dirección cada tres pasos', 'Como quieras, sin bajar las manos'] },
        commonErrors: [
          { clip: 'error-desplazamientos', error: 'Cruzas los pies.', correction: 'Haz el paso más corto: primero el pie más cercano, después el otro.' },
          { error: 'Los pies se te juntan.', correction: 'El segundo pie recorre lo mismo que el primero, ni más ni menos.' },
        ],
        check: [
          'No cruzo ni junto los pies.',
          'Acabo cada paso con la misma separación con la que empecé.',
          'Las manos no bajan cuando me muevo.',
        ],
        integrate: 'Cambia de dirección cada tres pasos, sin pararte a pensarlo.',
        foundation: [
          'Si cruzas o juntas los pies, te quedas sin base durante un instante: ni pegas, ni te defiendes, ni puedes cambiar de dirección. Por eso los pies se mueven siempre en el mismo orden.',
        ],
      },
      {
        id: 'jab', clave: '0-2', dia: 2,
        title: 'Jab (puño adelantado)', nombre: 'Jab', short: 'El golpe que más vas a usar',
        key: 'La fuerza no sale del brazo: sale de impulsarte con el pie de atrás.',
        objective: 'Lanzar el jab con un paso corto y volver a la guardia.',
        lema: 'Distancia · Velocidad · Control',
        test: 'Haz 6 jabs lentos en el sitio y 6 con el pasito. Después de cada uno, la mano vuelve a la guardia y no te has inclinado para llegar.',
        clips: [
          { id: 'jab-1', title: 'El jab con pasito corto', cerca: [43.2, 77.2, 2.2] },
          { id: 'jab-2', title: 'La rodilla y el paso', cerca: [8, 41, 1.5] },
        ],
        steps: [
          { title: 'Da un pasito corto', text: 'Avanza a la vez que sacas la mano de delante, como si te impulsaras hacia delante.', t: 1.57, foto: 'jab-1-1', quieto: true },
          { title: 'Cubre el mentón', text: 'Los nudillos quedan alineados con el hombro, a la altura de la barbilla.', t: 7.17, foto: 'jab-1-2', quieto: true },
          { title: 'Gira el puño al final', text: 'Solo un poco, para conectar con los dos primeros nudillos: el índice y el corazón.', t: 12.47, foto: 'jab-1-3', quieto: true },
          { title: 'Impúlsate con el pie de atrás', text: 'De ahí viene la fuerza.', t: 14.04, foto: 'jab-1-4', quieto: true },
          { title: 'Vigila la rodilla', text: 'La de delante se queda por detrás del pie. Si la pasa, el paso ha sido demasiado largo.', clip: 1, t: 2.44, foto: 'jab-2-1', quieto: true },
        ],
        lamina: { img: 'jab', marcas: [
          { n: 1, t: 'Pasito corto', x: 68, y: 94, a: [49.5, 96] },
          { n: 2, t: 'Hombro y nudillos cubren el mentón', x: 29, y: 14, a: [47, 43] },
          { n: 3, t: 'Gira el puño al final', x: 70, y: 24, a: [73, 43] },
          { n: 4, t: 'Empuja con el pie de atrás', x: 24, y: 72, a: [23.2, 96] },
          { n: 5, t: 'La rodilla, por detrás del pie', x: 68, y: 76, a: [51, 86] },
        ] },
        drill: { text: 'Primero cada parte por separado. Después, juntas.', trabajo: 40, descanso: 20, series: ['Solo la mano, sin paso', 'Solo el pasito', 'Mano y pasito a la vez', 'Paso, jab y un paso atrás'] },
        commonErrors: [
          { clip: 'error-jab', error: 'Te inclinas para llegar más lejos.', correction: 'Acércate con el pasito, no con la cabeza.' },
          { error: 'Dejas la mano fuera después de pegar.', correction: 'Vuelve por el mismo camino, hasta la guardia.' },
        ],
        check: [
          'El paso y la mano salen a la vez.',
          'La rodilla no pasa del pie de delante.',
          'Después de pegar, la mano vuelve a la guardia.',
        ],
        integrate: 'Un paso, un jab y un paso atrás. Ya estás uniendo tres lecciones.',
        foundation: [
          'El jab mide la distancia, molesta y abre camino al resto de los golpes. Por eso se practica más que ningún otro.',
          'La otra mano no se mueve de la mejilla: sigues con la cara cubierta mientras golpeas.',
        ],
      },
      {
        id: 'cross', clave: '0-3', dia: 2,
        title: 'Cross (directo trasero)', nombre: 'Cross', short: 'Tu golpe de potencia',
        key: 'La potencia viene de la cadena: pie, cadera, torso y brazo.',
        objective: 'Pegar con todo el cuerpo, empezando por el pie de atrás.',
        lema: 'Potencia · Rotación · Impacto',
        test: 'Haz 6 crosses lentos. Termina cada uno en guardia y con los pies quietos. Si necesitas un paso de más, gira más despacio.',
        clips: [{ id: 'cross', title: 'La secuencia completa', cerca: [36.3, 75.7, 2.2] }],
        steps: [
          { title: 'Pie', text: 'Empuja el suelo con la pierna de atrás y gira el pie. El talón se levanta. Ahí empieza la fuerza.', t: 11.74, foto: 'cross-1', quieto: true },
          { title: 'Cadera', text: 'Rota fuerte. Es lo que arrastra al resto del cuerpo.', t: 11.8, foto: 'cross-2', quieto: true },
          { title: 'Torso y hombro', text: 'El torso sigue a la cadera y el hombro de atrás sale hacia delante, acompañando el golpe. La espalda sigue recta.', t: 11.87, foto: 'cross-3', quieto: true },
          { title: 'Brazo', text: 'Gira el puño mientras el brazo se estira del todo. Impacta y vuelve a la guardia.', t: 12.1, foto: 'cross-4', quieto: true },
        ],
        lamina: { img: 'cross', cadena: true, marcas: [
          { n: 1, t: 'El pie empuja y gira', x: 24, y: 74, a: [22, 95] },
          { n: 2, t: 'La cadera rota', x: 66, y: 68, a: [38, 70] },
          { n: 3, t: 'Sale el hombro', x: 26, y: 26, a: [43.6, 41] },
          { n: 4, t: 'El brazo se estira al final', x: 68, y: 20, a: [69.6, 39.5] },
        ] },
        drill: { text: 'Lento. Nota cada parte: pie, cadera, torso y brazo.', trabajo: 40, descanso: 20, series: ['Solo el pie y la cadera', 'Cross muy lento', 'Cross y vuelta a la guardia', 'Jab y cross'] },
        commonErrors: [
          { error: 'Empujas el golpe solo con el brazo.', correction: 'Empieza por el pie. Si el pie no gira, para y repite más despacio.' },
          { clip: 'error-cross', error: 'Bajas la otra mano al pegar.', correction: 'Déjala en la mejilla todo el recorrido.' },
        ],
        check: [
          'El pie de atrás gira en cada golpe.',
          'La cadera se mueve antes que el brazo.',
          'Vuelvo a la guardia sin dar un paso de más.',
        ],
        integrate: 'Une jab y cross: es el famoso 1-2.',
        foundation: [
          'Un brazo pesa poco. Cuando empujas desde el suelo, detrás del puño va todo el cuerpo.',
          'Cada parte arranca un poco antes que la siguiente. Al principio cuéntalas despacio; con la práctica se funden en un solo movimiento.',
        ],
      },
      {
        id: 'entreno-1', dia: 3, tipo: 'entreno',
        title: 'Entrenamiento 1', short: 'Tu primer 1-2',
        key: 'Seis rondas a tu ritmo. Lo que cuenta es acabar con las manos arriba.',
        objective: 'Juntar la guardia, los pasos, el jab y el cross en seis rondas.',
        trabajo: 40, descanso: 20,
        steps: [
          { title: 'Muévete en guardia', text: 'Adelante, atrás y a los lados. Así entras en calor.', clip: 'desplazamientos-serie' },
          { title: 'Jab', text: 'La mano va y vuelve a la cara.', clip: 'jab-serie' },
          { title: 'Cross', text: 'Empieza en el pie. Si no gira, ve más despacio.', clip: 'cross-serie' },
          { title: 'Entra y sal', text: 'Un paso adelante y otro atrás, siempre en guardia. La escalera no hace falta.', clip: 'nivel-1' },
          { title: '1-2', text: 'Jab y cross, seguidos.', clip: 'uno-dos' },
          { title: 'Entra con 1-2', text: 'Pisa, jab, cross y fuera.', clip: 'nivel-3' },
        ],
        check: [
          'Llego a la última ronda con las manos arriba.',
          'Me muevo sin cruzar los pies.',
          'El 1-2 me sale sin pensar qué mano va antes.',
        ],
        despues: 'Al terminar, deja el móvil apoyado y graba medio minuto de 1-2. Guarda el vídeo: en la semana 4 vas a querer verlo.',
      },
    ],
  },
  {
    id: '02', title: 'Semana 2',
    cambio: 'Empezar a notar el cambio',
    description: 'Dos golpes más y tus primeras combinaciones, con los pies acompañando a las manos.',
    alAcabar: 'Encadenas jab, cross y crochet entrando y saliendo.',
    lessons: [
      {
        id: 'crochet', clave: '0-4', dia: 1,
        title: 'Crochet (hook)', nombre: 'Crochet', short: 'El golpe que entra por el lado',
        key: 'El pie empuja, la cadera gira y el brazo acompaña.',
        objective: 'Dar un golpe curvo y corto con cada mano, usando el giro de la cadera.',
        lema: 'Cercanía · Rotación · Contacto',
        test: 'Haz 5 crochets lentos con cada mano. El brazo no se abre, el pie gira sin molestias y vuelves a la guardia en equilibrio.',
        clips: [
          { id: 'crochet', title: 'Con la mano de delante', cerca: [39.1, 79.3, 2.3] },
          { id: 'crochet-atras', title: 'Con la mano de atrás', cerca: [25.9, 81.9, 2.3] },
        ],
        steps: [
          { title: 'Empuja con el pie de delante', text: 'Apriétalo contra el suelo: el talón se levanta y ahí empieza el giro.', t: 1.24, foto: 'crochet-1', quieto: true },
          { title: 'Gira la cadera', text: 'Al girar, el peso pasa del pie de delante al de atrás.', t: 1.4, foto: 'crochet-2', quieto: true },
          { title: 'Brazo a la altura de la barbilla', text: 'Más o menos. Con el codo doblado y el puño firme.', t: 7.2, foto: 'crochet-3', quieto: true },
          { title: 'Con la otra mano, gira el pie de atrás', text: 'Es lo mismo, pero ahora empuja el pie de atrás. La cadera rota fuerte detrás de él.', clip: 1, t: 4.54, foto: 'crochet-atras-1', quieto: true },
          { title: 'El hombro acompaña', text: 'El hombro de atrás sale con el golpe. No lo empujes solo con el brazo.', clip: 1, t: 4.74, foto: 'crochet-atras-2', quieto: true },
        ],
        lamina: { img: 'crochet', marcas: [
          { n: 1, t: 'Empuja con el pie de delante', x: 70, y: 86, a: [62.5, 96] },
          { n: 2, t: 'La cadera gira', x: 23, y: 66, a: [36, 77] },
          { n: 3, t: 'Codo doblado, a la altura de la barbilla', x: 72, y: 26, a: [68.5, 45] },
        ] },
        drill: { text: 'Primero el giro; el brazo viene después. Nota cómo el peso cambia de pie.', trabajo: 40, descanso: 20, series: ['Solo el giro, con las manos en la cara', 'Crochet con la mano de delante', 'Crochet con la mano de atrás', 'Cross y crochet de delante'] },
        commonErrors: [
          { clip: 'error-crochet', error: 'Abres mucho el brazo.', correction: 'Mantén el codo doblado. Es un golpe corto.' },
          { error: 'Pegas con el brazo y la cadera se queda quieta.', correction: 'Exagera el giro a cámara lenta y deja que el brazo vaya detrás.' },
        ],
        check: [
          'Noto cómo empuja el pie del mismo lado que la mano.',
          'El brazo va a la altura de la barbilla.',
          'Termino en equilibrio y con la guardia arriba.',
        ],
        integrate: 'Cross y crochet seguidos. El giro de uno prepara el del otro.',
        foundation: [
          'Es un golpe curvo: llega por fuera de la guardia. Por eso funciona tan bien después de un jab o un cross.',
          'Con el codo doblado, la fuerza del giro llega entera al puño. Si abres el brazo, se pierde por el camino.',
        ],
      },
      {
        id: 'uppercut', dia: 1,
        title: 'Uppercut', short: 'El golpe que sube por dentro',
        key: 'Las piernas empujan hacia arriba. El puño solo las acompaña.',
        objective: 'Dar un golpe corto, de abajo arriba, sin separar el codo del cuerpo.',
        lema: 'Corto · Explosivo · Ascendente',
        test: 'Haz 5 uppercuts lentos con cada mano. El codo no se separa del cuerpo y la otra mano sigue en la cara.',
        clips: [
          { id: 'uppercut', title: 'Paso lateral y uppercut', lento: true },
          { id: 'uppercut-lado', title: 'Con la mano de atrás', lento: true },
        ],
        steps: [
          { title: 'Pisa a un lado', text: 'Saca un pie hacia fuera. El otro se queda donde está.', t: 1.55, foto: 'uppercut-1', quieto: true },
          { title: 'Carga', text: 'El peso cae un momento en la pierna que no se ha movido. Flexiónala y baja la mano de ese lado hasta las costillas.', t: 1.67, foto: 'uppercut-2', quieto: true },
          { title: 'Empuja y gira', text: 'Estira esa pierna y gira la cadera hacia el pie que has sacado. La fuerza sube desde el suelo.', t: 1.8, foto: 'uppercut-3', quieto: true },
          { title: 'Sube el puño', text: 'Con el codo doblado y cerca del cuerpo, hacia donde estaría la barbilla. La otra mano no se separa de la cara.', t: 1.93, foto: 'uppercut-4', quieto: true },
        ],
        drill: { text: 'Primero el empujón de las piernas. El puño viene después.', trabajo: 40, descanso: 20, series: ['Solo el paso y la carga', 'Uppercut sin moverte del sitio', 'Paso y uppercut, a los dos lados', 'Jab y uppercut de atrás'] },
        commonErrors: [
          { clip: 'error-uppercut', error: 'Bajas mucho la mano para coger impulso.', correction: 'No pasa de las costillas. El impulso lo dan las piernas.' },
          { error: 'El codo se abre y el golpe se va hacia delante.', correction: 'Imagina que el puño sube pegado a tu camiseta.' },
        ],
        check: [
          'Noto el empujón en las piernas antes que en el brazo.',
          'El codo sube cerca del cuerpo.',
          'La otra mano sigue en la cara.',
        ],
        integrate: 'Jab para medir la distancia y uppercut con la mano de atrás.',
        foundation: [
          'Los golpes rectos chocan con la guardia. El uppercut pasa por dentro, entre los dos brazos.',
          'Es un golpe de cerca. Si tienes que estirar el brazo para llegar, te conviene más un cross.',
        ],
      },
      {
        id: 'combinaciones', dia: 2,
        title: 'Combinaciones 1-2 y 1-2-3', nombre: 'Combinaciones', short: 'El 1-2 y el 1-2-3',
        key: 'Cada golpe prepara el siguiente.',
        objective: 'Unir jab, cross y crochet sin parones y acabar en guardia.',
        lema: 'Ritmo · Fluidez · Guardia',
        test: 'Haz cinco 1-2-3 a cámara lenta. Si te paras entre golpe y golpe, ve todavía más despacio.',
        clips: [
          { id: 'nivel-4', title: '1-2-3, entrando y saliendo', lento: true },
          { id: 'uno-dos', title: '1-2 en el sitio' },
        ],
        steps: [
          { title: 'Jab', text: 'Con la mano de delante. Mide la distancia y tapa la vista.', t: 0.4, foto: 'nivel-4-1', quieto: true },
          { title: 'Cross', text: 'Sale mientras el jab vuelve a la cara. Una mano va y la otra viene.', t: 0.77, foto: 'nivel-4-2', quieto: true },
          { title: 'Crochet', text: 'El cross ha girado la cadera hacia un lado. Al volver, la mano de delante sale sola.', t: 1.13, foto: 'nivel-4-3', quieto: true },
          { title: 'Acaba en guardia', text: 'Manos arriba y pies separados. Ahí termina siempre una combinación.', t: 1.67, foto: 'nivel-4-4', quieto: true },
        ],
        lamina: { img: 'numeros', figuras: [
          { n: 1, img: 'jab', t: 'Jab', mano: 'mano de delante' },
          { n: 2, img: 'cross', t: 'Cross', mano: 'mano de atrás' },
          { n: 3, img: 'crochet', t: 'Crochet', mano: 'mano de delante' },
        ] },
        drill: { text: 'Tan despacio como haga falta para que no haya huecos.', trabajo: 40, descanso: 20, series: ['1-2', '1-1-2', '1-2-3', '1-2-3 y un paso atrás', 'Las que quieras'] },
        commonErrors: [
          { error: 'Te paras entre golpe y golpe.', correction: 'Baja la velocidad hasta que salgan seguidos.' },
          { clip: 'error-combinaciones', error: 'Después del último golpe se te caen las manos.', correction: 'Cuenta un tiempo más: «uno, dos, tres y guardia».' },
        ],
        check: [
          'Los tres golpes salen seguidos.',
          'Mientras una mano pega, la otra está en la cara.',
          'Termino en guardia, sin dar un paso de más.',
        ],
        integrate: 'Haz un 1-2-3 avanzando y otro retrocediendo.',
        foundation: [
          'Los números son un idioma. Si alguien te canta «1-2-3» en un entrenamiento, ya sabes qué hacer.',
          'Encadenar no es ir deprisa. El giro de un golpe es el impulso del siguiente; por eso, bien hecho, cansa menos.',
        ],
      },
      {
        id: 'juego-de-pies', clave: '2-0', dia: 2,
        title: 'Sincronización de apoyos y rotación', nombre: 'Juego de pies en 5 niveles', short: 'Que los pies y las manos vayan juntos',
        key: 'No pases de nivel hasta que el anterior te salga sin mirarte los pies.',
        objective: 'Entrar, golpear y salir con los pies y las manos a la vez.',
        lema: 'Entrar · Golpear · Salir',
        test: 'Haz tres repeticiones seguidas de cada nivel. Pasa al siguiente solo si terminas en equilibrio y con la guardia puesta.',
        material: 'Una escalera de suelo. Si no tienes, pega dos tiras de cinta en el suelo.',
        clips: [{ id: 'sincronizacion', title: 'Los cinco niveles', y: 36, cerca: [58, 62, 2.1] }],
        steps: [
          { title: 'Nivel 1 · Entra y sal', text: 'Pisa dentro con el pie de delante y vuelve fuera, siempre en guardia.', t: 2.3, foto: 'sincronizacion-1' },
          { title: 'Nivel 2 · Entra con jab', text: 'El pie pisa y el jab sale a la vez.', t: 4.8, foto: 'sincronizacion-2' },
          { title: 'Nivel 3 · Entra con 1-2', text: 'Jab al pisar, cross y fuera.', t: 8.5, foto: 'sincronizacion-3' },
          { title: 'Nivel 4 · Sal con crochet', text: 'Jab, cross y un crochet mientras sacas el pie.', t: 14.5, foto: 'sincronizacion-4' },
          { title: 'Nivel 5 · Vuelve a entrar', text: 'Lo mismo que en el nivel 4 y, sin parar, entras otra vez con un uppercut de la mano de atrás.', t: 20.2, foto: 'sincronizacion-5' },
        ],
        drill: { text: 'Un nivel por ronda. Si te lías, vuelve al anterior.', trabajo: 40, descanso: 20, series: ['Nivel 1: entra y sal', 'Nivel 2: entra con jab', 'Nivel 3: entra con 1-2', 'Nivel 4: sal con crochet', 'Nivel 5: vuelve a entrar'] },
        commonErrors: [
          { error: 'Aceleras antes de tenerlo.', correction: 'Hazlo tan despacio que no puedas fallar. La velocidad llega sola.' },
          { clip: 'error-juego-de-pies', error: 'Primero va el pie y luego la mano.', correction: 'Marca el ritmo en voz alta: pisar y pegar suenan a la vez.' },
        ],
        check: [
          'No me miro los pies.',
          'El pie y la mano llegan a la vez.',
          'Salgo siempre en guardia.',
        ],
        integrate: 'Repite el nivel que mejor te salga sin la escalera, avanzando por la habitación.',
        foundation: [
          'Un golpe llega con fuerza cuando el pie pisa al mismo tiempo. Por eso se entrenan juntos y no por separado.',
        ],
      },
      {
        id: 'entreno-2', dia: 3, tipo: 'entreno',
        title: 'Entrenamiento 2', short: 'Los golpes, unidos',
        key: 'Los pies entran y salen. Las manos no se paran.',
        objective: 'Unir los cuatro golpes con los pies que entran y salen.',
        trabajo: 45, descanso: 20,
        steps: [
          { title: 'Entra con jab', text: 'El pie y la mano llegan a la vez.', clip: 'nivel-2' },
          { title: '1-2', text: 'Una mano va y la otra vuelve a la cara.', clip: 'uno-dos' },
          { title: 'Crochets', text: 'Con las dos manos, girando la cadera en cada uno.', clip: 'crochets-serie' },
          { title: 'Paso lateral y uppercut', text: 'Carga las piernas antes de subir el puño.', clip: 'uppercut' },
          { title: 'Entra con 1-2', text: 'Pisa, jab, cross y fuera.', clip: 'nivel-3' },
          { title: '1-2-3', text: 'El crochet sale mientras sacas el pie.', clip: 'nivel-4' },
          { title: 'Tu mejor nivel', text: 'El que mejor te salga, sin parar y sin prisa.', clip: 'nivel-5' },
        ],
        check: [
          'El 1-2-3 me sale seguido.',
          'Entro y salgo sin mirarme los pies.',
          'En el crochet y el uppercut, el codo sigue doblado.',
        ],
        despues: 'Graba medio minuto de 1-2-3 y fíjate solo en una cosa: si las manos vuelven a la cara.',
      },
    ],
  },
  {
    id: '03', title: 'Semana 3',
    cambio: 'Sentir que tu cuerpo responde',
    description: 'Abres la cadera y aprendes tres patadas: para frenar, a la pierna y al cuerpo.',
    alAcabar: 'Pateas y vuelves a la guardia sin perder el equilibrio.',
    lessons: [
      {
        id: 'movilidad', clave: '1-0', dia: 1,
        title: 'Movilidad de cadera para patear', nombre: 'Movilidad de cadera', short: 'Patea más alto aunque tengas poca flexibilidad',
        key: 'Poco y a menudo. La flexibilidad llega con la constancia, no forzando.',
        objective: 'Abrir la cadera poco a poco para patear con más soltura.',
        lema: 'Abrir · Girar · Respirar',
        test: 'Elige dos ejercicios y haz 8 repeticiones lentas por lado. Debes poder respirar con normalidad. Si notas un dolor agudo u hormigueo, para.',
        material: 'Una pared y un apoyo firme a la altura de la cadera: una barra, una mesa o una encimera.',
        clips: [{ id: 'movilidad', title: 'Cinco ejercicios seguidos', y: 32, ratio: '2/3' }],
        steps: [
          { title: 'Mariposa · 20 veces', text: 'Siéntate con la espalda recta contra la pared y las plantas de los pies juntas. Empuja las rodillas hacia abajo, con suavidad, para abrir y estirar los aductores.', t: 3.3, foto: 'movilidad-1' },
          { title: 'Pierna en barra · 20 veces', text: 'Apoya la pierna en algo firme y gira la cadera y el hombro como si patearas. Después, la otra.', t: 8.2, foto: 'movilidad-2' },
          { title: 'Apertura lateral y rotación', text: 'Una rodilla en el suelo y la otra pierna estirada a un lado. Gira el tronco hacia ella. Estira los aductores y mueve la cadera. Haz los dos lados.', t: 14.8, foto: 'movilidad-3' },
          { title: 'Zancadas laterales · 20 veces', text: 'Abre bien las piernas y baja hacia un lado y hacia el otro, con las manos en guardia.', t: 19.8, foto: 'movilidad-4' },
          { title: 'Estiramiento en el suelo · 30 segundos', text: 'Una pierna estirada y la otra doblada, con el talón junto a la cadera. Túmbate despacio hacia atrás, relaja y respira. Después, la otra.', t: 26.8, foto: 'movilidad-5' },
        ],
        drill: { text: 'Antes, muévete en guardia un par de minutos para entrar en calor. Después, un ejercicio por ronda.', trabajo: 40, descanso: 15, series: ['Mariposa', 'Pierna en barra', 'Apertura y rotación', 'Zancadas laterales', 'Estiramiento en el suelo'] },
        commonErrors: [
          { error: 'Aprietas hasta que duele.', correction: 'Tiene que tirar, no doler. Si duele, abre menos.' },
          { error: 'Haces rebotes para llegar más lejos.', correction: 'Baja despacio y respira. Con cada respiración irás un poco más allá.' },
        ],
        check: [
          'Respiro con normalidad en todos los ejercicios.',
          'Noto que tira, pero no duele.',
          'He hecho los dos lados.',
        ],
        integrate: 'Hazla también el próximo día, antes de las patadas. Son cinco minutos.',
        foundation: [
          'Para patear a la altura de las costillas, la cadera tiene que abrirse y girar a la vez. Estos ejercicios trabajan justo eso.',
          'Hazlos cuando ya has entrado en calor o al terminar de entrenar. En frío cuesta más y es más fácil hacerse daño.',
        ],
      },
      {
        id: 'teep', clave: '0-8', dia: 1,
        title: 'Frontales / Teep', nombre: 'Teep', short: 'La patada frontal que marca la distancia',
        key: 'Rodilla a la altura de la cintura y estiras con un golpe seco.',
        objective: 'Empujar con la planta del pie y mantener a la otra persona lejos.',
        lema: 'Distancia · Control · Equilibrio',
        test: 'Haz 5 frontales lentos con cada pierna y para después de cada uno. La pierna vuelve a la guardia: no la dejes caer.',
        clips: [{ id: 'teep', title: 'Carga y extensión', cerca: [40.3, 72.7, 1.7] }],
        steps: [
          { title: 'Carga el peso atrás', text: 'Entre el 80 y el 90 % en el pie de atrás. Inclina un poco el tronco hacia atrás para mantener el equilibrio.', t: 1, foto: 'teep-1', quieto: true },
          { title: 'Sube la rodilla', text: 'La de delante, a la altura de la cintura.', t: 1.4, foto: 'teep-2', quieto: true },
          { title: 'Estira la pierna', text: 'Impacta con la bola del pie, la almohadilla que hay detrás de los dedos. Un golpe seco. El tronco se echa hacia atrás para compensar.', t: 9.47, foto: 'teep-3', quieto: true },
          { title: 'Recoge', text: 'Dobla otra vez la rodilla, baja el pie y recupera la guardia.', t: 9.84, foto: 'teep-4', quieto: true },
        ],
        lamina: { img: 'teep', marcas: [
          { n: 1, t: 'El 80-90 % del peso, aquí', x: 24, y: 80, a: [36, 93] },
          { n: 2, t: 'Rodilla a la cintura', x: 63, y: 58, a: [57, 37] },
          { n: 3, t: 'Golpeas con la bola del pie', x: 68, y: 12, a: [72.6, 29] },
        ] },
        drill: { text: 'Primero la rodilla; estirar viene después.', trabajo: 40, descanso: 20, series: ['Solo sube la rodilla', 'Rodilla, estira y recoge', 'Con la otra pierna', 'Teep y un paso atrás'] },
        commonErrors: [
          { error: 'Golpeas con los dedos.', correction: 'Llévalos hacia ti para que toque la bola del pie.' },
          { clip: 'error-teep', error: 'Estiras sin subir antes la rodilla.', correction: 'Primero rodilla a la cintura. Después, estira.' },
        ],
        check: [
          'La rodilla llega a la cintura antes de estirar.',
          'Golpeo con la bola del pie, no con los dedos.',
          'Aguanto el equilibrio sobre la pierna de atrás.',
        ],
        integrate: 'Teep y un paso atrás. Repite: estás controlando la distancia.',
        foundation: [
          'Sirve para parar a quien avanza o empujarlo antes de que llegue. Es como un jab, pero con la pierna.',
        ],
      },
      {
        id: 'low-kick', clave: '0-5', dia: 2,
        title: 'Low kick (patada baja)', nombre: 'Low kick', short: 'La patada a la pierna',
        key: 'Primero sales en diagonal con el pie de delante. La patada viene después.',
        objective: 'Salir en diagonal, cargar el peso y patear con la tibia.',
        lema: 'Potencia · Rotación · Impacto',
        test: 'Haz 5 patadas lentas al aire con cada pierna. Primero sale el pie en diagonal y, al acabar, vuelves a la guardia sin tropezar.',
        clips: [{ id: 'low-kick', title: 'La salida en diagonal y la patada', cerca: [46.9, 74.9, 1.9] }],
        steps: [
          { title: 'Sal en diagonal', text: 'Avanza con el pie de delante hacia fuera, no recto. Apóyalo ya abierto, con la punta hacia fuera.', t: 6.8, foto: 'low-kick-1', quieto: true },
          { title: 'Carga el peso en ese pie', text: 'El 90 % va ahí, con la rodilla doblada. La otra pierna queda libre para patear.', t: 7, foto: 'low-kick-2', quieto: true },
          { title: 'Gira y patea', text: 'La cadera gira y la tibia entra en diagonal, hacia abajo. Al aire, la pierna sigue hasta cruzar al otro lado.', t: 9.4, foto: 'low-kick-3', quieto: true },
          { title: 'Vuelve a la guardia', text: 'Recoge la pierna y colócate antes de repetir.', t: 10.9, foto: 'low-kick-4', quieto: true },
        ],
        lamina: { img: 'low-kick', marcas: [
          { n: 1, t: 'Pie de delante, en diagonal', x: 25, y: 84, a: [39, 92] },
          { n: 2, t: 'El 90 % del peso, aquí', x: 23, y: 60, a: [40, 72] },
          { n: 3, t: 'Golpeas con la tibia', x: 70, y: 42, a: [65, 63] },
        ] },
        drill: { text: 'Patada lenta y al aire. Lo importante es el paso.', trabajo: 40, descanso: 20, series: ['Solo el paso en diagonal', 'Paso y patada lenta', 'Con la otra pierna', '1-2 y low kick'] },
        commonErrors: [
          { clip: 'error-low-kick', error: 'Pateas desde el sitio, sin salir.', correction: 'Primero sal en diagonal. Después, patea. Practica diez veces solo el paso.' },
          { error: 'Golpeas con el pie.', correction: 'Acércate un poco más: el contacto es con la tibia. En casa, patea siempre al aire.' },
        ],
        check: [
          'El pie de delante sale hacia fuera, en diagonal.',
          'Noto casi todo el peso en esa pierna.',
          'Después de patear vuelvo a la guardia sin tropezar.',
        ],
        integrate: 'Jab, cross y low kick, despacio. Las manos tapan la patada.',
        foundation: [
          'El paso en diagonal te saca de la línea de los golpes y deja sitio para que la cadera gire.',
          'Con casi todo el peso en una pierna, la otra sale suelta y rápida.',
        ],
      },
      {
        id: 'middle-kick', clave: '0-6', dia: 2,
        title: 'Middle kick (patada media)', nombre: 'Middle kick', short: 'La patada al cuerpo',
        key: 'Te elevas de puntillas, metes la cintura y sueltas la pierna.',
        objective: 'Patear a media altura con la fuerza de la cadera.',
        lema: 'Cintura · Giro · Equilibrio',
        test: 'Haz 5 patadas lentas al aire con cada pierna. El pie de apoyo gira de puntillas y recuperas la base sin saltitos.',
        clips: [{ id: 'middle-kick', title: 'La patada en cuatro tiempos', cerca: [55.3, 75.5, 2.3] }],
        steps: [
          { title: 'Avanza con el pie de delante', text: 'Un paso corto. Ese pie va a ser tu apoyo.', t: 0, foto: 'middle-kick-1' },
          { title: 'Elévate de puntillas', text: 'Así el pie puede girar y la cadera sube.', t: 3.6, foto: 'middle-kick-2' },
          { title: 'Mete la cintura', text: 'Rótala hacia donde va la patada.', t: 7.34, foto: 'middle-kick-3' },
          { title: 'Suelta la pierna', text: 'Relajada. Para equilibrarte, el tronco se inclina hacia atrás y el brazo de atrás se estira hacia delante. Después recoge la pierna y vuelve a la guardia.', t: 10.27, foto: 'middle-kick-4' },
        ],
        lamina: { img: 'middle-kick', marcas: [
          { n: 1, t: 'Paso corto', x: 23, y: 86, a: [35.5, 92] },
          { n: 2, t: 'De puntillas', x: 60, y: 84, a: [40, 90] },
          { n: 3, t: 'La cintura entra', x: 20, y: 52, a: [36, 41] },
          { n: 4, t: 'Suelta la pierna', x: 68, y: 50, a: [65, 31] },
        ] },
        drill: { text: 'Cuenta los cuatro tiempos en voz alta.', trabajo: 40, descanso: 20, series: ['Puntillas y cintura, sin patear', 'Los cuatro tiempos', 'Con la otra pierna', '1-2 y middle'] },
        commonErrors: [
          { clip: 'error-middle-kick', error: 'El pie de apoyo se queda plano.', correction: 'Sube de puntillas antes de girar. Si el pie no gira, lo sufre la rodilla.' },
          { error: 'Quieres patear alto desde el primer día.', correction: 'Empieza a la altura de la cintura. La altura llega con la movilidad (lección 9).' },
        ],
        check: [
          'Estoy de puntillas cuando la pierna sale.',
          'La cintura gira antes que la pierna.',
          'Vuelvo a la guardia sin dar saltitos.',
        ],
        integrate: 'Jab, cross y middle. Lo vas a usar en el entrenamiento de esta semana.',
        foundation: [
          'De puntillas, el apoyo gira casi sin roce. La cadera puede entrar entera y detrás va el peso del cuerpo.',
          'La pierna llega la última. Si sale antes que la cintura, pegas solo con la pierna.',
        ],
      },
      {
        id: 'entreno-3', dia: 3, tipo: 'entreno',
        title: 'Entrenamiento 3', short: 'Tres patadas y vuelta a la guardia',
        key: 'Patea a la altura que controles. Lo difícil no es subir la pierna: es volver a la guardia.',
        objective: 'Practicar las tres patadas y volver siempre a la guardia.',
        trabajo: 45, descanso: 25,
        steps: [
          { title: 'Zancadas laterales', text: 'A un lado y al otro. Abre la cadera antes de patear.', clip: 'zancadas' },
          { title: '1-2', text: 'Que las manos no se olviden.', clip: 'uno-dos' },
          { title: 'Frontales', text: 'Teeps seguidos: rodilla a la cintura y estira. Alterna las piernas.', clip: 'frontales-serie' },
          { title: 'Low kick', text: 'Sal en diagonal y patea. A mitad de la ronda, cambia de pierna.', clip: 'low-kick-serie' },
          { title: 'Middle kick', text: 'De puntillas y con la cintura. Alterna las piernas.', clip: 'patadas-serie' },
          { title: 'Teep y un paso atrás', text: 'Frena, recoge y aléjate.', clip: 'teep-serie' },
          { title: '1-2 y low kick', text: 'Primero las manos; la patada, sin parar.', clip: 'low-kick-serie' },
          { title: '1-2 y middle', text: 'Vuelve a la guardia antes de repetir.', clip: 'middle-serie' },
        ],
        check: [
          'Pateo y vuelvo a la guardia sin tropezar.',
          'Mi pie de apoyo gira en cada patada.',
          'He hecho las ocho rondas a mi ritmo.',
        ],
        despues: 'Graba cinco middles con cada pierna y mira solo el pie de apoyo: tiene que girar.',
      },
    ],
  },
  {
    id: '04', title: 'Semana 4',
    cambio: 'Mirar atrás y ver tu progreso',
    description: 'La rodilla, tu primera defensa y todo junto en una rutina que ya no se te olvida.',
    alAcabar: 'Entrenas 12 minutos por tu cuenta, de principio a fin.',
    lessons: [
      {
        id: 'rodillas', clave: '0-7', dia: 1,
        title: 'Rodillas', short: 'Potencia de cerca',
        key: 'La rodilla no solo sube: entra hacia delante con la cintura.',
        objective: 'Dar un rodillazo con la cadera, no solo con la pierna.',
        lema: 'Cadera · Punta · Cercanía',
        test: 'Haz 5 rodillas lentas con cada pierna y vuelve a la guardia después de cada una. Si pierdes el equilibrio, súbela menos.',
        clips: [{ id: 'rodillas', title: 'La entrada y la rodilla', cerca: [42.1, 75.6, 2] }],
        steps: [
          { title: 'Avanza y elévate', text: 'Da un paso con el pie de delante mientras subes de puntillas. Entre el 60 y el 70 % del peso va a ese pie.', t: 0, foto: 'rodillas-1' },
          { title: 'Mete la cintura', text: 'La cadera entra hacia delante y el tronco se echa hacia atrás. Ahí está la fuerza.', t: 4.94, foto: 'rodillas-2' },
          { title: 'Afila la rodilla', text: 'Lleva el talón hacia el trasero, como si quisieras tocarlo. La rodilla llega en punta.', t: 8.3, foto: 'rodillas-3' },
          { title: 'Vuelve a la guardia', text: 'Baja la pierna con control y colócate.', t: 10.8, foto: 'rodillas-4' },
        ],
        lamina: { img: 'rodillas', marcas: [
          { n: 1, t: 'De puntillas, con el 60-70 % del peso', x: 22, y: 82, a: [36, 92.5] },
          { n: 2, t: 'La cintura entra', x: 22, y: 30, a: [36.5, 38] },
          { n: 3, t: 'Talón hacia el trasero', x: 21, y: 55, a: [42, 53] },
        ] },
        drill: { text: 'Paso, puntillas, rodilla y vuelta.', trabajo: 40, descanso: 20, series: ['Paso y puntillas', 'Añade la rodilla', 'Con la otra pierna', '1-2 y rodilla'] },
        commonErrors: [
          { clip: 'error-rodillas', error: 'Subes la rodilla y la cadera se queda atrás.', correction: 'Piensa en empujar hacia delante, no en levantar la pierna.' },
          { error: 'Pierdes el equilibrio al bajar.', correction: 'Haz la rodilla más baja hasta que puedas volver a la guardia con control.' },
        ],
        check: [
          'Subo de puntillas al entrar.',
          'La cintura va hacia delante.',
          'El talón se acerca al trasero.',
        ],
        integrate: 'Jab, cross y rodilla de atrás.',
        foundation: [
          'De cerca no hay sitio para estirar una patada. La rodilla no necesita espacio: necesita cadera.',
          'Cuanto más doblas la pierna, más en punta llega la rodilla y menos camino recorre.',
        ],
      },
      {
        id: 'bloqueo', dia: 1,
        title: 'Bloqueo de patada', short: 'Defiende y responde',
        key: 'Sube la rodilla y deja las manos donde están.',
        objective: 'Parar una patada con la pierna y devolverla al momento.',
        lema: 'Rodilla · Equilibrio · Respuesta',
        test: 'Sube la rodilla 5 veces con cada pierna y aguanta un segundo arriba. Si se te baja la mano o te echas hacia atrás, súbela menos.',
        clips: [{ id: 'bloqueo', title: 'Bloqueas y devuelves la patada', lento: true }],
        steps: [
          { title: 'Pasa el peso a una pierna', text: 'La que va a bloquear se queda ligera, lista para subir.', t: 1, foto: 'bloqueo-1', quieto: true },
          { title: 'Sube la rodilla', text: 'Hasta que casi toque el codo. La tibia es tu escudo y las manos siguen en la cara.', t: 1.23, foto: 'bloqueo-2', quieto: true },
          { title: 'Baja el pie atrás', text: 'Pisa y coge impulso. Si te quedas con la pierna en el aire, pierdes la respuesta.', t: 1.6, foto: 'bloqueo-3', quieto: true },
          { title: 'Devuelve la patada', text: 'Con la misma pierna y metiendo la cintura.', t: 2, foto: 'bloqueo-4', quieto: true },
        ],
        drill: { text: 'Al aire y sin prisa. Lo primero es no perder el equilibrio.', trabajo: 40, descanso: 20, series: ['Sube la rodilla y baja', 'Con la otra pierna', 'Bloquea y devuelve la patada', '1-2, bloquea y devuelve'] },
        commonErrors: [
          { clip: 'error-bloqueo', error: 'Bajas la mano para parar la patada.', correction: 'La para la pierna. Si la mano baja, dejas la cara libre.' },
          { error: 'Te echas hacia atrás al subir la rodilla.', correction: 'Mantén el tronco recto. Si te cuesta, súbela un poco menos.' },
        ],
        check: [
          'La rodilla llega cerca del codo.',
          'Las manos no se separan de la cara.',
          'Devuelvo la patada sin perder el equilibrio.',
        ],
        integrate: 'Después de cada 1-2, sube la rodilla. Es cuando suele llegar la patada de vuelta.',
        foundation: [
          'Una patada baja hace daño cuando te pilla con el peso en esa pierna. Si la levantas, el golpe da en la tibia y la pierna cede en lugar de aguantarlo.',
          'Por eso en la guardia llevas poco peso delante: esa pierna ya está lista para subir.',
          'Con otra persona, hazlo despacio y con espinilleras.',
        ],
      },
      {
        id: 'manos-y-piernas', dia: 2,
        title: 'Combinaciones con patada y rodilla', nombre: 'Manos y piernas', short: 'Golpes que acaban en patada',
        key: 'Las manos abren el camino y la pierna termina.',
        objective: 'Acabar una combinación con patada o rodilla sin parar en medio.',
        lema: 'Manos · Paso · Pierna',
        test: 'Haz cinco veces 1-2-3 y middle, muy despacio. Cuenta en voz alta: si el ritmo se rompe antes de la patada, baja la velocidad.',
        clips: [
          { id: 'manos-y-piernas', title: '1-2-3 y middle' },
          { id: 'rodilla-y-crochet', title: 'Rodilla y crochet' },
        ],
        steps: [
          { title: 'Empieza con 1-2-3', text: 'Jab, cross y crochet, como en la semana 2.', t: 0.35, foto: 'manos-y-piernas-1', quieto: true },
          { title: 'Pisa', text: 'Sin pararte, un paso corto con el pie de delante. Es el apoyo de la patada.', t: 1.03, foto: 'manos-y-piernas-2', quieto: true },
          { title: 'Middle con la de atrás', text: 'De puntillas, entra la cintura y sueltas la pierna.', t: 1.43, foto: 'manos-y-piernas-3', quieto: true },
          { title: 'Deja que el cuerpo gire', text: 'Al aire no hay nada que frene la patada. Da la vuelta entera y vuelve a la guardia.', t: 1.8, foto: 'manos-y-piernas-4', quieto: true },
          { title: 'Prueba con la rodilla', text: 'Sube la rodilla y, al apoyar el pie, sale el crochet.', clip: 1, t: 1.3, foto: 'rodilla-y-crochet-1', quieto: true },
        ],
        drill: { text: 'Si te paras en medio, ve más lento.', trabajo: 40, descanso: 20, series: ['1-2 y low kick', '1-2-3 y middle', 'Rodilla y crochet', 'Las que quieras'] },
        commonErrors: [
          { error: 'Te paras antes de patear.', correction: 'El paso corto une las dos partes: pisa mientras vuelve la última mano.' },
          { clip: 'error-manos-y-piernas', error: 'Al patear bajas las dos manos.', correction: 'Un brazo te equilibra. El otro se queda en la cara.' },
        ],
        check: [
          'Paso de las manos a la patada sin parar.',
          'El pie de apoyo gira cuando pateo.',
          'Vuelvo a la guardia antes de repetir.',
        ],
        integrate: 'Inventa una tuya con dos golpes y una patada. Repítela hasta que salga sola.',
        foundation: [
          'Quien se cubre la cara deja libres las piernas y las costillas. Por eso los golpes y las patadas funcionan mejor juntos.',
        ],
      },
      {
        id: 'salir', dia: 2,
        title: 'Pivote y paso lateral', nombre: 'Salir por el lado', short: 'Pega y no te quedes delante',
        key: 'Después de pegar, no te quedes donde estabas.',
        objective: 'Cambiar de sitio con los pies sin bajar la guardia.',
        lema: 'Pegar · Girar · Salir',
        test: 'Marca en el suelo dónde estás. Haz un 1-2, pivota y mira: tienes que acabar en otro sitio y en guardia.',
        clips: [
          { id: 'paso-lateral-jab', title: 'Paso lateral y jab', lento: true },
          { id: 'pivote', title: 'Cambio de guardia y pivote', lento: true },
        ],
        steps: [
          { title: 'Paso lateral y jab', text: 'Sal hacia un lado y pega con la mano de delante en cuanto pisas.', t: 0.7, foto: 'paso-lateral-jab-1', quieto: true },
          { title: 'Cambia de guardia', text: 'Un salto muy corto: el pie de atrás pasa delante y el de delante, atrás.', clip: 1, t: 1.1, foto: 'pivote-1', quieto: true },
          { title: 'Pisa', text: 'Apoya el pie de delante y dobla un poco la rodilla. Vas a girar sobre él.', clip: 1, t: 1.7, foto: 'pivote-2', quieto: true },
          { title: 'Gira', text: 'El de delante pivota sobre la punta y el de atrás dibuja un arco por detrás.', clip: 1, t: 2, foto: 'pivote-3', quieto: true },
          { title: 'Acaba en guardia', text: 'Miras hacia otro lado, con los pies y las manos como al principio.', clip: 1, t: 2.3, foto: 'pivote-4', quieto: true },
        ],
        lamina: { img: 'pivote' },
        drill: { text: 'Empieza sin girar del todo. Un cuarto de vuelta ya te saca de delante.', trabajo: 40, descanso: 20, series: ['Paso lateral y jab', 'Cambio de guardia, sin girar', 'Pisa y gira', '1-2 y sal por un lado'] },
        commonErrors: [
          { error: 'Giras con el pie plano.', correction: 'Levanta un poco el talón. Si el pie no gira, lo sufre la rodilla.' },
          { clip: 'error-salir', error: 'Al girar se te juntan los pies.', correction: 'El de atrás acaba separado, como en tu guardia.' },
        ],
        check: [
          'Giro sobre la punta del pie.',
          'Acabo en guardia, con los pies separados.',
          'Las manos no bajan cuando me muevo.',
        ],
        integrate: '1-2, pivota y otro 1-2 desde el sitio nuevo.',
        foundation: [
          'De frente os podéis pegar los dos. Un paso a un lado basta para que tú llegues y la otra persona tenga que recolocarse.',
        ],
      },
      {
        id: 'rutina', clave: '2-1', dia: 3, tipo: 'entreno',
        title: 'Rutina técnica en solitario', nombre: 'Entrenamiento 4', short: 'La rutina completa',
        key: 'Ocho rondas, sin nada de material. Antes, muévete en guardia un par de minutos para entrar en calor.',
        objective: 'Hacer una rutina completa por tu cuenta, sin material.',
        trabajo: 60, descanso: 30,
        steps: [
          { title: '30 patadas con cada pierna', text: 'Al aire y a la altura que controles.', clip: 'patadas-serie' },
          { title: 'Frontales', text: 'Alternando las piernas.', clip: 'frontales-serie' },
          { title: 'Jab en las dos guardias', text: 'A mitad de la ronda, cambia de guardia.', clip: 'jab-serie' },
          { title: '1-2', text: 'Jab y cross.', clip: 'uno-dos' },
          { title: 'Pateo y bloqueo', text: 'Bloquea, pisa y devuelve la patada. Con las dos piernas.', clip: 'bloqueo' },
          { title: 'Crochets', text: 'Con las dos manos, girando la cadera en cada uno.', clip: 'crochets-serie' },
          { title: '1-2-3 y middle', text: 'Jab, cross, crochet y patada con la pierna de atrás.', clip: 'manos-y-piernas' },
          { title: '30 rodillas con cada pierna', text: 'Las últimas. Manos arriba hasta el final.', clip: 'rodillas-serie' },
        ],
        check: [
          'He hecho la rutina entera.',
          'Sé qué toca en cada ronda sin mirar la pantalla.',
          'Termino con las manos arriba.',
        ],
        despues: 'Vuelve a grabar medio minuto de 1-2 y ponlo al lado del vídeo de la semana 1. La rutina ya es tuya: repítela dos o tres días por semana.',
      },
    ],
  },
  {
    id: 'extra', title: 'Extra',
    cambio: 'Si además vas al gimnasio',
    description: 'Para que la fuerza que ganas con las pesas llegue al golpe. No hace falta para terminar el curso.',
    lessons: [
      {
        id: 'fuerza', clave: '2-2', dia: 0,
        title: 'Transferencia de fuerza y escalera avanzada', nombre: 'Que la fuerza llegue al golpe', short: 'Siete ejercicios para pegar más fuerte',
        key: 'La pegada viene de la explosividad: velocidad, coordinación y transferencia de fuerza.',
        objective: 'Convertir la fuerza que ya tienes en pegada.',
        lema: 'Velocidad · Coordinación · Fuerza',
        test: 'Empieza por el swing y las zancadas sin saltar. Añade los ejercicios explosivos solo si controlas el aterrizaje y no te duele nada.',
        material: 'Pesa rusa, balón medicinal y un par de mancuernas ligeras.',
        clips: [{ id: 'fuerza', title: 'Los siete ejercicios', y: 22 }],
        steps: [
          { title: 'Sentadilla con pesa', text: 'Baja con la espalda recta y sube empujando el suelo.', t: 0, foto: 'transferencia-1' },
          { title: 'Power slam', text: 'Sube el balón por encima de la cabeza y estréllalo contra el suelo. Conecta piernas, cadera y torso.', t: 8.1, foto: 'transferencia-2' },
          { title: 'Hombros y velocidad', text: 'Golpes con muy poco peso y, después, empuja las mancuernas por encima de la cabeza.', t: 15.1, foto: 'transferencia-3' },
          { title: 'Swing con pesa', text: 'Pegas con las manos, pero boxeas con los pies: el impulso sale de las piernas y la cadera.', t: 22.4, foto: 'transferencia-4' },
          { title: 'Rodilla con balón', text: 'Lleva la pierna atrás y sube la rodilla con el balón en las manos. Explosividad, técnica y equilibrio.', t: 29.3, foto: 'transferencia-5' },
          { title: 'Core con giro', text: 'En el suelo, con los pies en el aire, lleva el balón de un lado a otro. El core se trabaja todos los días.', t: 32, foto: 'transferencia-6' },
          { title: 'Zancadas con salto', text: 'Dan fuerza y control a los músculos que te estabilizan. Si aún te cuesta el equilibrio, hazlas sin saltar.', t: 35.2, foto: 'transferencia-7' },
        ],
        drill: { text: 'Uno por ronda. Si te falta material, pasa al siguiente.', trabajo: 40, descanso: 40, series: ['Sentadilla con pesa', 'Power slam', 'Hombros y velocidad', 'Swing con pesa', 'Rodilla con balón', 'Core con giro', 'Zancadas con salto'] },
        commonErrors: [
          { error: 'Usas demasiado peso y te mueves lento.', correction: 'Aquí manda la velocidad. Quita peso hasta que puedas ser explosivo.' },
          { error: 'Arqueas la espalda.', correction: 'Aprieta el abdomen antes de cada repetición.' },
        ],
        check: [
          'Cada repetición es rápida, no pesada.',
          'Aterrizo suave y sin perder el equilibrio.',
          'Tengo espacio libre alrededor antes de lanzar el balón.',
        ],
        integrate: 'Al terminar, haz una ronda de 1-2 al aire y nota la diferencia.',
        foundation: [
          'Puedes entrenar duro y seguir pegando flojo. El problema no es la fuerza: es cómo la entrenas.',
          'El power slam activa las fibras rápidas, las de los golpes explosivos, y fortalece el giro del torso, que es lo que conecta las piernas con el puño.',
        ],
      },
    ],
  },
];
