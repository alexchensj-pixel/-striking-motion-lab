// En qué segundo de la animación se ve cada paso de la lección, qué parte se señala y desde dónde se ve mejor.
// Van en el mismo orden que los pasos de la lección. null: ese paso no sale en la animación y en el visor no aparece.
// p(segundo, [[huesos], metros de círculo] o varios, [lado, altura de la cámara en grados]). Lado: 0 de frente, -90 su derecha, 90 su izquierda, 180 por detrás.
const p = (t, marca, [lado, alto] = []) => ({ t, lado, alto, marca: marca.map(([huesos, radio]) => ({ huesos: huesos.split(' '), radio })) });
const PIE_I = ['ball_l', 0.15]; const PIE_D = ['ball_r', 0.15];
const GUANTE_I = ['hand_l', 0.17]; const GUANTE_D = ['hand_r', 0.17]; const GUANTES = ['hand_l hand_r', 0.27];
const CADERA = ['pelvis', 0.23];

export const MOMENTOS = {
  guardia: [
    p(1.2, [['foot_r', 0.18]], [-68, 9]),
    p(1.2, [PIE_I, PIE_D], [0, 62]),
    p(1.2, [GUANTES], [-14, 4]),
    p(1.2, [['thigh_r calf_r', 0.24]], [-84, 4]),
  ],
  desplazamientos: [p(0.42, [PIE_I]), p(0.8, [PIE_D])],
  jab: [
    p(0.5, [PIE_I]),
    p(1, [['head upperarm_l', 0.2]], [28, 5]),
    p(1, [GUANTE_I], [-48, 6]),
    p(0.5, [PIE_D], [-104, 9]),
    p(1, [['calf_l', 0.16]], [-86, 4]),
  ],
  cross: [
    p(0.46, [PIE_D], [-58, 10]),
    p(0.56, [CADERA], [-28, 8]),
    p(0.63, [['upperarm_r', 0.18]], [-24, 8]),
    p(1, [GUANTE_D]),
  ],
  crochet: [p(0.52, [PIE_I], [46, 12]), p(0.64, [CADERA], [22, 16]), p(1.05, [['lowerarm_l hand_l', 0.24]]), null, null],
  uppercut: [null, p(0.8, [GUANTE_D], [-54, 5]), p(1.12, [PIE_D], [-66, 9]), p(1.35, [GUANTE_D], [-54, 5])],
  teep: [p(0.35, [PIE_D]), p(0.86, [['calf_l', 0.17]]), p(1.35, [PIE_I]), p(1.74, [['calf_l', 0.17]])],
  'low-kick': [p(0.48, [PIE_I], [8, 36]), p(0.72, [['calf_l', 0.17]], [38, 9]), p(1.16, [['calf_r foot_r', 0.27]], [68, 10]), p(2.3, [GUANTES], [-20, 6])],
  'middle-kick': [p(0.4, [PIE_I]), p(0.74, [PIE_I], [-32, 6]), p(0.92, [CADERA]), p(1.18, [['foot_r', 0.18]])],
  rodillas: [p(0.62, [PIE_I]), p(1.16, [CADERA]), p(1.16, [['calf_r', 0.17]]), p(2, [GUANTES])],
  bloqueo: [p(0.36, [PIE_I]), p(1.05, [['calf_l lowerarm_l', 0.24]]), null, null],
  'manos-y-piernas': [null, p(0.42, [PIE_I]), p(1.18, [['foot_r', 0.18]]), null, null],
  'juego-de-pies': [null, p(0.72, [PIE_I, GUANTE_I]), null, null, null],
  combinaciones: [p(0.52, [GUANTE_I]), p(0.97, [GUANTE_D]), p(1.46, [['lowerarm_l hand_l', 0.24]]), p(2.4, [GUANTES])],
  salir: [null, null, p(0.4, [PIE_I], [118, 18]), p(0.66, [PIE_I], [118, 18]), p(1.3, [PIE_I, PIE_D], [-135, 22])],
};
export const tiene3D = (leccion) => Boolean(leccion && MOMENTOS[leccion.id]);
