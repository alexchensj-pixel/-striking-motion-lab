// Los clips de las lecciones con «así no» a la izquierda y «así sí» a la derecha. Solo los que se usan aquí, para no cargar los de toda la Academia.
const de = (archivos) => Object.fromEntries(Object.entries(archivos).map(([ruta, url]) => [ruta.split('/').pop().split('.')[0], url]));
const videos = de(import.meta.glob('../../Assets/Video/academy/error-{guardia,cross,combinaciones,uppercut,crochet,pegar-y-esquivar,manos-y-piernas,bloqueo,jab,esquiva,rodillas,desplazamientos,salir,teep}.mp4', { eager: true, query: '?url', import: 'default' }));
const fotos = de(import.meta.glob('../../Assets/Images/academy/error-{guardia,cross,combinaciones,uppercut,crochet,pegar-y-esquivar,manos-y-piernas,bloqueo,jab,esquiva,rodillas,desplazamientos,salir,teep}.webp', { eager: true, query: '?url', import: 'default' }));
export const clip = (nombre) => ({ video: videos[nombre], foto: fotos[nombre] });
