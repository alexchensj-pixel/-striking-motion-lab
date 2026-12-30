// Cada foto: tú (`tu`), la otra persona si sale (`el`), a qué distancia, qué se señala y desde dónde se mira.
// `tu`/`el`: 'G' (guardia), un golpe de tuyo.js en el momento en que llega ('1' jab, '2' cross…) o {x, q, …cambios}.
// d: 'toca' (el golpe llega justo), 'guardia' (a distancia de jab) o metros; `mas`, lo que se le suma.
const OREJAS = [['hand_l', 0.13], ['hand_r', 0.13]], CODOS = [['lowerarm_l', 0.09], ['lowerarm_r', 0.09]];
const TAPADO = { mano_l: ['c', [0.045, -0.03, 0.24]], mano_r: ['c', [0.045, -0.04, 0.22]] };
const BAJA = { mano_l: ['c', [0.10, -0.36, 0.24]] };
const INCLINADO = { pecho: [-30, 34, -3], cabeza: [-4, 18, 0], pelvis: [-0.02, 0.87, -0.24] };
const LEJOS = 0.55;
const RIBS = [[1, 'c', [0.19, -0.34, 0.14]]]; // en el uppercut la mano no baja de las costillas

// Las defensas: tú esquivas y la otra persona pega donde estaba tu cabeza.
const evita = (tu, el, mas = {}) => ({ tu, el, ataca: 'el', d: 'pasa', vista: 'detras', ...mas });
// El pie de delante, dentro de la escalera.
const DENTRO = { pie_l: ['s', [0.10, 0.52], -4, 0, 0, 0], pelvis: [-0.02, 0.885, -0.06] };
const JAB_DENTRO = { x: '1', ...DENTRO };
const CAE = [['esd', 'head', 0.44]];
const RODILLAS = [['calf_l', 0.15], ['calf_r', 0.15]];

