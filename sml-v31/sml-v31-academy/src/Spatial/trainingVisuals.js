// Siete fotografías reales del material de entrenamiento. Una distinta por fase (la 5, clinch, solo se usa en grupos).
const phasePhotos = [
  { src: '/images/cine/IMG_4695.webp', alt: 'Preparación del material y ajuste de guantes antes de entrenar', caption: 'Preparación y movilidad' },
  { src: '/images/cine/IMG_4696.webp', alt: 'Trabajo de boxeo con compañero y manoplas al aire libre', caption: 'Primer contacto con el boxeo' },
  { src: '/images/cine/IMG_4697.webp', alt: 'Práctica técnica de Muay Thai con compañero', caption: 'Golpes y movimientos' },
  { src: '/images/cine/IMG_4698.webp', alt: 'Corrección técnica de golpes en una sesión de entrenamiento', caption: 'Trabajo técnico y correcciones' },
  { src: '/images/cine/IMG_4699.webp', alt: 'Trabajo de patadas sobre paos en exterior', caption: 'Trabajo con paos' },
  { src: '/images/cine/IMG_4700.webp', alt: 'Práctica de clinch y rodilla en sesión de Muay Thai', caption: 'Clinch y corta distancia' },
  { src: '/images/cine/IMG_3492.webp', alt: 'Trabajo físico y técnico de cierre de una sesión', caption: 'Resistencia y coordinación' },
];

export const trainingStepVisual = (index) => phasePhotos[index] || phasePhotos[0];
