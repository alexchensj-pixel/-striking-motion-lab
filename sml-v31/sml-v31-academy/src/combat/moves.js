// Biblioteca de movimientos. Cada técnica es una lista de fases clave; el motor calcula
// las articulaciones con cinemática inversa para que los huesos no cambien de longitud.
import { solvePose, sampleFrames, mergeFrame, rotY, add, sub, mul, norm, footPlant, BONE } from './rig.js';

const L_GUARD = [-0.06, 0.06, 0.27];
const R_GUARD = [-0.06, 0.07, 0.25];
const ELBOW = [0.25, -1, -0.1];

// Guardia ortodoxa de Muay Thai: pie izquierdo adelante, talón trasero levantado.
export const STANCE = {
  pelvis: [0, 0.86, 0], pYaw: -0.45,
  torso: { yaw: -0.55, pitch: 0.06, roll: 0 },
  headYaw: 0.35, headPitch: 0.05,
  hand: { L: L_GUARD, R: R_GUARD },
  elbow: { L: ELBOW, R: ELBOW },
  foot: {
    L: { ball: [0.14, 0.34], yaw: -0.15, heel: 0.0 },
    R: { ball: [-0.2, -0.26], yaw: -0.85, heel: 0.45 },
  },
};

// Pie trasero libre (pierna que patea) expresado en el sistema de la pelvis, equivalente a la guardia.
function stanceFreeRear() {
  const f = footPlant(STANCE.foot.R);
  const rel = rotY(sub(f.ankle, STANCE.pelvis), -STANCE.pYaw);
  return { rel: [rel[0], f.ankle[1], rel[2]], yaw: -0.85 + 0.45 + 0.0, pitch: 0.25 };
}

const K = (t, patch = {}, base = STANCE) => ({ t, ...mergeFrame(base, patch) });

const jab = [
  K(0),
  K(0.18, { pelvis: [0, 0.86, 0.02], torso: { yaw: -0.5 }, hand: { L: [-0.06, 0.07, 0.35] } }),
  K(0.38, {
    pelvis: [0, 0.84, 0.12], pYaw: -0.36, torso: { yaw: -0.3, pitch: 0.1 }, headYaw: 0.25,
    hand: { L: [-0.03, 0.01, 0.53], R: [-0.07, 0.08, 0.23] }, elbow: { L: [0.1, -1, 0] },
    foot: { L: { ball: [0.14, 0.42] }, R: { ball: [-0.2, -0.2], heel: 0.6 } },
  }),
  K(0.52, {
    pelvis: [0, 0.84, 0.12], pYaw: -0.36, torso: { yaw: -0.3, pitch: 0.1 }, headYaw: 0.25,
    hand: { L: [-0.03, 0.01, 0.53], R: [-0.07, 0.08, 0.23] }, elbow: { L: [0.1, -1, 0] },
    foot: { L: { ball: [0.14, 0.42] }, R: { ball: [-0.2, -0.2], heel: 0.6 } },
  }),
  K(0.76, { pelvis: [0, 0.85, 0.05], torso: { yaw: -0.48 }, hand: { L: [-0.06, 0.07, 0.31] }, foot: { L: { ball: [0.14, 0.38] }, R: { ball: [-0.2, -0.23] } } }),
  K(1),
];

const cross = [
  K(0),
  K(0.2, { pelvis: [0, 0.85, 0.0], pYaw: -0.4, torso: { yaw: -0.62 }, hand: { R: [-0.06, 0.07, 0.22] }, foot: { R: { heel: 0.8 } } }),
  K(0.4, {
    pelvis: [0.02, 0.83, 0.16], pYaw: 0.3, torso: { yaw: 0.2, pitch: 0.1 }, headYaw: -0.2,
    hand: { R: [-0.03, 0.02, 0.52], L: [-0.1, 0.07, 0.22] }, elbow: { R: [0.1, -1, 0] },
    foot: { R: { yaw: -0.3, heel: 1.0 } },
  }),
  K(0.55, {
    pelvis: [0.02, 0.83, 0.16], pYaw: 0.3, torso: { yaw: 0.2, pitch: 0.1 }, headYaw: -0.2,
    hand: { R: [-0.03, 0.02, 0.52], L: [-0.1, 0.07, 0.22] }, elbow: { R: [0.1, -1, 0] },
    foot: { R: { yaw: -0.3, heel: 1.0 } },
  }),
  K(0.78, { pelvis: [0, 0.85, 0.06], pYaw: -0.2, torso: { yaw: -0.25 }, headYaw: 0.1, hand: { R: [-0.06, 0.07, 0.3] }, foot: { R: { yaw: -0.6, heel: 0.7 } } }),
  K(1),
];

