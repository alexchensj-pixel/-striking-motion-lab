// LOS COMBOS DEL ENTRENADOR SML. No salen de ningún vídeo ajeno: salen de las lecciones y de sus propias reglas.
// Cada combo es: ENTRA o PEGA → (defiende) → SAL. Lados de una persona diestra, con la pierna izquierda delante.
// Para el low, el entrenador lleva el escudo en la mano izquierda: en esos combos no hay nada que tenga que hacer con ella (ni crochet tuyo ni ataque suyo).
//   p: piezas en orden · nuevo: lo único que se añade · de: el combo del que viene · lec: la lección de donde sale cada cosa · mio: no sale tal cual en ninguna lección, es una mezcla de las suyas
export const PIEZA = {
  '1': { n: '1', que: 'jab', lado: 'I', clase: 'mano', lec: 'jab' }, '2': { n: '2', que: 'cross', lado: 'D', clase: 'mano', lec: 'cross' }, '3': { n: '3', que: 'crochet de delante', lado: 'I', clase: 'mano', lec: 'crochet' },
  up: { n: 'uppercut', que: 'uppercut de atrás', lado: 'D', clase: 'mano', lec: 'uppercut' }, upi: { n: 'uppercut', que: 'uppercut de delante', lado: 'I', clase: 'mano', lec: 'uppercut' }, crd: { n: 'crochet atrás', que: 'crochet de atrás', lado: 'D', clase: 'mano', lec: 'crochet' },
  teep: { n: 'teep', que: 'teep de delante', lado: 'I', clase: 'pierna', lec: 'teep' }, low: { n: 'low', que: 'low kick de atrás', lado: 'D', clase: 'pierna', lec: 'low-kick' }, mid: { n: 'middle', que: 'middle de atrás', lado: 'D', clase: 'pierna', lec: 'middle-kick' }, rod: { n: 'rodilla', que: 'rodilla de atrás', lado: 'D', clase: 'pierna', lec: 'rodillas' },
  esd: { n: 'esquiva →', que: 'esquiva a la derecha', lado: 'D', clase: 'defensa', lec: 'esquiva' }, esi: { n: '← esquiva', que: 'esquiva a la izquierda', lado: 'I', clase: 'defensa', lec: 'esquiva' }, mld: { n: 'media luna →', que: 'media luna a la derecha', lado: 'D', clase: 'defensa', lec: 'media-luna' }, blo: { n: 'bloquea', que: 'sube la rodilla y bloquea', lado: 'I', clase: 'defensa', lec: 'bloqueo' },
  fuera: { n: 'fuera', que: 'un paso atrás', clase: 'pies', lec: 'juego-de-pies' }, entra: { n: 'entra', que: 'vuelve a entrar', clase: 'pies', lec: 'juego-de-pies' }, piv: { n: 'pivota', que: 'pivota y cambia de sitio', clase: 'pies', lec: 'salir' }, dev: { n: 'devuelve', que: 'devuelve la patada', lado: 'I', clase: 'pierna', lec: 'bloqueo' },
};
export const NIVELES = [
  { n: 1, titulo: 'Entra, pega y sal', idea: 'La mano que pega vuelve a la oreja. Después de pegar, no te quedas ahí.', pide: ['guardia', 'desplazamientos', 'jab', 'cross'], combos: [
    { id: '1a', p: ['1', 'fuera'], nuevo: 'El pie y el jab llegan a la vez' },
    { id: '1b', p: ['1', '1', 'fuera'], de: '1a', nuevo: 'El primero mide, el segundo te acerca', mio: true },
    { id: '1c', p: ['1', '2'], de: '1a', nuevo: 'Una mano va y la otra vuelve' },
    { id: '1d', p: ['1', '2', 'fuera'], de: '1c', nuevo: 'El paso atrás' },
    { id: '1e', p: ['1', '1', '2', 'fuera'], de: '1d', nuevo: 'Doble jab para entrar' },
    { id: '1f', p: ['1', '2', '1', 'fuera'], de: '1d', nuevo: 'Sales detrás de un jab', mio: true } ] },
  { n: 2, titulo: 'Tres y cuatro golpes', idea: 'Cada golpe prepara el siguiente: un lado y luego el otro.', pide: ['crochet', 'uppercut', 'combinaciones', 'juego-de-pies'], combos: [
    { id: '2a', p: ['2', '3'], de: '1c', nuevo: 'La vuelta del cross trae el crochet' },
    { id: '2b', p: ['1', '2', '3'], de: '2a', nuevo: 'El jab delante' },
    { id: '2c', p: ['1', '2', '3', 'fuera'], de: '2b', nuevo: 'El crochet sale mientras te vas' },
    { id: '2d', p: ['1', 'up'], de: '1c', nuevo: 'Uppercut en lugar de cross' },
    { id: '2e', p: ['1', '2', '3', '2'], de: '2b', nuevo: 'Un cross para cerrar', mio: true },
    { id: '2f', p: ['1', '2', '3', 'fuera', 'entra', 'up'], de: '2c', nuevo: 'Parece que acabas, y vuelves a entrar' } ] },
  { n: 3, titulo: 'Pega y que no te den', idea: 'Sales hacia la última mano que ha pegado y contestas con la mano de ese lado.', pide: ['esquiva', 'media-luna', 'pegar-y-esquivar', 'esquivar-y-responder'], combos: [
    { id: '3a', p: ['1', '2', 'esd'], de: '1c', nuevo: 'La esquiva' },
    { id: '3b', p: ['2', '1', 'esi'], de: '3a', nuevo: 'Lo mismo, hacia el otro lado' },
    { id: '3c', p: ['esd', 'up', '3'], de: '3a', nuevo: 'Contestas al subir' },
    { id: '3d', p: ['1', '2', 'esd', '2', '3'], de: '3a', nuevo: 'Pegas, esquivas y vuelves a pegar', mio: true },
    { id: '3e', p: ['1', '2', '3', 'esi'], de: '2b', nuevo: 'Acabas con la izquierda, sales a la izquierda' },
    { id: '3f', p: ['1', '2', 'mld', 'crd'], de: '3a', nuevo: 'Pasas por debajo y sale el crochet' } ] },
  { n: 4, titulo: 'Entran las piernas', idea: 'Las manos abren el camino y la pierna termina.', pide: ['teep', 'low-kick', 'middle-kick', 'manos-y-piernas'], combos: [
    { id: '4a', p: ['teep', 'fuera'], nuevo: 'Frenas y te alejas' },
    { id: '4b', p: ['teep', '1', '2'], de: '4a', nuevo: 'Al apoyar el pie, sale el jab', mio: true },
    { id: '4c', p: ['1', '2', 'low'], de: '1c', nuevo: 'La patada baja' },
    { id: '4d', p: ['1', '2', 'mid'], de: '4c', nuevo: 'La misma entrada, patada al cuerpo' },
    { id: '4e', p: ['1', '2', '3', 'mid'], de: '4d', nuevo: 'El crochet antes de la patada' },
    { id: '4f', p: ['1', '2', 'low', 'fuera'], de: '4c', nuevo: 'Terminas abajo y sales', mio: true } ] },
  { n: 5, titulo: 'Todo junto', idea: 'Atacas, te contestan, defiendes y vuelves a atacar.', pide: ['rodillas', 'bloqueo', 'salir'], combos: [
    { id: '5a', p: ['1', '2', 'rod', 'fuera'], de: '1d', nuevo: 'La rodilla, de cerca' },
    { id: '5b', p: ['rod', '3'], de: '5a', nuevo: 'Al apoyar el pie, el crochet' },
    { id: '5c', p: ['1', '2', 'blo', 'dev'], de: '4d', nuevo: 'Paras su patada y se la devuelves' },
    { id: '5d', p: ['1', '2', 'piv', '1', '2'], de: '1c', nuevo: 'Cambias de sitio y repites' },
    { id: '5e', p: ['1', '2', '3', 'esi', 'upi', 'mid'], de: '3e', nuevo: 'Contestas y acabas con la pierna', mio: true },
    { id: '5f', p: ['1', '2', 'mld', 'crd', '3', 'mid'], de: '3f', nuevo: 'El más completo: ataque, defensa y remate', mio: true } ] },
];
export const TODOS = NIVELES.flatMap((n) => n.combos.map((c) => ({ ...c, nivel: n.n })));
export const combo = (id) => TODOS.find((c) => c.id === id);
export const llevaEscudo = (piezas) => piezas.includes('low'); // el low se recibe en el escudo
export const escrito = (c) => c.p.map((x) => PIEZA[x].n).join(' · ');

