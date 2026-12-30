// Lo que se lee en el arsenal. Los movimientos están en posturas.js. `mira` y `sube`: desde dónde se ve, en grados (0, de frente; 90, mirando a la derecha de la pantalla).
export const CODOS = [
  { id: 'diagonal', thai: 'Sok Tee', nombre: 'Codo diagonal', dura: 2.5, t: 1.05, traza: [-0.21, 0.13], mira: 24, texto: 'Baja en diagonal, de fuera hacia dentro, y cruza la cara.', clave: 'Sube el codo por encima del hombro antes de soltarlo. La cadera gira y el pie de atrás pivota.' },
  { id: 'horizontal', thai: 'Sok Taad', nombre: 'Codo horizontal', dura: 2.5, t: 1.05, traza: [-0.21, 0.13], mira: 24, texto: 'Cruza de lado a lado, a la altura de la cara.', clave: 'Como un crochet más corto: el brazo doblado del todo y el codo a la altura del hombro.' },
  { id: 'ascendente', thai: 'Sok Ngat', nombre: 'Codo ascendente', dura: 2.5, t: 1.05, traza: [-0.24, 0], mira: 52, texto: 'Sube recto por el centro, hacia la barbilla.', clave: 'Empujan las piernas. La mano pasa junto a la oreja, como si te peinaras hacia atrás.' },
  { id: 'lanza', thai: 'Sok Phung', nombre: 'Codo en lanza', dura: 2.7, t: 1.15, traza: [-0.20, 0], mira: 70, texto: 'Va recto hacia delante, con la punta del codo.', clave: 'Entra con un paso y con todo el cuerpo. La mano queda pegada a la cabeza y te cubre.' },
  { id: 'atras', thai: 'Sok Krathung', nombre: 'Codo hacia atrás', dura: 2.7, t: 1.20, traza: [-0.32, 0], mira: 80, texto: 'El brazo se cruza por delante y el codo vuelve hacia fuera y hacia atrás.', clave: 'Mira antes de soltarlo. El cuerpo gira con el codo: no es solo el hombro.' },
  { id: 'descendente', thai: 'Sok Sap', nombre: 'Codo descendente', dura: 2.7, t: 1.20, traza: [-0.21, 0.12], mira: 62, texto: 'Cae de arriba abajo.', clave: 'Te pones de puntillas para cargarlo y dejas caer el peso a la vez que baja.' },
  { id: 'giro', thai: 'Sok Klap', nombre: 'Codo en giro', dura: 3.5, t: 1.55, traza: [-0.36, 0], mira: 40, sube: 14, texto: 'Giras por la espalda y el codo de atrás llega en horizontal.', clave: 'Pisa cruzado con el pie de delante y gira primero la cabeza. No pegues hasta que lo veas.' },
];

export const CARA = 'cara', CUERPO = 'cuerpo', PIERNA = 'pierna';
export const COMBOS = [
  { id: 'combo-1', p: ['1', 'teep', 'mid'], donde: [CARA, CUERPO, CUERPO], golpes: ['Jab', 'Teep de delante', 'Patada'], clave: 'El jab le tapa la vista, el teep lo aparta y la patada llega en la distancia que has creado.' },
  { id: 'combo-2', p: ['1', '2', '3', 'mid'], donde: [CARA, CARA, CARA, CUERPO], golpes: ['Jab', 'Cross', 'Crochet', 'Patada'], clave: 'Tres golpes arriba para que suba las manos. La patada va al hueco que deja abajo.' },
  { id: 'combo-3', p: ['1', 'coi', 'rod', 'cod'], donde: [CARA, CARA, CUERPO, CARA], golpes: ['Jab', 'Codo', 'Rodilla', 'Codo'], clave: 'El jab te mete en la distancia corta. Desde ahí, codo de delante, rodilla y codo de atrás.' },
  { id: 'combo-4', p: ['1', '2c', '3', 'low'], donde: [CARA, CUERPO, CARA, PIERNA], golpes: ['Jab', 'Cross al cuerpo', 'Crochet', 'Low kick'], clave: 'Arriba, abajo, arriba y abajo. Para el cross al cuerpo, baja con las rodillas.' },
  { id: 'combo-5', p: ['dev', '2', '3', 'mid'], donde: [CUERPO, CARA, CARA, CUERPO], golpes: ['Switch kick', 'Cross', 'Crochet', 'Patada'], clave: 'Cambias los pies en el sitio y patea la pierna de delante. Al bajar el pie, ya sale el cross.' },
].map((c, i) => ({ ...c, nombre: `Combo ${i + 1}` }));

export const MOVILIDAD = {
  sentadilla: { nombre: 'Sentadilla abierta', clave: 'Puntas hacia fuera y rodillas en la línea de los pies. Baja hasta donde llegues sin redondear la espalda.' },
  lado: { nombre: 'Zancada, de lado a lado', clave: 'Gira hacia un pie y estira la otra pierna detrás. Pasa por el centro sin subir.' },
  rodilla: { nombre: 'Rodilla arriba y abre', clave: 'Sube la rodilla por el centro y ábrela hacia fuera. El pie de apoyo no se mueve.' },
  atras: { nombre: 'Manos al suelo, pierna atrás', clave: 'Sube la pierna estirada y después dobla la rodilla y abre la cadera.' },
  rodillas: { nombre: 'De rodillas, un pie delante', clave: 'Lleva la cadera hacia delante con la espalda recta. Lo notas delante, en la pierna de atrás.' },
  cosaca: { nombre: 'Sentadilla cosaca y giro', clave: 'Siéntate sobre una pierna con la otra estirada. Después, gira el pecho hacia la pierna estirada.' },
  puente: { nombre: 'Manos al suelo, piernas abiertas', clave: 'Cadera alta. Camina con las manos hacia un pie y hacia el otro.' },
};

export const PARTES = [
  { id: 'codos', pestana: '7 codos', titulo: 'Los 7 codos del Muay Thai', texto: 'Míralos uno a uno. La línea es el camino del codo y el aro, el punto con el que golpeas.' },
  { id: 'combos', pestana: '5 combos', titulo: '5 combos para empezar', texto: 'Primero despacio y después a su ritmo. En cada golpe, a dónde va: cara, cuerpo o pierna.' },
  { id: 'movilidad', pestana: 'Movilidad de cadera', titulo: 'Rutina de cadera, a los dos lados', texto: 'Siete movimientos seguidos para que la patada suba. En casa y sin material. Repítela dos o tres veces.' },
];
