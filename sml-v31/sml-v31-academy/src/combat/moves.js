// Las técnicas del laboratorio: en qué fases se divide cada una, qué se explica en cada fase y qué se señala.
// El movimiento sale de los datos del muñeco (src/Muneco/movimiento.js). `mov` es ese movimiento; `l`, 1 la forma correcta y 0 el fallo.
// Los textos siguen el método de las lecciones (server/academyContent.mjs). Tiempos en segundos.
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, k) => a.map((v) => v * k);
const entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// Las partes del cuerpo que se siguen o se señalan. L: izquierda (delante). R: derecha (atrás).
const at = {
  glove: (s) => (p) => p.arms[s].glove,
  elbow: (s) => (p) => p.arms[s].elbow,
  knee: (s) => (p) => p.legs[s].knee,
  ankle: (s) => (p) => p.legs[s].ankle,
  toe: (s) => (p) => p.legs[s].toe,
  heel: (s) => (p) => p.legs[s].heel,
  shin: (s, k = 0.7) => (p) => entre(p.legs[s].knee, p.legs[s].ankle, k),
  pelvis: (p) => p.pelvis,
  head: (p) => p.head,
};
const phase = (name, hasta, ver, cue) => ({ name, hasta, ver, cue }); // acaba en `hasta`; al tocarla se para en `ver`
const label = (text, donde, side, r = donde === at.pelvis ? 0.2 : donde === at.head ? 0.13 : 0.1) => ({ text, at: donde, side, r }); // r: lo que abulta esa parte