export const ESCENAS = {
  combinaciones: {
    uno: { tu: '1', vista: 'lado', rastros: [['1', 'hand_l']] }, dos: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']] }, tres: { tu: '3', vista: 'alto', rastros: [['3', 'hand_l', 0.38]] },
    undos: { tu: '2', rastros: [['1', 'hand_l'], ['2', 'hand_r']] }, undostres: { tu: '3', vista: 'alto', rastros: [['1', 'hand_l'], ['2', 'hand_r'], ['3', 'hand_l', 0.38]] },
    primero: { tu: '1', el: TAPADO }, segundo: { tu: '3', el: TAPADO, vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] },
    giro: { tu: '2', aros: [['pelvis', 0.2]] }, impulso: { tu: '3', aros: [['pelvis', 0.2]] },
    llega: { tu: '1', el: 'G', rastros: [['1', 'hand_l']] }, cubre: { tu: '2', el: TAPADO, rastros: [['2', 'hand_r']] }, salir: { tu: '1', el: 'G', paso: [-0.2], mas: -0.2 },
    responden: { tu: '2', el: '1', tono: 'mal' }, corta: { el: 'G', d: 'guardia', tono: 'bien' },
    oreja: { tu: '2', vista: 'frente', aros: [['hand_l', 0.13]], huellas: false }, cadera: { tu: '2', aros: [['pelvis', 0.2]] }, huecos: { tu: '3', vista: 'alto', rastros: [['1', 'hand_l'], ['2', 'hand_r'], ['3', 'hand_l', 0.38]] }, acaba: { tono: 'bien' },
  },
  'juego-de-pies': {
    entra: { tu: DENTRO, vista: 'alto', escalera: true }, golpea: { tu: JAB_DENTRO, vista: 'alto', escalera: true, rastros: [] }, sale: { vista: 'alto', escalera: true, flechas: [[0.24, 0.55, 0.24, 0.2]] },
    alavez: { tu: JAB_DENTRO, el: 'G', escalera: true },
    junto: { tu: JAB_DENTRO, el: 'G', tono: 'bien' }, sola: { tu: '1', el: 'G', mas: 0.3, tono: 'mal' },
    ciclo: { el: 'G', d: 'guardia', paso: [-0.3] },
    lejos: { tu: DENTRO, el: 'G', d: 'guardia', mas: 0.5, escalera: true }, calienta: { tu: DENTRO, el: 'G', d: 'guardia', mas: 0.5, escalera: true, vista: 'detras' }, descoordina: { tu: '1', el: 'G', mas: 0.3, tono: 'mal', vista: 'detras' },
    nivel1: { tu: DENTRO, vista: 'alto', escalera: true }, nivel2: { tu: JAB_DENTRO, vista: 'alto', escalera: true }, nivel3: { tu: { x: '2', pie_l: DENTRO.pie_l }, vista: 'alto', escalera: true },
    pisa: { tu: JAB_DENTRO, vista: 'lado', escalera: true }, delante: { tu: DENTRO, vista: 'alto', escalera: true, aros: [['ball_l', 0.14]] }, guardia: { vista: 'alto', escalera: true, tono: 'bien' }, vista: { tu: DENTRO, vista: 'torso', aros: [['head', 0.19]], huellas: false },
  },
  esquiva: {
    pasa: evita('esd', '1'),
    rodillas: { tu: 'esd', vista: 'frente', aros: RODILLAS }, gira: { tu: 'esd', vista: 'tres' }, cabeza: { tu: 'esd', vista: 'frente', rastros: CAE },
    quietos: { tu: 'esd', vista: 'frente', tono: 'bien' }, libres: { tu: 'esd', vista: 'frente', aros: OREJAS, huellas: false },
    responde: { tu: '2', el: '1', vista: 'detras' },
    jab: evita('esd', '1'), cross: evita('esd', '2'), contesta: { tu: '2', el: 'G', rastros: [['2', 'hand_r']] },
    crochet: evita('esd', '3', { tono: 'mal' }), rodillazo: evita('esd', 'rod', { d: 'guardia', tono: 'mal' }),
    palmo: { tu: 'esd', vista: 'frente', rastros: CAE }, estable: { tu: 'esd', vista: 'frente', tono: 'bien' }, manos: { tu: 'esd', vista: 'frente', aros: OREJAS, huellas: false }, centro: { vista: 'frente', tono: 'bien' },
  },
  'media-luna': {
    u: { tu: 'mld', vista: 'frente', u: true },
    abajo: { tu: 'mld', vista: 'frente', aros: RODILLAS }, arriba: { tu: { x: 'mld', q: 1.19 }, vista: 'frente', u: true },
    porencima: evita('mld', '3'), sube: { tu: 'crd', el: '3', vista: 'detras' },
    crochet: evita('mld', '3'), cerca: evita('mld', '3', { d: 0.85 }), despues: evita('esd', '1'),
    recto: evita({ x: 'mld', q: 0.55 }, '1', { tono: 'mal' }), rodillazo: evita('mld', 'rod', { d: 'guardia', tono: 'mal' }),
    rodillas: { tu: 'mld', vista: 'tres', aros: RODILLAS }, lado: evita({ x: 'mld', q: 0.55 }, '3'), peso: { tu: 'mld', vista: 'frente', tono: 'bien' }, manos: { tu: 'mld', vista: 'frente', aros: OREJAS, huellas: false },
  },
  'pegar-y-esquivar': {
    ultimo: { tu: '2', vista: 'frente', rastros: [['2', 'hand_r']] }, esquivas: { tu: 'esd', vista: 'frente', rastros: CAE },
    derecha: { tu: 'esd', vista: 'frente', rastros: CAE }, izquierda: { tu: 'esi', vista: 'frente', rastros: [['esi', 'head', 0.44]] },
    pasa: evita('esd', '2'), vuelve: { tu: '3', el: TAPADO, vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] },
    combo: evita('esd', '1'), contesta: evita('esi', '2'), sinpaso: evita('esd', '1', { mas: -0.08 }),
    fuera: { el: '1', ataca: 'el', d: 1.7, tono: 'bien' }, curvos: evita('mld', '3'),
    golpe: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']] }, lado: { tu: 'esd', vista: 'frente', rastros: CAE }, orejas: { tu: 'esd', vista: 'frente', aros: OREJAS, huellas: false }, pies: { tu: 'esd', vista: 'frente', tono: 'bien', aros: RODILLAS },
  },
  'esquivar-y-responder': {
    esquiva: evita('esd', '1'), upper: { tu: 'up', el: '1', vista: 'detras', rastros: [['up', 'hand_r', 0.53]] }, luna: evita('mld', '3'), gancho: { tu: 'crd', el: '3', vista: 'detras', rastros: [['crd', 'hand_r', 0.38]] },
    subiendo: { tu: { x: 'up', q: 0.68 }, vista: 'tres', rastros: [['up', 'hand_r', 0.53]] },
    hueco: evita('esd', '1', { arosEl: [['head', 0.19]] }),
    carga: { tu: 'esd', vista: 'tres', peso: true }, sale: { tu: 'up', vista: 'tres', rastros: [['up', 'hand_r', 0.53]] },
    recto: evita('esd', '1'), curvo: { tu: 'crd', el: '3', vista: 'detras', rastros: [['crd', 'hand_r', 0.38]] }, ataca: { tu: 'up', el: '2', vista: 'detras', rastros: [['up', 'hand_r', 0.53]] },
    desequilibrio: { tu: { pie_l: ['s', [-0.14, 0.27], -4, 0, 0, 0], pie_r: ['s', [0.12, -0.29], -48, 9, 0, 0], pelvis: [0.08, 0.89, -0.22], pecho: [-30, -10, 24], cabeza: [-6, -4, 14] }, el: 'G', d: 'guardia', mas: 0.4, tono: 'mal' }, guardia: { el: 'G', d: 'guardia', tono: 'bien' },
    lado: { tu: 'up', vista: 'frente', rastros: [['up', 'hand_r', 0.53]] }, mientras: { tu: { x: 'up', q: 0.68 }, vista: 'lado', rastros: [['up', 'hand_r', 0.53, 0.68]] }, pierna: { tu: 'up', vista: 'lado', aros: [['calf_r', 0.16]] }, otra: { tu: 'up', vista: 'frente', aros: [['hand_l', 0.13]], huellas: false },
  },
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
