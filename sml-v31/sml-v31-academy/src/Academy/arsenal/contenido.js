// Qué piezas hay y desde dónde se ven. Los movimientos están en posturas.js y lo que se lee en la lección, en server/codosContent.mjs. `mira` y `sube`: desde dónde se ve, en grados (0, de frente; 90, mirando a la derecha de la pantalla).
export const CODOS = [
  { id: 'diagonal', nombre: 'Codo diagonal', dura: 2.5, t: 1.05, traza: [-0.21, 0.13], mira: 24 },
  { id: 'horizontal', nombre: 'Codo horizontal', dura: 2.5, t: 1.05, traza: [-0.21, 0.13], mira: 24 },
  { id: 'ascendente', nombre: 'Codo ascendente', dura: 2.5, t: 1.05, traza: [-0.24, 0], mira: 52 },
  { id: 'lanza', nombre: 'Codo en lanza', dura: 2.7, t: 1.15, traza: [-0.20, 0], mira: 70 },
  { id: 'atras', nombre: 'Codo hacia atrás', dura: 2.7, t: 1.20, traza: [-0.32, 0], mira: 80 },
  { id: 'descendente', nombre: 'Codo descendente', dura: 2.7, t: 1.20, traza: [-0.21, 0.12], mira: 62 },
  { id: 'giro', nombre: 'Codo en giro', dura: 3.5, t: 1.55, traza: [-0.36, 0], mira: 40, sube: 14 },
];

export const CARA = 'cara', CUERPO = 'cuerpo', PIERNA = 'pierna';
export const COMBOS = [
  { id: 'combo-1', p: ['1', 'teep', 'mid'], donde: [CARA, CUERPO, CUERPO], golpes: ['Jab', 'Teep de delante', 'Patada'] },
  { id: 'combo-2', p: ['1', '2', '3', 'mid'], donde: [CARA, CARA, CARA, CUERPO], golpes: ['Jab', 'Cross', 'Crochet', 'Patada'] },
  { id: 'combo-3', p: ['1', 'coi', 'rod', 'cod'], donde: [CARA, CARA, CUERPO, CARA], golpes: ['Jab', 'Codo', 'Rodilla', 'Codo'] },
  { id: 'combo-4', p: ['1', '2c', '3', 'low'], donde: [CARA, CUERPO, CARA, PIERNA], golpes: ['Jab', 'Cross al cuerpo', 'Crochet', 'Low kick'] },
  { id: 'combo-5', p: ['dev', '2', '3', 'mid'], donde: [CUERPO, CARA, CARA, CUERPO], golpes: ['Switch kick', 'Cross', 'Crochet', 'Patada'] },
].map((c, i) => ({ ...c, nombre: `Combo ${i + 1}` }));
