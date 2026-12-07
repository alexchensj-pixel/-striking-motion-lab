// Reutiliza exclusivamente fotografías reales que ya forman parte de la web.
import { entrenamientoMedia, fotosSesion } from '../Data/Media.js';

const existingPhotos = [
  { ...fotosSesion.individual[1], alt: 'Entrenamiento individual: preparación y movilidad' },
  { ...fotosSesion.individual[0], alt: 'Sesión individual de boxeo y primer contacto con los guantes' },
  { ...fotosSesion.grupos[0], alt: 'Entrenamiento en grupo reducido: desarrollo técnico' },
  { ...fotosSesion.grupos[1], alt: 'Entrenamiento en grupo: trabajo técnico y correcciones' },
  { ...fotosSesion.parejas[0], alt: 'Entrenamiento en pareja: trabajo con paos' },
  {
    src: entrenamientoMedia.sala?.poster || fotosSesion.individual[0].src,
    alt: entrenamientoMedia.sala?.alt || 'Entrenamiento técnico en sala',
  },
  {
    src: entrenamientoMedia.exterior?.poster || fotosSesion.grupos[0].src,
    alt: entrenamientoMedia.exterior?.alt || 'Entrenamiento al aire libre',
  },
];

export const trainingStepVisual = (index) => existingPhotos[index] || existingPhotos[0];
