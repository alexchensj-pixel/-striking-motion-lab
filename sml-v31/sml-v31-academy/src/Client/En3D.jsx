import { archivo } from '../Academy/archivos.js';
import { LECCIONES } from '../Academy/lecciones.js';
import { tiene3D } from '../Muneco/momentos.js';
import { mencionadas } from '../../server/academyBusca.mjs';

export const TECNICAS = LECCIONES.filter(tiene3D);
export const tecnicasDe = (...textos) => mencionadas(textos.filter(Boolean).join('.\n')).map((id) => TECNICAS.find((l) => l.id === id)).filter(Boolean);

// Botones para ver en 3D las técnicas que nombra un texto (una clase, un día de la rutina o una respuesta del entrenador IA).
export default function En3D({ textos = [], tecnicas = tecnicasDe(...textos), abrir }) {
  if (!tecnicas.length) return null;
  return <ul className="ms-en3d">{tecnicas.slice(0, 3).map((l) => <li key={l.id}><button type="button" onClick={() => abrir(l)}>
    <img src={archivo(`muneco-${l.id}.webp`)} alt="" width="336" height="420" loading="lazy" /><span><strong>{l.nombre}</strong>Ver en 3D</span>
  </button></li>)}</ul>;
}
