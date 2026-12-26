// Vídeos, dibujos y miniaturas de la Academy, por nombre de archivo. Los clips se generan con scripts/clips-academy.mjs.
const ARCHIVOS = Object.fromEntries(
  Object.entries(import.meta.glob('../Assets/{Video,Images}/academy/*.{mp4,jpg,webp}', { eager: true, query: '?url', import: 'default' }))
    .map(([ruta, url]) => [ruta.split('/').pop(), url]),
);
export const archivo = (nombre) => ARCHIVOS[nombre];

// Lo que toca un día, en una frase: «Crochet y uppercut», «Manos y piernas, y salir por el lado». `mayuscula`: al principio de la frase.
export const enFrase = (lista, mayuscula) => {
  const nombres = lista.map((l, i) => (l.tipo || (mayuscula && !i) ? l.nombre : l.nombre.toLocaleLowerCase('es')));
  return nombres.join(nombres.some((n) => n.includes(' y ')) ? ', y ' : ' y ');
};
export const enlaceLeccion = (leccion) => `/academia?lesson=${encodeURIComponent(leccion.title)}`;