const hook = [
  K(0),
  K(0.22, {
    pelvis: [0, 0.85, 0], pYaw: -0.55, torso: { yaw: -0.72 }, headYaw: 0.5,
    hand: { L: [0.22, 0.1, 0.28] }, elbow: { L: [1, 0.15, 0] }, foot: { L: { heel: 0.25 } },
  }),
  K(0.42, {
    pelvis: [0, 0.84, 0.08], pYaw: 0.0, torso: { yaw: 0.0, pitch: 0.06 }, headYaw: 0.0,
    hand: { L: [-0.2, 0.1, 0.4], R: [-0.08, 0.08, 0.24] }, elbow: { L: [1, 0.25, 0] },
    foot: { L: { yaw: 0.45, heel: 0.85 }, R: { heel: 0.6 } },
  }),
  K(0.55, {
    pelvis: [0, 0.84, 0.08], pYaw: 0.0, torso: { yaw: 0.0, pitch: 0.06 }, headYaw: 0.0,
    hand: { L: [-0.2, 0.1, 0.4], R: [-0.08, 0.08, 0.24] }, elbow: { L: [1, 0.25, 0] },
    foot: { L: { yaw: 0.45, heel: 0.85 }, R: { heel: 0.6 } },
  }),
  K(0.78, { pelvis: [0, 0.85, 0.03], pYaw: -0.3, torso: { yaw: -0.4 }, headYaw: 0.2, hand: { L: [-0.05, 0.07, 0.3] }, foot: { L: { yaw: 0.1, heel: 0.3 } } }),
  K(1),
];

const slipFrame = (t) => K(t, {
  pelvis: [-0.1, 0.78, 0.05], pYaw: -0.55, torso: { yaw: -0.8, roll: -0.3, pitch: 0.12 }, headYaw: 0.75,
  hand: { L: [-0.06, 0.05, 0.27], R: [-0.06, 0.07, 0.24] },
});
const slip = [
  K(0),
  K(0.16, { pelvis: [0, 0.85, 0], torso: { yaw: -0.55 } }),
  slipFrame(0.4),
  slipFrame(0.56),
  K(0.8, { pelvis: [-0.03, 0.84, 0.02], torso: { yaw: -0.62, roll: -0.08 }, headYaw: 0.4 }),
  K(1),
];

const guard = [
  K(0),
  K(0.5, { pelvis: [0, 0.845, 0], hand: { L: [-0.06, 0.07, 0.275], R: [-0.06, 0.075, 0.255] } }),
  K(1),
];

// Patada circular trasera. `h` = altura del impacto (0.45 low kick, 0.9 middle kick).
function roundhouse(h) {
  const base = { ...STANCE, foot: { L: STANCE.foot.L, R: stanceFreeRear() } };
  const mid = h > 0.7;
  const lean = mid ? 0.4 : 0.28;
  const impact = {
    pelvis: [0.0, mid ? 0.82 : 0.84, 0.1], pYaw: 0.95,
    torso: { yaw: mid ? 0.7 : 0.75, pitch: mid ? -0.12 : -0.08, roll: lean }, headYaw: -0.65,
    hand: { L: [-0.1, 0.1, 0.2], R: [0.3, -0.3, -0.12] }, elbow: { L: [0.2, -1, 0], R: [0.6, -1, 0] },
    foot: { L: { yaw: 2.5, heel: 0.9 }, R: { rel: mid ? [-0.7, h + 0.16, 0.45] : [-0.62, h, 0.45], yaw: -0.25, pitch: 0.7 } },
  };
  return [
    K(0, {}, base),
    K(0.14, {
      pelvis: [0, 0.85, 0.02], pYaw: -0.1, torso: { yaw: -0.25, pitch: 0.03 }, headYaw: 0.2,
      hand: { L: [-0.08, 0.1, 0.22], R: [0.15, -0.08, 0.08] },
      foot: { L: { yaw: 0.8, heel: 0.3 }, R: { rel: [-0.12, 0.24, -0.4], yaw: -0.1, pitch: 0.5 } },
    }, base),
    K(0.32, {
      pelvis: [0, 0.84, 0.06], pYaw: 0.5, torso: { yaw: 0.35, roll: 0.15 }, headYaw: -0.4,
      hand: { L: [-0.1, 0.1, 0.2], R: [0.3, -0.2, -0.2] },
      foot: { L: { yaw: 1.8, heel: 0.7 }, R: { rel: [-0.5, h * 0.9 + 0.1, 0.12], yaw: -0.2, pitch: 0.6 } },
    }, base),
    K(0.46, impact, base),
    K(0.58, { ...impact, pYaw: 1.05, torso: { ...impact.torso, yaw: 0.82 } }, base),
    K(0.78, {
      pelvis: [0, 0.85, 0.05], pYaw: 0.2, torso: { yaw: 0.0, roll: 0.1 }, headYaw: -0.1,
      hand: { L: [-0.08, 0.08, 0.24], R: [0.1, 0.0, 0.15] },
      foot: { L: { yaw: 0.6, heel: 0.4 }, R: { rel: [-0.3, 0.32, 0.0], yaw: -0.1, pitch: 0.4 } },
    }, base),
    K(1, {}, base),
  ];
}