export const MOVES = {
  guardia: {
    label: 'Guardia',
    phases: [
      phase('Base', 0.65, 0.3, 'Pierna dominante atrás, a la anchura de los hombros. El pie de atrás mira en diagonal y el de delante, al frente. Rodillas un poco flexionadas.'),
      phase('Manos', 1.3, 1, 'Manos arriba, como si te pusieras una cinta alrededor de la cabeza. Codos cerrados, tocando las costillas.'),
      phase('Cabeza', 1.95, 1.6, 'Barbilla baja y mirada al frente, por encima de los guantes.'),
      phase('Peso', 2.6, 2.3, 'Más peso en la pierna de atrás. La de delante queda ligera para bloquear o mantener la distancia.'),
    ],
    labels: [label('Manos', at.glove('L'), 1), label('Codos cerrados', at.elbow('R'), -1), label('Peso atrás', at.knee('R'), -1)],
  },
  desplazamientos: {
    label: 'Pasos', effectors: [at.toe('L'), at.toe('R')],
    phases: [
      phase('Primer pie', 0.62, 0.42, 'Se mueve primero el pie más cercano a donde vas. Hacia la izquierda, el izquierdo.'),
      phase('Segundo pie', 1.02, 0.8, 'El otro acompaña y recorre lo mismo. Los pies ni se cruzan ni se juntan.'),
      phase('En guardia', 1.38, 1.2, 'Recuperas la postura: la misma distancia entre los pies y las manos arriba.'),
      phase('Vuelta', 2.6, 1.55, 'Hacia la derecha, al revés: primero el derecho y después el izquierdo.'),
    ],
    labels: [label('Pie izquierdo', at.toe('L'), 1), label('Pie derecho', at.toe('R'), -1)],
  },
  jab: {
    label: 'Jab', effectors: [at.glove('L')], impacts: [{ t: 1 }], target: { w: 0.28, h: 0.3 },
    phases: [
      phase('Guardia', 0.34, 0.15, 'Manos arriba, codos cerrados y el peso en la pierna de atrás.'),
      phase('Extensión', 0.68, 0.52, 'Un pasito corto a la vez que sale la mano de delante. La fuerza viene de impulsarte con el pie de atrás.'),
      phase('Impacto', 1.3, 1, 'Los nudillos, alineados con el hombro y a la altura de la barbilla. El puño gira un poco al final y la otra mano sigue en la oreja.'),
      phase('Retorno', 2.6, 1.5, 'La mano vuelve por el mismo camino y recuperas la guardia antes de repetir.'),
    ],
    labels: [label('Mano delantera', at.glove('L'), 1), label('Impulso', at.heel('R'), -1), label('Rodilla detrás del pie', at.knee('L'), 1)],
  },
  cross: {
    label: 'Cross', effectors: [at.glove('R')], impacts: [{ t: 1 }], target: { w: 0.28, h: 0.3 },
    phases: [
      phase('Guardia', 0.36, 0.15, 'Desde la guardia, con el peso en la pierna de atrás.'),
      phase('Giro', 0.7, 0.54, 'Empujas el suelo con el pie de atrás y lo giras: el talón se levanta. La cadera rota fuerte y arrastra al resto del cuerpo.'),
      phase('Impacto', 1.3, 1, 'El hombro de atrás sale hacia delante y el brazo se estira del todo. La mano de delante no se mueve de la oreja.'),
      phase('Retorno', 2.6, 1.5, 'Se deshace el giro y la mano vuelve a la oreja.'),
    ],
    labels: [label('Mano trasera', at.glove('R'), 1), label('Cadera', at.pelvis, -1), label('Pivote', at.heel('R'), -1)],
  },
  crochet: {
    label: 'Crochet', effectors: [at.glove('L')], impacts: [{ t: 1.05 }], target: { w: 0.3, h: 0.3 },
    phases: [
      phase('Guardia', 0.4, 0.15, 'De cerca: es un golpe corto.'),
      phase('Giro', 0.74, 0.56, 'Aprietas el pie de delante contra el suelo y el talón se levanta. La cadera gira y el peso pasa al pie de atrás.'),
      phase('Impacto', 1.36, 1.05, 'Codo doblado, puño firme y brazo más o menos a la altura de la barbilla. La otra mano sigue en la oreja.'),
      phase('Retorno', 2.6, 1.55, 'Se deshace el giro, la mano vuelve a la oreja y recuperas la base.'),
    ],
    labels: [label('Codo doblado', at.elbow('L'), 1), label('Cadera', at.pelvis, -1), label('Pivote', at.heel('L'), 1)],
  },
  uppercut: {
    label: 'Uppercut', effectors: [at.glove('R')], impacts: [{ t: 1.35 }],
    phases: [
      phase('Paso', 0.52, 0.36, 'Sacas un pie hacia fuera. El otro se queda donde está.'),
      phase('Carga', 1.02, 0.8, 'El peso cae un momento en la pierna que no se ha movido. La flexionas y bajas la mano de ese lado, no más allá de las costillas.'),
      phase('Impacto', 1.58, 1.35, 'Estiras esa pierna y la cadera gira. El puño sube con el codo doblado y pegado al cuerpo, hacia la barbilla.'),
      phase('Retorno', 2.6, 1.7, 'La mano vuelve a la oreja y los pies, a su sitio.'),
    ],
    labels: [label('Codo pegado', at.elbow('R'), -1), label('Cadera', at.pelvis, 1), label('Empuja el suelo', at.heel('R'), -1)],
  },
  combinaciones: {
    label: '1-2-3', effectors: [at.glove('L'), at.glove('R')], impacts: [{ t: 0.52 }, { t: 0.97, de: 1 }, { t: 1.48 }], numerados: true,
    phases: [
      phase('Jab', 0.7, 0.52, 'Con la mano de delante. Mide la distancia y tapa la vista.'),
      phase('Cross', 1.18, 0.97, 'Sale mientras el jab vuelve a la oreja. Una mano va y la otra viene.'),
      phase('Crochet', 1.7, 1.48, 'El cross ha girado la cadera hacia un lado. Al volver, la mano de delante sale sola.'),
      phase('Guardia', 3.4, 2.4, 'Manos arriba y pies separados. Ahí termina siempre una combinación.'),
    ],
    labels: [label('Izquierda', at.glove('L'), 1), label('Derecha', at.glove('R'), -1), label('Cadera', at.pelvis, -1)],
  },
  'juego-de-pies': {
    label: 'Entrar y pegar', effectors: [at.glove('L'), at.toe('L')], impacts: [{ t: 0.86 }], target: { w: 0.28, h: 0.3 },
    phases: [
      phase('Guardia', 0.34, 0.15, 'Siempre en guardia, también mientras te mueves.'),
      phase('Pisar y pegar', 0.74, 0.62, 'El pie pisa y el jab sale a la vez. Márcalo en voz alta: pisar y pegar suenan juntos.'),
      phase('Impacto', 1.3, 0.95, 'Pie apoyado y mano estirada en el mismo instante.'),
      phase('Salir', 2.6, 2, 'La mano vuelve a la oreja y el pie sale. Acabas donde empezaste, en guardia.'),
    ],
    labels: [label('Mano', at.glove('L'), 1), label('Pie, a la vez', at.toe('L'), 1)],
  },
  esquiva: {
    label: 'Esquiva', effectors: [at.head], impacts: [{ t: 0.92 }], impactLabel: 'PASA', incoming: { recto: [0.3, 1.12] },
    phases: [
      phase('Detectar', 0.34, 0.2, 'Ves salir el jab: viene recto a tu cara. Mantienes la guardia y no dejas de mirar.'),
      phase('Salida', 0.74, 0.58, 'Bajan las rodillas, el tronco se inclina a la derecha y la cabeza sale de la línea. Los pies no se mueven.'),
      phase('El golpe pasa', 1.26, 0.95, 'El puño pasa por encima de tu hombro izquierdo. Has salido por fuera de su brazo: la otra mano te queda lejos.'),
      phase('Volver', 2.6, 1.5, 'Las piernas te suben y vuelves al centro, en guardia. Si viene un cross, es lo mismo hacia la izquierda.'),
    ],
    labels: [label('Cabeza', at.head, -1), label('Rodillas flexionadas', at.knee('L'), 1)],
  },
  'media-luna': {
    label: 'Media luna', effectors: [at.head], impacts: [{ t: 0.64 }], impactLabel: 'PASA', incoming: { curvo: [0.64, 1.54] },
    phases: [
      phase('Detectar', 0.42, 0.32, 'Un crochet de su mano izquierda te llega por la derecha. Vas a pasar por debajo hacia ese lado.'),
      phase('Bajar y cruzar', 0.78, 0.64, 'Se doblan las dos rodillas y el tronco acompaña un poco hacia delante. El peso cambia de pierna mientras el brazo pasa por encima.'),
      phase('Subir', 1.32, 1.08, 'Subes en el otro lado, por fuera de su brazo, con el peso en la pierna derecha y las manos en las orejas.'),
      phase('Y al otro lado', 2.6, 1.54, 'El siguiente crochet llega por la izquierda: pasas por debajo hacia la izquierda.'),
    ],
    labels: [label('Cabeza', at.head, 1), label('Rodillas', at.knee('L'), 1)],
  },
  'pegar-y-esquivar': {
    label: '1-2 y esquiva', effectors: [at.glove('L'), at.glove('R'), at.head], impacts: [{ t: 0.52 }, { t: 0.97, de: 1 }], numerados: true,
    phases: [
      phase('Jab', 0.7, 0.52, 'El 1. Sale la mano de delante y vuelve a la oreja.'),
      phase('Cross', 1.08, 0.97, 'El 2. La cadera gira y el hombro derecho queda delante.'),
      phase('Esquiva', 2.04, 1.68, 'La última mano ha sido la derecha. Al recogerla, el cuerpo gira de vuelta y sale hacia ese lado.'),
      phase('Volver', 3, 2.5, 'Vuelves al centro, en guardia. Si acabas con la izquierda, sales hacia la izquierda.'),
    ],
    labels: [label('Izquierda', at.glove('L'), 1), label('Derecha', at.glove('R'), -1), label('Rodillas flexionadas', at.knee('L'), 1)],
  },
  'esquivar-y-responder': {
    label: 'Esquiva y uppercut', effectors: [at.glove('R')], impacts: [{ t: 1.2 }], incoming: { recto: [0.22, 0.72] },
    phases: [
      phase('Detectar', 0.34, 0.2, 'Viene un jab. Sales a tu derecha, como en la esquiva lateral.'),
      phase('Esquiva y carga', 0.88, 0.74, 'El golpe pasa y el peso cae en la pierna derecha, con la rodilla doblada. Ahí tienes el impulso.'),
      phase('Uppercut', 1.46, 1.2, 'La pierna se estira, la cadera gira y el puño derecho sube. Sale mientras subes, no después.'),
      phase('Volver', 2.9, 1.9, 'La mano vuelve a la oreja y recuperas la guardia. Hacia la izquierda es igual, con la otra mano.'),
    ],
    labels: [label('Mano derecha', at.glove('R'), -1), label('La otra, en la oreja', at.glove('L'), 1), label('Pierna cargada', at.knee('R'), -1)],
  },
  'low-kick': {
    label: 'Low kick', effectors: [at.shin('R')], impacts: [{ t: 1.16 }], target: { w: 0.2, h: 0.55 },
    phases: [
      phase('Preparar base', 0.64, 0.48, 'Sales en diagonal con el pie de delante, hacia fuera, y lo apoyas ya abierto. Casi todo el peso va ahí, con la rodilla doblada.'),
      phase('Cargar y girar', 0.98, 0.84, 'La cadera gira y arrastra la pierna de atrás.'),
      phase('Impacto', 1.38, 1.16, 'La tibia entra en diagonal, hacia abajo, contra el muslo del rival. No golpees con el pie.'),
      phase('Recuperar guardia', 2.6, 1.72, 'Recoges la pierna y te colocas antes de repetir.'),
    ],
    labels: [label('Tibia', at.shin('R'), 1), label('Cadera', at.pelvis, -1), label('Pie de apoyo', at.toe('L'), -1)],
  },
  'middle-kick': {
    label: 'Middle kick', effectors: [at.shin('R')], impacts: [{ t: 1.18 }], target: { w: 0.34, h: 0.4 },
    phases: [
      phase('Preparar base', 0.5, 0.4, 'Un paso corto con el pie de delante. Ese pie va a ser tu apoyo.'),
      phase('Cargar y girar', 1, 0.78, 'Te elevas de puntillas, el pie gira y metes la cintura hacia donde va la patada.'),
      phase('Impacto', 1.4, 1.18, 'Sueltas la pierna, relajada. El tronco se inclina hacia atrás y el brazo de atrás se estira para equilibrarte. La otra mano no se mueve de la oreja.'),
      phase('Recuperar guardia', 2.6, 1.72, 'Recoges la pierna y vuelves a la guardia sin saltitos.'),
    ],
    labels: [label('Tibia', at.shin('R'), 1), label('Cadera', at.pelvis, -1), label('De puntillas', at.heel('L'), -1)],
  },
  teep: {
    label: 'Teep', effectors: [at.toe('L')], impacts: [{ t: 1.35 }], target: { w: 0.35, h: 0.35 },
    phases: [
      phase('Guardia', 0.46, 0.32, 'El peso se va casi todo al pie de atrás y el tronco se inclina un poco hacia atrás.'),
      phase('Subir rodilla', 1.1, 0.86, 'La rodilla de delante sube a la altura de la cintura.'),
      phase('Empuje', 1.54, 1.35, 'Estiras con un golpe seco e impactas con la bola del pie. El tronco se echa hacia atrás para compensar.'),
      phase('Retorno', 2.6, 1.74, 'Doblas otra vez la rodilla, bajas el pie y recuperas la guardia.'),
    ],
    labels: [label('Bola del pie', at.toe('L'), 1), label('Rodilla', at.knee('L'), 1), label('Peso atrás', at.knee('R'), -1)],
  },
  rodillas: {
    label: 'Rodilla', effectors: [at.knee('R')], impacts: [{ t: 1.16 }], target: { w: 0.34, h: 0.4 },
    phases: [
      phase('Preparar base', 0.66, 0.55, 'Un paso con el pie de delante mientras subes de puntillas. Más de la mitad del peso va a ese pie.'),
      phase('Meter la cintura', 0.98, 0.82, 'La cadera entra hacia delante y el tronco se echa hacia atrás. Ahí está la fuerza.'),
      phase('Impacto', 1.4, 1.16, 'El talón va hacia el trasero y la rodilla llega en punta. No solo sube: entra hacia delante.'),
      phase('Recuperar guardia', 2.6, 1.72, 'Bajas la pierna con control y te colocas.'),
    ],
    labels: [label('Rodilla en punta', at.knee('R'), 1), label('Cadera', at.pelvis, -1), label('De puntillas', at.heel('L'), -1)],
  },
  bloqueo: {
    label: 'Bloqueo', effectors: [at.knee('L')],
    phases: [
      phase('Pasar el peso', 0.46, 0.36, 'El peso va a la otra pierna. La que bloquea queda ligera, lista para subir.'),
      phase('Subir rodilla', 0.72, 0.6, 'La rodilla sube deprisa. Las manos se quedan donde están.'),
      phase('Bloquear', 1.42, 1.05, 'La rodilla casi toca el codo: la tibia es tu escudo. El tronco sigue recto y las manos, en las orejas.'),
      phase('Volver', 2.6, 1.62, 'Bajas el pie y vuelves a la guardia, con el impulso listo para devolver la patada.'),
    ],
    labels: [label('Tibia: tu escudo', at.shin('L', 0.5), 1), label('Manos en las orejas', at.glove('R'), -1)],
  },
  'manos-y-piernas': {
    label: 'Manos y patada', effectors: [at.shin('R')], impacts: [{ t: 1.18 }], target: { w: 0.34, h: 0.4 },
    phases: [
      phase('Pisar', 0.5, 0.42, 'Mientras vuelve la última mano, un paso corto con el pie de delante. Es el apoyo de la patada.'),
      phase('Girar', 1, 0.78, 'De puntillas, entra la cintura.'),
      phase('Impacto', 1.4, 1.18, 'Sueltas la pierna. Un brazo te equilibra y la otra mano se queda en la oreja.'),
      phase('Recuperar guardia', 2.6, 1.72, 'Vuelves a la guardia con las dos manos arriba.'),
    ],
    labels: [label('Una mano en la oreja', at.glove('L'), 1), label('La otra equilibra', at.glove('R'), -1), label('Tibia', at.shin('R'), 1)],
  },
  salir: {
    label: 'Pivote', effectors: [at.toe('R')],
    phases: [
      phase('Pisar', 0.42, 0.32, 'Apoyas el pie de delante y doblas un poco la rodilla. Vas a girar sobre él.'),
      phase('Girar', 0.88, 0.64, 'El de delante pivota sobre la punta y el de atrás dibuja un arco por detrás.'),
      phase('En guardia', 1.74, 1.3, 'Miras hacia otro lado, con los pies separados y las manos como al principio.'),
      phase('Volver', 2.8, 2, 'El mismo giro, en el otro sentido.'),
    ],
    labels: [label('Pivota aquí', at.toe('L'), 1), label('Dibuja un arco', at.toe('R'), -1)],
  },
};
// Las fases, de 0 a 1.
Object.entries(MOVES).forEach(([id, m]) => {
  const dura = m.phases.at(-1).hasta;
  m.id = id; m.dura = dura; m.effectors ||= []; m.impacts ||= [];
  m.phases = m.phases.map((ph, i) => ({ name: ph.name, cue: ph.cue, t0: i ? m.phases[i - 1].hasta / dura : 0, t1: ph.hasta / dura, ver: ph.ver / dura }));
});

