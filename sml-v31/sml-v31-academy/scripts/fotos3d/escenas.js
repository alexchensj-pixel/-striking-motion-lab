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

// Las patadas: a cuánto queda la otra persona para que llegue la parte con la que se pega.
const TIBIA = ['calf_r+foot_r', 0.17], RECHAZA = { pecho: [-30, -20, 0], cabeza: [-4, -4, 0], pelvis: [-0.02, 0.89, -0.30] };
const D = { teep: 1.05, low: 1.12, mid: 1.24, rod: 1.02 };
const da = (x, el = 'G', mas = {}) => ({ tu: x, el, d: D[x.x || x], ...mas });
const CARGADA = { pelvis: [0.03, 0.87, 0.03], pecho: [-32, 16, 0] };
const PASO_LOW = { x: 'low', q: 0.5 };
// La patada que se bloquea: tibia contra tibia. Y el pivote: quedas a un lado, mirando a la otra persona.
const CHOCA = { el: { x: 'low', pie_r: ['a', 'm', [-0.08, 0.84, 1.08], { flex: 46, polo: [0.3, 0.4, 1] }] }, d: 1.1, corre: [0, -0.34], a: 84, e: 9, lejos: 5 };
const GIRADO = { gira: -45, corre: [0.3, 0.75], d: 1.2, a: 122, e: 30, lejos: 5.4 };
// Fuerza y movilidad.
const SENTADILLA = { pelvis: [0, 0.56, -0.24], cadera: [0, 30, 0], pecho: [0, 30, 0], cabeza: [0, 6, 0], pie_l: ['s', [0.24, 0.04], 26, 0, 0, 0], pie_r: ['s', [-0.24, 0.04], -26, 0, 0, 0] };
const PIE_IGUAL = { pie_l: ['s', [0.16, 0.04], 12, 0, 0, 0], pie_r: ['s', [-0.16, 0.04], -12, 0, 0, 0], cadera: [0, 0, 0], pecho: [0, 0, 0], cabeza: [0, 4, 0], pelvis: [0, 0.93, 0] };
const AL_PECHO = { mano_l: ['p', [0.12, 0.02, 0.30]], mano_r: ['p', [0.12, 0.02, 0.30]] };
const ARRIBA = { ...PIE_IGUAL, pecho: [0, -8, 0], mano_l: ['c', [0.13, 0.36, 0.02]], mano_r: ['c', [0.13, 0.36, 0.02]], codo_l: [1, 0.1, 0.3], codo_r: [1, 0.1, 0.3] };
const ABAJO = { ...PIE_IGUAL, pelvis: [0, 0.76, -0.22], cadera: [0, 46, 0], pecho: [0, 58, 0], cabeza: [0, 34, 0], mano_l: ['m', [0.13, 0.52, 0.42]], mano_r: ['m', [-0.13, 0.52, 0.42]], codo_l: [0.6, -0.5, -0.6], codo_r: [0.6, -0.5, -0.6] };
const SUELTO = { ...PIE_IGUAL, mano_l: ['w', [0.10, -0.52, 0.06]], mano_r: ['w', [0.10, -0.52, 0.06]], codo_l: [0.4, -0.2, -1], codo_r: [0.4, -0.2, -1] };