// Patada frontal de empuje (teep) con la pierna trasera.
function teep() {
  const base = { ...STANCE, foot: { L: STANCE.foot.L, R: stanceFreeRear() } };
  const impact = {
    pelvis: [0, 0.85, 0.1], pYaw: -0.05, torso: { yaw: -0.2, pitch: -0.12, roll: 0 }, headYaw: 0.2,
    hand: { L: [-0.06, 0.08, 0.3], R: [-0.06, 0.09, 0.2] },
    foot: { L: { heel: 0.4 }, R: { rel: [-0.1, 0.95, 0.74], yaw: -0.05, pitch: -0.25 } },
  };
  return [
    K(0, {}, base),
    K(0.22, {
      pelvis: [0, 0.86, 0.03], pYaw: -0.25, torso: { yaw: -0.4 }, headYaw: 0.3,
      foot: { R: { rel: [-0.12, 0.62, 0.35], yaw: -0.1, pitch: 0.2 }, L: { heel: 0.2 } },
    }, base),
    K(0.44, impact, base),
    K(0.56, impact, base),
    K(0.78, {
      pelvis: [0, 0.85, 0.05], pYaw: -0.3, torso: { yaw: -0.4 },
      foot: { R: { rel: [-0.12, 0.5, 0.2], yaw: -0.1, pitch: 0.2 }, L: { heel: 0.2 } },
    }, base),
    K(1, {}, base),
  ];
}

const phase = (name, t0, t1, cue) => ({ name, t0, t1, cue });

// Efectores cuya trayectoria se dibuja.
const glove = (side) => (pose) => pose.arms[side].glove;
const shin = (side, k = 0.7) => (pose) => add(pose.legs[side].knee, mul(sub(pose.legs[side].ankle, pose.legs[side].knee), k));

