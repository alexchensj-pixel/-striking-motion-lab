export const DISCIPLINES = [
  {
    id: 'boxeo',
    name: 'Boxeo',
    short: 'Puños, distancia y desplazamiento',
    description: 'Construye una base sólida de boxeo, aprende a conectar los golpes y a recuperar tu posición.',
    context: 'El itinerario de boxeo se centra en los puños, la guardia, los ángulos y el juego de pies. No incluye patadas, rodillas ni codos.',
    image: 'boxeo',
    levels: [
      { id: '01', name: 'Fundamentos', goal: 'Construye una posición estable y aprende a moverte sin perder la guardia.', lessons: ['La guardia', 'Los desplazamientos'] },
      { id: '02', name: 'Arsenal de puños', goal: 'Aprende los golpes básicos y sus principales componentes técnicos.', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)'] },
      { id: '03', name: 'Integración', goal: 'Coordina apoyos, rotación y combinaciones en una práctica continua.', lessons: ['Sincronización de apoyos y rotación', 'Rutina técnica en solitario'] },
      { id: '04', name: 'Rendimiento', goal: 'Trabaja transferencia de fuerza, estabilidad y cambios de dirección.', lessons: ['Transferencia de fuerza y escalera avanzada'] },
    ],
    groups: [
      { name: 'Base y movilidad', lessons: ['La guardia', 'Los desplazamientos'] },
      { name: 'Golpes', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)'] },
      { name: 'Integración y rendimiento', lessons: ['Sincronización de apoyos y rotación', 'Rutina técnica en solitario', 'Transferencia de fuerza y escalera avanzada'] },
    ],
  },
  {
    id: 'muay-thai',
    name: 'Muay Thai',
    short: 'Puños, piernas, rodillas y distancia',
    description: 'Aprende a combinar las distintas armas del Muay Thai y a gestionar el equilibrio y la distancia.',
    context: 'El contenido disponible cubre guardia, desplazamientos, puños, patadas, rodillas y teep. Los módulos específicos de codos y clinch quedan señalados como siguientes contenidos por desarrollar.',
    image: 'muay',
    levels: [
      { id: '01', name: 'Fundamentos', goal: 'Construye la guardia, el equilibrio y los desplazamientos.', lessons: ['La guardia', 'Los desplazamientos'] },
      { id: '02', name: 'Arsenal técnico', goal: 'Aprende puños, patadas, rodillas y frontales con atención a la recuperación de la posición.', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)', 'Low kick (patada baja)', 'Middle kick (patada media)', 'Rodillas', 'Frontales / Teep'] },
      { id: '03', name: 'Integración', goal: 'Mejora la movilidad y coordina las técnicas en secuencias.', lessons: ['Movilidad de cadera para patear', 'Sincronización de apoyos y rotación', 'Rutina técnica en solitario'] },
      { id: '04', name: 'Rendimiento', goal: 'Desarrolla estabilidad y transferencia de fuerza.', lessons: ['Transferencia de fuerza y escalera avanzada'] },
    ],
    groups: [
      { name: 'Base y movilidad', lessons: ['La guardia', 'Los desplazamientos', 'Movilidad de cadera para patear'] },
      { name: 'Puños', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)'] },
      { name: 'Piernas y rodillas', lessons: ['Low kick (patada baja)', 'Middle kick (patada media)', 'Rodillas', 'Frontales / Teep'] },
      { name: 'Integración y rendimiento', lessons: ['Sincronización de apoyos y rotación', 'Rutina técnica en solitario', 'Transferencia de fuerza y escalera avanzada'] },
    ],
  },
  {
    id: 'k1',
    name: 'Kickboxing / K1',
    short: 'Puños, patadas, ritmo y combinaciones',
    description: 'Desarrolla una base de kickboxing y aprende a enlazar puños y piernas con continuidad.',
    context: 'El itinerario K1 utiliza los contenidos de puños, patadas, rodillas y desplazamientos disponibles. Se diferencia del Muay Thai por su reglamento: no se presentan codos ni trabajo prolongado de clinch como parte del K1.',
    image: 'k1',
    levels: [
      { id: '01', name: 'Fundamentos', goal: 'Construye una guardia equilibrada y aprende a desplazarte.', lessons: ['La guardia', 'Los desplazamientos'] },
      { id: '02', name: 'Arsenal técnico', goal: 'Aprende a utilizar puños, patadas y rodillas dentro del contexto K1.', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)', 'Low kick (patada baja)', 'Middle kick (patada media)', 'Rodillas', 'Frontales / Teep'] },
      { id: '03', name: 'Integración', goal: 'Coordina apoyos, movilidad y secuencias de golpeo.', lessons: ['Movilidad de cadera para patear', 'Sincronización de apoyos y rotación', 'Rutina técnica en solitario'] },
      { id: '04', name: 'Rendimiento', goal: 'Trabaja estabilidad y transferencia de fuerza.', lessons: ['Transferencia de fuerza y escalera avanzada'] },
    ],
    groups: [
      { name: 'Base y movilidad', lessons: ['La guardia', 'Los desplazamientos', 'Movilidad de cadera para patear'] },
      { name: 'Puños', lessons: ['Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)'] },
      { name: 'Piernas y rodillas', lessons: ['Low kick (patada baja)', 'Middle kick (patada media)', 'Rodillas', 'Frontales / Teep'] },
      { name: 'Integración y rendimiento', lessons: ['Sincronización de apoyos y rotación', 'Rutina técnica en solitario', 'Transferencia de fuerza y escalera avanzada'] },
    ],
  },
];

export const DISCIPLINE_IMAGES = {
  boxeo: '/src/Assets/Images/still-boxeo.jpg',
  muay: '/src/Assets/Images/still-muay-thai.jpg',
  k1: '/src/Assets/Images/still-k1.jpg',
};

export const STORAGE_KEY = 'sml-academy-phase-1-progress';
