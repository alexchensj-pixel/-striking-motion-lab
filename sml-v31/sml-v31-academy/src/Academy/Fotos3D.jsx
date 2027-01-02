import { archivo } from './archivos.js';
import { FOTOS } from './fotos3d.js';

// Las fotos del entrenador 3D que van con cada apartado de la lección: enseñan lo mismo que dice el texto que tienen al lado. Se sacan con scripts/fotos3d.
const Foto = ({ id, n, alt, ancha }) => <img src={archivo(`3d-${id}-${n}.webp`)} alt={alt} width={ancha ? 640 : 400} height={ancha ? 370 : 520} loading="lazy" />;
// Varias, una al lado de otra; `anchas` (dos personas), una debajo de otra en el móvil.
const Fila = ({ id, f, anchas, pie }) => <figure className={anchas ? 'academy__3d is-anchas' : 'academy__3d'}><ul>{f.map(([n, t, tono]) => <li key={n} className={tono ? `is-${tono}` : undefined}>
  <Foto id={id} n={n} alt={t} ancha={anchas} /><span>{tono === 'bien' ? '✓ ' : tono === 'mal' ? '✗ ' : ''}{t}</span></li>)}</ul>{pie && <figcaption>{pie}</figcaption>}</figure>;

export const FOTOS_3D = Object.fromEntries(Object.entries(FOTOS).map(([id, { que, para, cuando, cuandoNo, antes }]) => {
  const filas = (lista) => lista.map((fila) => <Fila key={fila.f[0][0]} id={id} {...fila} />);
  return [id, { que: filas(que), para: filas(para), cuando: cuando && { id, anchas: true, fotos: cuando.f }, cuandoNo: cuandoNo && <Fila id={id} {...cuandoNo} />, antes: antes && { id, fotos: antes } }];
}));

export const PuntosConFoto = ({ id, lista, anchas, fotos }) => <ul className={anchas ? 'academy__con3d is-anchas' : 'academy__con3d'}>{lista.map((punto, i) => <li key={punto}>
  {fotos[i] && <Foto id={id} n={fotos[i]} alt="" ancha={anchas} />}<span>{punto}</span></li>)}</ul>;