export const MOVES = {
  guard: {
    id: 'guard', label: 'Guardia', frames: guard, duration: 2.6, loop: true, impact: null,
    effector: null, dominant: null,
    phases: [
      phase('Base', 0, 0.25, 'Pies a la anchura de los hombros, uno adelante y otro atrás; rodillas flexionadas y talón trasero ligeramente levantado.'),
      phase('Manos', 0.25, 0.5, 'Manos a la altura de la barbilla y codos cerca de las costillas, sin tensar los hombros.'),
      phase('Cabeza', 0.5, 0.75, 'Barbilla baja y mirada al frente por encima de los guantes.'),
      phase('Peso', 0.75, 1, 'Peso repartido y listo para moverse; un pequeño rebote mantiene el cuerpo activo.'),
    ],
  },
  jab: {
    id: 'jab', label: 'Jab', frames: jab, duration: 1.5, impact: 0.45, effector: glove('L'), dominant: 'L',
    target: { kind: 'pad', size: [0.28, 0.3] },
    phases: [
      phase('Guardia', 0, 0.18, 'Manos arriba, codos cerca del cuerpo y peso repartido.'),
      phase('Extensión', 0.18, 0.4, 'La mano delantera sale en línea recta; el hombro acompaña y la barbilla sigue baja.'),
      phase('Impacto', 0.4, 0.58, 'Brazo casi extendido y mano trasera protegiendo la barbilla; el peso se adelanta un poco.'),
      phase('Retorno', 0.58, 1, 'La mano vuelve por el mismo camino y se recupera la base antes de volver a golpear.'),
    ],
  },
  cross: {
    id: 'cross', label: 'Cross', frames: cross, duration: 1.6, impact: 0.47, effector: glove('R'), dominant: 'R',
    target: { kind: 'pad', size: [0.28, 0.3] },
    phases: [
      phase('Guardia', 0, 0.2, 'Posición de guardia con el peso ligeramente cargado sobre el pie trasero.'),
      phase('Giro', 0.2, 0.4, 'El pie trasero pivota, la rodilla gira hacia dentro y la cadera empuja el giro.'),
      phase('Impacto', 0.4, 0.6, 'Cadera y hombro llegan de frente; el brazo se extiende al final del giro y la mano delantera protege.'),
      phase('Retorno', 0.6, 1, 'Se deshace el giro, la mano vuelve a la barbilla y se recupera la guardia.'),
    ],
  },
  hook: {
    id: 'hook', label: 'Hook', frames: hook, duration: 1.6, impact: 0.47, effector: glove('L'), dominant: 'L',
    target: { kind: 'pad', size: [0.3, 0.3] },
    phases: [
      phase('Guardia', 0, 0.22, 'Desde la guardia, el codo delantero se eleva y se abre hasta quedar casi a la altura de la mano.'),
      phase('Giro', 0.22, 0.42, 'El pie delantero pivota y la cadera y el tronco giran, arrastrando el brazo en arco.'),
      phase('Impacto', 0.42, 0.6, 'Codo y puño a la misma altura, brazo con ángulo fijo y tronco girado hacia el objetivo.'),
      phase('Retorno', 0.6, 1, 'Se deshace el giro, la mano vuelve a la mejilla y se recupera la base.'),
    ],
  },
  slip: {
    id: 'slip', label: 'Esquiva', frames: slip, duration: 1.7, impact: 0.46, effector: (pose) => pose.head, dominant: null,
    incoming: true, impactLabel: 'PASA',
    phases: [
      phase('Detectar', 0, 0.16, 'Ves salir el jab del rival: la guardia se mantiene y la mirada sigue en él.'),
      phase('Salida', 0.16, 0.4, 'La cabeza sale de la línea del golpe con una flexión de rodillas y una inclinación del tronco, no solo con el cuello.'),
      phase('El golpe pasa', 0.4, 0.62, 'El puño pasa junto a la cabeza sin tocarla; los ojos siguen al rival y las manos protegen.'),
      phase('Volver', 0.62, 1, 'El tronco vuelve al centro y queda a distancia para contraatacar.'),
    ],
  },
  lowkick: {
    id: 'lowkick', label: 'Low kick', frames: roundhouse(0.45), duration: 2.2, impact: 0.5, effector: shin('R'), dominant: 'R',
    target: { kind: 'thigh' },
    phases: [
      phase('Preparar base', 0, 0.14, 'Peso sobre la pierna delantera; el pie de apoyo empieza a girar.'),
      phase('Cargar y girar', 0.14, 0.38, 'El pie de apoyo pivota hasta apuntar hacia fuera, la cadera gira y la pierna trasera sube en arco; el brazo del lado de la patada se abre hacia atrás.'),
      phase('Impacto', 0.38, 0.62, 'La cadera termina de girar y la pierna pasa casi recta; golpea con la parte baja de la tibia el muslo del rival. El tronco se inclina un poco hacia atrás y la otra mano protege.'),
      phase('Recuperar guardia', 0.62, 1, 'Se retira la pierna por el mismo camino y se vuelve a la guardia sin quedarse de espaldas.'),
    ],
  },
  middlekick: {
    id: 'middlekick', label: 'Middle kick', frames: roundhouse(0.9), duration: 2.3, impact: 0.5, effector: shin('R'), dominant: 'R',
    target: { kind: 'ribs' },
    phases: [
      phase('Preparar base', 0, 0.14, 'Peso sobre la pierna delantera; el pie de apoyo empieza a girar.'),
      phase('Cargar y girar', 0.14, 0.38, 'Pivote del pie de apoyo y giro de cadera; la rodilla sube para llevar la pierna a la altura de las costillas.'),
      phase('Impacto', 0.38, 0.62, 'Tibia contra las costillas con la cadera girada; el tronco se inclina hacia atrás para contrapesar.'),
      phase('Recuperar guardia', 0.62, 1, 'Se recoge la pierna y se vuelve a la guardia protegiendo la cabeza.'),
    ],
  },
  teep: {
    id: 'teep', label: 'Teep', frames: teep(), duration: 1.7, impact: 0.5, effector: (pose) => pose.legs.R.ankle, dominant: 'R',
    target: { kind: 'pad', size: [0.35, 0.35] },
    phases: [
      phase('Guardia', 0, 0.22, 'Desde la guardia, el peso pasa a la pierna delantera.'),
      phase('Subir rodilla', 0.22, 0.44, 'La rodilla trasera sube hacia delante con el pie recogido.'),
      phase('Empuje', 0.44, 0.62, 'La pierna se extiende empujando con la planta del pie y la cadera avanza; el tronco se mantiene erguido.'),
      phase('Retorno', 0.62, 1, 'Se recoge la pierna y se recupera la guardia.'),
    ],
  },
};