export const MOVE_ORDER = ['guardia', 'desplazamientos', 'jab', 'cross', 'crochet', 'uppercut', 'combinaciones', 'juego-de-pies', 'esquiva', 'media-luna', 'pegar-y-esquivar', 'esquivar-y-responder', 'teep', 'low-kick', 'middle-kick', 'rodillas', 'bloqueo', 'manos-y-piernas', 'salir'];
// Los nombres que usan otros sitios y los enlaces antiguos.
const ALIAS = { guard: 'guardia', hook: 'crochet', slip: 'esquiva', lowkick: 'low-kick', middlekick: 'middle-kick' };
export const cualMove = (id) => { const x = ALIAS[id] || id; return MOVE_ORDER.includes(x) ? x : 'jab'; };

const guardado = new WeakMap(); // lo que se calcula de cada movimiento se calcula una vez
const una = (mov, clave, hace) => { if (!guardado.has(mov)) guardado.set(mov, {}); const g = guardado.get(mov); return clave in g ? g[clave] : (g[clave] = hace()); };

// Por dónde pasa cada parte que golpea.
export const trail = (mov, l, n = 78) => una(mov, `trail${l}`, () => MOVES[mov.id].effectors.map((e) => Array.from({ length: n + 1 }, (_, i) => e(mov.pose(l, i / n)))));