export const ESCENAS = {
  teep: {
    rodilla: { tu: { x: 'teep', q: 0.52 }, vista: 'lado' }, estira: { tu: 'teep', vista: 'lado', aros: [['ball_l', 0.13]] },
    empuja: da('teep', RECHAZA, { mas: -0.14 }), jab: { tu: '1', vista: 'lado' }, pierna: { tu: 'teep', vista: 'lado' },
    frena: da('teep', '1'), recoloca: da({ x: 'teep', q: 1.14 }, RECHAZA, { mas: 0.2 }),
    avanza: da('teep', 'G', { viene: true }), lejos: { tu: '1', el: 'G', mas: 0.4 }, aprieta: da('teep', CARGADA),
    encima: { tu: { x: 'teep', q: 0.52 }, el: 'G', d: 0.62, tono: 'mal' }, salir: { tu: 'G', el: '1', ataca: 'el', paso: [0, 0.42], vista: 'detras' },
    sube: { tu: { x: 'teep', q: 0.52 }, vista: 'tres', aros: [['calf_l', 0.15]] }, apoyo: { tu: 'teep', vista: 'tres', peso: true }, bola: { tu: 'teep', vista: 'lado', aros: [['ball_l', 0.13]], huellas: false }, recoge: { tu: { x: 'teep', q: 1.14 }, vista: 'lado', tono: 'bien' },
  },
  'low-kick': {
    tibia: da('low', 'G', { vista: 'tras', aros: [TIBIA] }), paso: { tu: PASO_LOW, vista: 'alto', peso: 'l' }, gira: { tu: 'low', vista: 'tres', rastros: [['low', 'foot_r', 0.68]] },
    castiga: da('low', 'G', { arosEl: [['calf_l', 0.2, 0.12]] }), linea: { tu: PASO_LOW, el: '1', d: 1.3, corre: [0, 0.3], a: 84, e: 60, lejos: 5.4 },
    manos: da('low', TAPADO, { vista: 'tras' }), cargada: da('low', CARGADA, { vista: 'tras' }), quieta: da('low', 'G', { vista: 'tras' }),
    sinpaso: { tu: 'G', el: '2', ataca: 'el', tono: 'mal' }, conpaso: { tu: PASO_LOW, el: '2', d: 1.3, corre: [0, 0.3], a: 84, e: 60, lejos: 5.4, tono: 'bien' },
    primero: { tu: PASO_LOW, a: 4, e: 44, flechas: [[0.28, 0.24, 0.56, 0.5]] }, peso: { tu: 'low', vista: 'tres', peso: 'l' }, cadera: { tu: 'low', vista: 'frente', aros: [['pelvis', 0.2]] }, espinilla: { tu: 'low', vista: 'lado', aros: [TIBIA], huellas: false },
  },
  'middle-kick': {
    cuerpo: da('mid', TAPADO), punta: { tu: { x: 'mid', q: 0.48 }, vista: 'tres', aros: [['foot_l', 0.14]] }, gira: { tu: { x: 'mid', q: 0.66 }, vista: 'tres', aros: [['pelvis', 0.2]] }, suelta: { tu: 'mid', vista: 'tres', rastros: [['mid', 'foot_r', 0.6]] },
    cadera: { tu: 'mid', vista: 'frente', aros: [['pelvis', 0.2]] }, llega: { tu: 'mid', vista: 'lado' }, codos: da('mid', { mano_l: ['c', [0.10, -0.42, 0.18]], mano_r: ['c', [0.10, -0.36, 0.18]] }), hueco: { tu: '3', el: { mano_l: ['c', [0.10, -0.42, 0.18]], mano_r: ['c', [0.10, -0.36, 0.18]] }, vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] },
    media: da('mid'), trasundos: da('mid', TAPADO, { vista: 'tras' }), lado: da('mid', 'G', { vista: 'tras' }),
    cerca: { tu: 'G', el: 'G', d: 0.62, tono: 'mal' }, rodilla: da('rod', TAPADO, { tono: 'bien' }),
    apoyo: { tu: 'mid', vista: 'tres', aros: [['foot_l', 0.15]] }, cintura: { tu: { x: 'mid', q: 0.66 }, vista: 'frente', aros: [['pelvis', 0.2]] }, latigo: { tu: 'mid', vista: 'lado', rastros: [['mid', 'foot_r', 0.6]] }, vuelve: { tono: 'bien' },
  },
  rodillas: {
    cuerpo: da('rod', TAPADO), paso: { tu: { x: 'rod', q: 0.48 }, vista: 'lado', peso: 'l' }, entra: { tu: 'rod', vista: 'lado', aros: [['pelvis', 0.2]] },
    cerca: da('rod', 'G', { vista: 'detras' }), dobla: { tu: { x: 'rod', q: 0.56 }, vista: 'lado' }, punta: { tu: 'rod', vista: 'lado', aros: [['calf_r', 0.15]] },
    agarre: da('rod', 'G'), abdomen: da('rod', TAPADO), avanza: da('rod', 'G', { viene: true }),
    lejos: da('rod', 'G', { mas: 0.5, tono: 'mal' }), patada: da('mid', TAPADO, { tono: 'bien' }),
    delante: { tu: 'rod', vista: 'lado', rastros: [['rod', 'calf_r', 0.56]] }, puntillas: { tu: 'rod', vista: 'tres', aros: [['foot_l', 0.14]] }, tronco: { tu: 'rod', vista: 'lado', aros: [['spine_03', 0.22]] }, talon: { tu: 'rod', vista: 'lado', aros: [['foot_r', 0.14]], huellas: false },
  },
  bloqueo: {
    para: { tu: 'blo', ...CHOCA },
    uno: { tu: 'blo', vista: 'tres' }, dos: { tu: { x: 'dev', q: 0.26 }, vista: 'tres' }, tres: { tu: 'dev', vista: 'tres' },
    pilla: { tu: 'G', el: 'low', d: D.low, lejos: 5.1, tono: 'mal' }, cede: { tu: 'blo', ...CHOCA, tono: 'bien' }, costado: { tu: 'blo', vista: 'frente', aros: [['calf_l+lowerarm_l', 0.17]] }, libres: { tu: 'blo', vista: 'frente', aros: OREJAS, huellas: false },
    pierna: { tu: 'blo', ...CHOCA, a: 66, e: 18 }, vuelta: { tu: 'blo', ...CHOCA, a: 75, e: 12 }, sinpaso: { tu: 'blo', ...CHOCA, a: 58, e: 24 },
    manos: { tu: 'blo', el: '2', ataca: 'el', tono: 'mal' }, atras: { tu: 'G', el: 'low', d: 1.62, lejos: 5.2, tono: 'bien' },
    nomano: { tu: 'blo', vista: 'lado', aros: [['calf_l+foot_l', 0.18]] }, codo: { tu: 'blo', vista: 'frente', aros: [['calf_l+lowerarm_l', 0.17]] }, recto: { tu: 'blo', vista: 'lado', tono: 'bien' }, baja: { tu: { x: 'dev', q: 0.26 }, vista: 'lado', peso: 'l' },
  },
  'manos-y-piernas': {
    uno: { tu: '1', vista: 'tres' }, dos: { tu: '2', vista: 'tres' }, tres: { tu: '3', vista: 'tres' }, cuatro: { tu: 'mid', vista: 'tres' }, rodilla: { tu: 'rod', vista: 'tres' }, crochet: { tu: '3', vista: 'tres' },
    suben: { tu: '2', el: TAPADO }, entra: da('mid', TAPADO), bajan: da('rod', { mano_l: ['c', [0.10, -0.42, 0.18]], mano_r: ['c', [0.10, -0.36, 0.18]] }), arriba: { tu: '3', el: { mano_l: ['c', [0.10, -0.42, 0.18]], mano_r: ['c', [0.10, -0.36, 0.18]] }, vista: 'cenital', rastros: [['3', 'hand_l', 0.38]] },
    cubre: { tu: '1', el: TAPADO }, media: da('mid', TAPADO, { vista: 'detras' }), salir: { tu: 'G', el: TAPADO, d: 'guardia', paso: [-0.3] },
    sinbase: { tu: { pie_l: ['s', [-0.14, 0.27], -4, 0, 0, 0], pie_r: ['s', [0.12, -0.29], -48, 9, 0, 0], pelvis: [0.08, 0.89, -0.22], pecho: [-30, -10, 24], cabeza: [-6, -4, 14] }, vista: 'frente', tono: 'mal' }, conbase: { vista: 'frente', tono: 'bien' },
    abren: { tu: '2', vista: 'lado', rastros: [['1', 'hand_l'], ['2', 'hand_r']] }, paso: { tu: { x: 'mid', q: 0.44 }, vista: 'alto', aros: [['foot_l', 0.15]] }, apoyo: { tu: 'mid', vista: 'tres', aros: [['foot_l', 0.15]] }, oreja: { tu: 'mid', vista: 'frente', aros: [['hand_l', 0.13]], huellas: false },
  },
  salir: {
    lateral: { vista: 'alto', paso: [0, 0.42] }, pivote: { vista: 'alto', gira: -60 }, guardia: { el: 'G', ...GIRADO },
    frente: { tu: '1', el: '1', tono: 'mal' }, fuera: { tu: 'G', el: '1', ataca: 'el', paso: [0, 0.46], vista: 'detras', tono: 'bien' }, rincon: { tu: 'G', el: '2', ...GIRADO },
    combo: { tu: 'G', el: TAPADO, d: 'guardia', paso: [0, 0.46], vista: 'detras' }, recta: { tu: 'G', el: 'G', d: 'guardia', paso: [0, 0.46], viene: true, vista: 'detras' }, sinsitio: { tu: 'G', el: 'G', ...GIRADO, viene: true },
    primero: { tu: '2', vista: 'alto', rastros: [['2', 'hand_r']] }, cuarto: { vista: 'alto', gira: -80, tono: 'bien' }, pasado: { vista: 'alto', gira: -150, lejos: 5.8, tono: 'mal' },
    punta: { tu: { x: 'piv', q: 0.76 }, vista: 'tres', aros: [['ball_l', 0.13]] }, arco: { vista: 'cenital', gira: -70 }, separados: { vista: 'frente', tono: 'bien' }, manos: { vista: 'torso', aros: OREJAS, huellas: false },
  },
  movilidad: {
    abre: { tu: { ej: 'mariposa', q: 0.9 }, a: 30, y: 0.5, huellas: false }, gira: { tu: { ej: 'barra', q: 0.9 }, a: 60, barra: true, y: 0.76, lejos: 5.5 }, suave: { tu: { ej: 'apertura', q: 0.1 }, a: 8, y: 0.6, huellas: false },
    sube: { tu: 'mid', vista: 'tres', aros: [['pelvis', 0.2]] }, aductores: { tu: { ej: 'zancadas', q: 0.6 }, a: 0, y: 0.62, aros: [['thigh_l+calf_l', 0.17]], huellas: false },
    antes: { tu: { ej: 'barra', q: 0.9 }, a: 60, barra: true, ancha: true, y: 0.74, lejos: 5.4 }, despues: { tu: { ej: 'suelo', q: 0 }, a: 74, y: 0.3, lejos: 3.4, ancha: true, huellas: false }, sueltos: { tu: { ej: 'mariposa', q: 0.9 }, a: 58, y: 0.44, lejos: 3.4, ancha: true, huellas: false },
    poco: { tu: { ej: 'mariposa', q: 0 }, a: 30, y: 0.5, huellas: false }, tira: { tu: { ej: 'zancadas', q: 0.6 }, a: 0, y: 0.62, huellas: false }, respira: { tu: { ej: 'suelo', q: 0 }, a: 40, y: 0.45, huellas: false }, lados: { tu: { ej: 'zancadas', q: 1.36 }, a: 0, y: 0.62, huellas: false },
  },
  fuerza: {
    sentadilla: { tu: { ...SENTADILLA, ...AL_PECHO }, balon: 0.13 }, arriba: { tu: ARRIBA, balon: 0.15, y: 1.06, lejos: 6 }, extra: { tu: ABAJO, balon: 0.15, vista: 'lado' },
    instante: { tu: '2', vista: 'lado', rastros: [['2', 'hand_r']] }, camino: { tu: '2', aros: [['calf_r', 0.13], ['pelvis', 0.2], ['hand_r', 0.13]] },
    calienta: { tu: '1', ancha: true, vista: 'lado' }, descansa: { tu: SUELTO, ancha: true, huellas: false }, controla: { tu: SENTADILLA, ancha: true, y: 0.62, lejos: 3.9, tono: 'bien' },
    velocidad: { tu: '1', vista: 'lado', rastros: [['1', 'hand_l']] }, piernas: { tu: { ...SENTADILLA, ...AL_PECHO }, balon: 0.13, aros: [['calf_l', 0.15], ['calf_r', 0.15], ['pelvis', 0.2]] }, recta: { tu: { ...SENTADILLA, ...AL_PECHO }, balon: 0.13, vista: 'lado', tono: 'bien' }, termina: { tu: SUELTO, vista: 'frente', huellas: false },
  },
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
