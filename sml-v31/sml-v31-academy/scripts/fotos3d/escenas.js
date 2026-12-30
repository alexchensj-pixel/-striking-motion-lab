// Cada foto: tú (`tu`), la otra persona si sale (`el`), a qué distancia, qué se señala y desde dónde se mira.
// `tu`/`el`: 'G' (guardia), un golpe de tuyo.js en el momento en que llega ('1' jab, '2' cross…) o {x, q, …cambios}.
// d: 'toca' (el golpe llega justo), 'guardia' (a distancia de jab) o metros; `mas`, lo que se le suma.
const OREJAS = [['hand_l', 0.13], ['hand_r', 0.13]], CODOS = [['lowerarm_l', 0.09], ['lowerarm_r', 0.09]];
const TAPADO = { mano_l: ['c', [0.045, -0.03, 0.24]], mano_r: ['c', [0.045, -0.04, 0.22]] };
const BAJA = { mano_l: ['c', [0.10, -0.36, 0.24]] };
const INCLINADO = { pecho: [-30, 34, -3], cabeza: [-4, 18, 0], pelvis: [-0.02, 0.87, -0.24] };
const LEJOS = 0.55;
const RIBS = [[1, 'c', [0.19, -0.34, 0.14]]]; // en el uppercut la mano no baja de las costillas

