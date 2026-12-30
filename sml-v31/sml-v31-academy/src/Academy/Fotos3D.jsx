import { archivo } from './archivos.js';
import { FOTOS } from './fotos3d.js';

// Las fotos del entrenador 3D que van con cada apartado de la lección: enseñan lo mismo que dice el texto que tienen al lado. Se sacan con scripts/fotos3d.
const Foto = ({ n, alt, ancha }) => <img src={archivo(`3d-desplazamientos-${n}.webp`)} alt={alt} width={ancha ? 640 : 400} height={ancha ? 370 : 520} loading="lazy" />;
// Varias, una al lado de otra; `anchas` (dos personas), una debajo de otra en el móvil.
const Fila = ({ fotos, anchas, pie }) => <figure className={anchas ? 'academy__3d is-anchas' : 'academy__3d'}><ul>{fotos.map(([n, t, tono]) => <li key={n} className={tono ? `is-${tono}` : undefined}>
  <Foto n={n} alt={t} ancha={anchas} /><span>{tono === 'bien' ? '✓ ' : tono === 'mal' ? '✗ ' : ''}{t}</span></li>)}</ul>{pie && <figcaption>{pie}</figcaption>}</figure>;

const [PIES, PASO, DISTANCIA, BASE, CUANDO, CUANDO_NO, ANTES] = FOTOS.desplazamientos;
const DESPLAZAMIENTOS = {
  que: [
    <Fila key="0" fotos={PIES} />,
    <Fila key="1" pie="Yendo hacia delante. La huella apagada es donde estaba el pie." fotos={PASO} />,
  ],
  para: [
    <Fila key="0" anchas pie="Tú, a la izquierda." fotos={DISTANCIA} />,
    <Fila key="1" anchas fotos={BASE} />,
  ],
  cuando: { anchas: true, fotos: CUANDO.map(([n]) => n) },
  cuandoNo: <Fila fotos={CUANDO_NO} />,
  antes: { fotos: ANTES.map(([n]) => n) },
};

export const FOTOS_3D = { desplazamientos: DESPLAZAMIENTOS };

export const PuntosConFoto = ({ lista, anchas, fotos }) => <ul className={anchas ? 'academy__con3d is-anchas' : 'academy__con3d'}>{lista.map((punto, i) => <li key={punto}>
  <Foto n={fotos[i]} alt="" ancha={anchas} /><span>{punto}</span></li>)}</ul>;