export const impactos = (mov, l) => una(mov, `impactos${l}`, () => MOVES[mov.id].impacts.map(({ t, de = 0 }) => ({ t: t / mov.dura, punto: MOVES[mov.id].effectors[de](mov.pose(l, t / mov.dura)) })));

// El objetivo: dónde daría el golpe bien hecho.
export const objetivo = (mov) => una(mov, 'objetivo', () => {
  const m = MOVES[mov.id]; if (!m.target) return null;
  const p = mov.pose(1, m.impacts[0].t / mov.dura); const punto = m.effectors[0](p);
  const d = [punto[0] - p.pelvis[0], 0, punto[2] - p.pelvis[2]]; const n = Math.hypot(...d); const horiz = mul(d, 1 / n);
  return { center: add(punto, mul(horiz, 0.11)), side: [horiz[2], 0, -horiz[0]], ...m.target };
});

// El golpe del rival en las defensas (`incoming`). `recto`: un jab que va a donde estaba la cabeza, [cuándo sale, cuándo vuelve]. `curvo`: crochets que
// cruzan por encima, [cuándo pasa el de su izquierda, cuándo el de su derecha]. `donde(t)`: [x, y, z, cuánto se ve, giro del brazo, -1 si es el derecho].
const suave = (k) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
export function rival(mov) {
  const golpe = MOVES[mov.id].incoming; if (!golpe) return null;
  const [x, y0, z] = mov.pose(1, 0).head; const y = y0 - 0.02;
  if (golpe.recto) {
    const lejos = 1.15; const [va, vuelve] = golpe.recto;
    return {
      linea: [[x, y, z - 0.35], [x, y, 1.9]],
      entra: [[x, y, 0.62]],
      donde(t) {
        const s = t * mov.dura; const k = suave((s - va) / 0.5) * (1 - suave((s - vuelve) / 0.5));
        return [x, y, z + 0.06 + lejos * (1 - k), suave(k * 2.4), 0, 1];
      },
    };
  }
  const radio = 0.62; const arco = (g, lado = 1) => [x + lado * radio * Math.sin(g), y, z + 0.04 + radio * (1 - Math.cos(g))]; // visto desde arriba, el puño dibuja un arco
  return {
    linea: Array.from({ length: 13 }, (_, i) => arco((i / 6 - 1) * 1.15)),
    entra: [arco(-1), arco(1)],
    donde(t) {
      const s = t * mov.dura; const [a, b] = golpe.curvo; const lado = s < (a + b) / 2 ? 1 : -1; const u = (s - (lado > 0 ? a : b)) / 0.3; // de -1 a 1 mientras cruza
      const g = Math.min(1.2, Math.max(-1.2, u)) * 1.05; const brazo = g - 0.2;
      return [...arco(g, lado), suave((u + 1.3) / 0.5) * (1 - suave((u - 0.7) / 0.6)), Math.atan2(-lado * Math.cos(brazo), -Math.sin(brazo)), lado];
    },
  };
}
