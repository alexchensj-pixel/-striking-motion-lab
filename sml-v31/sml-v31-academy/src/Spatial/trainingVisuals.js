// Siete fotografías reales del material de entrenamiento enviado por el usuario.
// Una imagen distinta por fase; se reutilizan assets ya presentes en public/.
const phasePhotos = [
  { src: '/images/IMG_4695.webp', alt: 'Preparación del material y ajuste de guantes antes de entrenar', caption: 'Preparación y movilidad' },
  { src: '/images/IMG_4696.webp', alt: 'Trabajo de boxeo con compañero y manoplas al aire libre', caption: 'Primer contacto con el boxeo' },
  { src: '/IMG_3492.webp', alt: 'Práctica de patada de Muay Thai con compañero', caption: 'Golpes y movimientos' },
  { src: '/images/IMG_4698.webp', alt: 'Corrección técnica de golpes en una sesión de entrenamiento', caption: 'Trabajo técnico y correcciones' },
  { src: '/images/IMG_4699.webp', alt: 'Trabajo de patadas sobre paos en exterior', caption: 'Trabajo con paos' },
  { src: '/images/IMG_4700.jpeg', alt: 'Práctica de clinch y rodilla en sesión de Muay Thai', caption: 'Clinch y corta distancia' },
  { src: '/images/IMG_4702.svg', alt: 'Trabajo de desplazamientos y coordinación con escalera de agilidad', caption: 'Resistencia y coordinación' },
];

export const trainingStepVisual = (index) => phasePhotos[index] || phasePhotos[0];