// Qué combos corrigen cada fallo que se ve en su vídeo, y en qué se nota. El último movimiento, «toque», es la manopla que va a buscarle justo donde falla.
export const CORRIGE = {
  guardia: { combos: ['1d', '1f'], toque: true, aviso: 'Al acabar, la manopla te busca la cara. Si la mano no está en la oreja, lo notas.' },
  moverse: { combos: ['1d', '2f'], toque: true, aviso: 'Te mueves con las manos en la oreja. Al acabar, la manopla las busca.' },
  pegar: { combos: ['1c', '2b'], toque: true, aviso: 'Pega con una y deja la otra en la oreja: la manopla va a buscarla.' },
  acabar: { combos: ['1c', '2b'], toque: true, aviso: 'Después del último golpe, la mano vuelve a la oreja. Es cuando la manopla te busca.' },
  soltar: { combos: ['3a', '3b'], toque: true, aviso: 'Esquiva con las manos en la oreja. Al acabar, la manopla las busca.' },
  cargar: { combos: ['2d', '3c'], aviso: 'En el uppercut, la mano no pasa de las costillas. El impulso lo dan las piernas.' },
  fuera: { combos: ['1b', '1f'], aviso: 'La mano que pega vuelve a la oreja igual de rápido que ha salido.' },
  abrir: { combos: ['2a', '2b'], aviso: 'El crochet es corto: el codo se queda doblado.' },
  patear: { combos: ['4c', '4d'], toque: true, aviso: 'Después de la patada, la manopla te busca la cara. Una mano se queda en la oreja.' },
  rodilla: { combos: ['5a', '5c'], toque: true, aviso: 'Sube la rodilla sin mover las manos de la oreja.' },
  llegar: { combos: ['1a', '1e'], aviso: 'Llega con el pasito. La cabeza se queda encima de los pies.' },
  esquivar: { combos: ['3a', '3f'], aviso: 'Baja con las rodillas y sigue mirándome. Doblado no puedes contestar.' },
  cadera: { combos: ['5a', '5b'], aviso: 'Empuja la rodilla hacia delante. La cadera entra con ella.' },
  mirar: { combos: ['1d', '2c'], aviso: 'Mírame a mí, no a tus pies.' },
  cruzar: { combos: ['1a', '5d'], aviso: 'Pasos cortos: primero el pie más cercano, después el otro.' },
  juntos: { combos: ['1a', '5d'], aviso: 'Al entrar y al salir, los dos pies recorren lo mismo.' },
  largo: { combos: ['1b', '1e'], aviso: 'Dos pasos cortos en lugar de uno largo.' },
  apoyar: { combos: ['4a', '4f'], aviso: 'Después de patear, el pie vuelve atrás y separado.' },
  estirar: { combos: ['4a', '4b'], aviso: 'Primero, la rodilla a la cintura. Después, estira.' },
};