const at = {
  glove: (side) => (pose) => pose.arms[side].glove,
  elbow: (side) => (pose) => pose.arms[side].elbow,
  ankle: (side) => (pose) => pose.legs[side].ankle,
  knee: (side) => (pose) => pose.legs[side].knee,
  pelvis: (pose) => pose.pelvis,
  head: (pose) => pose.head,
  shin: (side, k = 0.7) => shin(side, k),
};
MOVES.guard.labels = [{ text: 'Manos', at: at.glove('L'), side: 1 }, { text: 'Peso', at: at.pelvis, side: -1 }, { text: 'Talón levantado', at: at.ankle('R'), side: -1 }];
MOVES.jab.labels = [{ text: 'Mano delantera', at: at.glove('L'), side: 1 }, { text: 'Cadera', at: at.pelvis, side: -1 }];
MOVES.cross.labels = [{ text: 'Mano trasera', at: at.glove('R'), side: 1 }, { text: 'Cadera', at: at.pelvis, side: -1 }, { text: 'Pivote', at: at.ankle('R'), side: -1 }];
MOVES.hook.labels = [{ text: 'Codo', at: at.elbow('L'), side: 1 }, { text: 'Cadera', at: at.pelvis, side: -1 }, { text: 'Pivote', at: at.ankle('L'), side: 1 }];
MOVES.slip.labels = [{ text: 'Cabeza', at: at.head, side: -1 }, { text: 'Rodillas flexionadas', at: at.knee('L'), side: 1 }];
MOVES.lowkick.labels = [{ text: 'Tibia', at: at.shin('R'), side: 1 }, { text: 'Cadera', at: at.pelvis, side: -1 }, { text: 'Pie de apoyo', at: at.ankle('L'), side: -1 }];
MOVES.middlekick.labels = MOVES.lowkick.labels;
MOVES.teep.labels = [{ text: 'Planta del pie', at: at.ankle('R'), side: 1 }, { text: 'Cadera', at: at.pelvis, side: -1 }];

export const MOVE_ORDER = ['guard', 'jab', 'cross', 'hook', 'slip', 'lowkick', 'middlekick', 'teep'];

const cache = new Map();
export function poseAt(id, t) {
  const move = MOVES[id];
  return solvePose(sampleFrames(move.frames, Math.min(1, Math.max(0, t))));
}

export function trail(id, samples = 60) {
  const key = `${id}:${samples}`;
  if (cache.has(key)) return cache.get(key);
  const m = MOVES[id];
  const pts = m.effector ? Array.from({ length: samples + 1 }, (_, i) => m.effector(poseAt(id, i / samples))) : [];
  cache.set(key, pts);
  return pts;
}

// Elementos de contexto: objetivo (pad, muslo, costillas) y golpe entrante en la esquiva.
export function scene(id) {
  const key = `scene:${id}`;
  if (cache.has(key)) return cache.get(key);
  const m = MOVES[id];
  let out = {};
  if (m.target && m.impact != null) {
    const p = poseAt(id, m.impact);
    const point = m.effector(p);
    const horiz = norm([point[0] - p.pelvis[0], 0, point[2] - p.pelvis[2]]);
    const side = [horiz[2], 0, -horiz[0]];
    if (m.target.kind === 'pad') out = { kind: 'pad', center: add(point, mul(horiz, 0.1)), normal: horiz, side, w: m.target.size[0], h: m.target.size[1] };
    else if (m.target.kind === 'thigh') out = { kind: 'thigh', center: add(point, mul(horiz, 0.09)), normal: horiz, side, w: 0.2, h: 0.55 };
    else if (m.target.kind === 'ribs') out = { kind: 'ribs', center: add(point, mul(horiz, 0.09)), normal: horiz, side, w: 0.34, h: 0.4 };
  }
  if (m.incoming) {
    const head = poseAt(id, 0).head;
    out = { kind: 'incoming', line: [[head[0], head[1] - 0.02, 1.9], [head[0], head[1] - 0.02, -0.2]], head };
  }
  cache.set(key, out);
  return out;
}

export function incomingGlove(id, t) {
  const s = scene(id);
  if (!s.line) return null;
  const [a, b] = s.line;
  const k = t < 0.12 ? 0 : t < 0.46 ? (t - 0.12) / 0.34 : t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.3);
  const e = k * k * (3 - 2 * k);
  return [a[0] + (b[0] - a[0]) * e * 0.82, a[1], a[2] + (b[2] - a[2]) * e * 0.82];
}

export { BONE };