export const ESCENAS = {
  guardia: {
    manos: { vista: 'torso', aros: OREJAS, huellas: false },
    codos: { vista: 'torso', aros: CODOS, huellas: false },
    piernas: { vista: 'lado' },
    empieza: {}, golpeas: { tu: '1', rastros: [['1', 'hand_l']] }, vuelves: { tono: 'bien' },
    cubres: { el: '1', ataca: 'el' }, mueves: { el: 'G', d: 'guardia', paso: [-0.3] }, pegas: { tu: '1', el: 'G', rastros: [['1', 'hand_l']] },
    atras: { vista: 'lado', peso: true }, patada: { tu: 'dev', el: 'low', d: 1.22, vista: 'alto' }, frenas: { tu: 'teep', el: 'G', d: 'pie' },
    cerca: { el: 'G', d: 'guardia' }, antesdespues: { tu: '1', el: 'G', rastros: [['1', 'hand_l']] }, moviendo: { el: 'G', d: 'guardia', paso: [-0.3] },
    relaja: { el: 'G', d: 'guardia', mas: 0.9 }, alerta: { el: 'G', d: 'guardia', tono: 'bien' },
    fuerte: { vista: 'lado', aros: [['calf_r', 0.16]] }, peso: { vista: 'lado', peso: true }, protege: { vista: 'torso', aros: [...OREJAS, ...CODOS], huellas: false }, lista: { cruz: true },
  },
  jab: {
    sale: { vista: 'lado' }, recto: { tu: '1', vista: 'lado', rastros: [['1', 'hand_l']] }, vuelve: { vista: 'lado', tono: 'bien' },
    paso: { tu: '1', el: 'G', paso: [0.18], rastros: [['1', 'hand_l']] },
    corto: { tu: '1', vista: 'lado', rastros: [['1', 'hand_l']] }, largo: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']] },
    mide: { tu: '1', el: 'G', arosEl: [['head', 0.19]] }, detras: { tu: '2', el: 'G', rastros: [['2', 'hand_r']] },
    primero: { tu: '1', el: 'G', rastros: [['1', 'hand_l']] }, frena: { tu: '1', el: { pelvis: [-0.02, 0.89, -0.08] }, viene: true }, distancia: { tu: '1', el: 'G', arosEl: [['head', 0.19]] },
    pegado: { el: 'G', d: 0.62, tono: 'mal' },
    alavez: { tu: '1', vista: 'lado', paso: [0.18], rastros: [['1', 'hand_l']] }, pie: { tu: '1', vista: 'lado', aros: [['ball_r', 0.13]] },
    oreja: { tu: '1', vista: 'frente', aros: [['hand_r', 0.13]], huellas: false }, acaba: { aros: [['hand_l', 0.13]] },
  },
  cross: {
    jab: { tu: '1', vista: 'lado', rastros: [['1', 'hand_l']] }, cross: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']] },
    pie: { tu: { x: '2', q: 0.62 }, vista: 'lado', giro: 'r', aros: [['ball_r', 0.13]] }, cadera: { tu: { x: '2', q: 0.72 }, vista: 'lado', aros: [['pelvis', 0.2]] }, brazo: { tu: '2', vista: 'lado', aros: [['upperarm_r', 0.12]] },
    cuerpo: { tu: '2', el: 'G', rastros: [['2', 'hand_r']] },
    abre: { tu: '1', el: 'G', rastros: [['1', 'hand_l']] }, entra: { tu: '2', el: 'G', rastros: [['2', 'hand_r']] },
    unodos: { tu: '2', el: 'G', rastros: [['2', 'hand_r']] }, baja: { tu: '2', el: BAJA, arosEl: [['hand_l', 0.13]] }, fallo: { tu: '2', el: '1', mas: 0.04 },
    lejos: { tu: '2', el: 'G', mas: LEJOS, tono: 'mal' },
    orden: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']], giro: 'r' }, talon: { tu: '2', vista: 'pies', giro: 'r', lejos: 3.3 }, otra: { tu: '2', vista: 'frente', aros: [['hand_l', 0.13]], huellas: false }, recto: { tu: '2', vista: 'lado' },
  },
  crochet: {
    curva: { tu: '3', vista: 'alto', rastros: [['3', 'hand_l', 0.38]] }, codo: { tu: '3', vista: 'alto', aros: [['lowerarm_l', 0.1]], huellas: false },
    delante: { tu: '3', vista: 'alto', rastros: [['3', 'hand_l', 0.38]] }, atras: { tu: 'crd', vista: 'alto', rastros: [['crd', 'hand_r', 0.38]] },
    choca: { tu: '1', el: TAPADO, tono: 'mal' }, rodea: { tu: '3', el: TAPADO, vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] }, fuerte: { tu: '3', el: 'G', vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] },
    cerca: { tu: '3', el: 'G', vista: 'cenital' }, trasrecto: { tu: 'crd', el: TAPADO, vista: 'cenital', rastros: [['crd', 'hand_r', 0.38]] }, lados: { tu: '3', el: TAPADO, vista: 'cenital', arosEl: [['head', 0.19]] },
    lejos: { tu: '3', el: 'G', mas: LEJOS, vista: 'cenital', tono: 'mal' },
    giro: { tu: '3', vista: 'alto', giro: 'l', aros: [['pelvis', 0.2]] }, pie: { tu: '3', vista: 'pies', lejos: 3.9, giro: 'l' }, corto: { tu: '3', vista: 'alto', aros: [['lowerarm_l', 0.1]], huellas: false }, otra: { tu: '3', vista: 'torso', lejos: 3.5, aros: [['hand_r', 0.13]], huellas: false },
  },
  uppercut: {
    sube: { tu: 'up', vista: 'lado', rastros: [['up', 'hand_r', 0.53]] }, codo: { tu: 'up', vista: 'torso', aros: [['lowerarm_r', 0.1]], huellas: false },
    dobla: { tu: { x: 'up', q: 0.54, mano_r: RIBS }, vista: 'lado', aros: [['calf_l', 0.15], ['calf_r', 0.15]] }, empuja: { tu: 'up', vista: 'lado', rastros: [['up', 'hand_r', 0.53]] },
    hueco: { tu: 'up', el: TAPADO, rastros: [['up', 'hand_r', 0.53]] }, agacha: { tu: 'up', el: INCLINADO, rastros: [['up', 'hand_r', 0.53]] },
    cerca: { tu: 'up', el: 'G' }, tapa: { tu: 'up', el: TAPADO, rastros: [['up', 'hand_r', 0.53]] }, inclina: { tu: 'up', el: INCLINADO },
    lejos: { tu: 'up', el: 'G', mas: LEJOS, tono: 'mal' },
    piernas: { tu: { x: 'up', q: 0.54, mano_r: RIBS }, vista: 'lado', aros: [['calf_l', 0.15], ['calf_r', 0.15]] }, poco: { tu: { x: 'up', q: 0.54, mano_r: RIBS }, vista: 'torso', aros: [['hand_r', 0.13]], huellas: false }, pegado: { tu: 'up', vista: 'torso', aros: [['lowerarm_r', 0.1]], huellas: false }, otra: { tu: 'up', vista: 'torso', aros: [['hand_l', 0.13]], huellas: false },
  },
};
