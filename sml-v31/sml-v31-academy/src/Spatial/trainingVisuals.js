// Fotos de las 7 fases de «La experiencia de entrenamiento» (SpatialApp).
// Para cambiar la foto de una fase sin tocar código: deja el archivo en src/Assets/Images/entrenamiento/ con el nombre
// fase-01 … fase-07 (.jpg, .jpeg o .webp). Tiene prioridad sobre la imagen de reserva de abajo.
import { entrenamientoMedia, fotosSesion } from '../Data/Media.js';

const dropped = Object.fromEntries(
  Object.entries(import.meta.glob('../Assets/Images/entrenamiento/fase-*.{jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]),
);

const notebook = (file) => `/images/lesson-notebook/${file}`;
const sesionReal = entrenamientoMedia.sala?.poster
  ? { src: entrenamientoMedia.sala.poster, alt: entrenamientoMedia.sala.alt }
  : { src: fotosSesion.individual[0].src, alt: 'Sesión individual de entrenamiento en Striking Motion Lab' };

// Imágenes de reserva, elegidas por tema de cada fase (mismo orden que las tarjetas).
const FALLBACK = [
  { src: notebook('movilidad.jpg'), alt: 'Movilidad de cadera y hombros para preparar el cuerpo antes de entrenar', caption: 'Movilidad' },
  { src: notebook('jab.jpg'), alt: 'Primer contacto con los guantes: el jab como inicio del uno-dos', caption: 'Uno-dos' },
  { src: notebook('combos.jpg'), alt: 'Combinaciones de golpes que conectan el tren superior y el inferior', caption: 'Combinaciones' },
  { src: notebook('sincronizacion.jpg'), alt: 'Rotación y sincronización del cuerpo al golpear', caption: 'Mecánica y rotación' },
  { ...sesionReal, caption: 'Trabajo con paos' },
  { src: notebook('clinch.jpg'), alt: 'Clinch: control de la posición a corta distancia en Muay Thai', caption: 'Clinch' },
  { src: notebook('lowkick.jpg'), alt: 'Patada baja en el bloque final de resistencia', caption: 'Bloque final' },
];

export const trainingStepVisual = (index) => {
  const base = FALLBACK[index] || FALLBACK[0];
  const url = dropped[`fase-${String(index + 1).padStart(2, '0')}`];
  return url ? { ...base, src: url } : base;
};
