import { ademas, cambios, cuantas, FALLOS } from './clase/fallos.js';
import { combo, escrito } from './entrenador/combos.js';

const dia = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
const mayuscula = (x) => x[0].toLocaleUpperCase('es') + x.slice(1);

// Para el entrenador: qué le sale a este alumno en sus vídeos y qué entrena por su cuenta. Se rellena solo, con lo que hace el alumno.
export default function Hecho({ entreno: { clases, combos, sesiones, ultima } }) {
  const cambio = cambios(clases), van = cambio?.lista.filter((x) => x.mejor) ?? [];
  const hechos = Object.entries(combos).sort((a, b) => b[1].fecha.localeCompare(a[1].fecha)).map(([id, x]) => ({ ...x, c: combo(id) })).filter((x) => x.c);
  return <section className="msml__section" aria-labelledby="msml-hecho-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">SE RELLENA SOLO</span><h2 id="msml-hecho-title">Lo que hace por su cuenta</h2></div><span className="msml__count">{clases.length} {clases.length === 1 ? 'vídeo' : 'vídeos'}</span></div>
    <div className="msml__anterior">
      {clases.length > 0 ? <ol>{clases.slice(0, 5).map((c) => <li key={c.fecha}><time dateTime={c.fecha}>{dia(c.fecha)}</time><strong>{c.primero ? mayuscula(FALLOS[c.primero].suyo) : 'Nada que se repita'}{ademas(c).length > 0 && <small>Y también: {ademas(c).map(([f, n]) => `${FALLOS[f].suyo} (${n})`).join('; ')}.</small>}</strong>{c.primero && !c.aMano && <em>{cuantas(c.veces, c.primero)} en {c.dura} s</em>}</li>)}</ol> : <p className="msml__va">Todavía no ha subido ningún vídeo.</p>}
      {van.length > 0 && <p className="msml__va is-bien">Desde el {dia(cambio.de)} va mejor en: {van.map((x) => `${FALLOS[x.fallo].suyo} (antes, cada ${x.antes} s; ahora, ${x.ahora ? `cada ${x.ahora} s` : 'ninguna vez'})`).join('; ')}.</p>}
      <p className="msml__va">{hechos.length ? <>Con el entrenador online: {sesiones} {sesiones === 1 ? 'sesión completa' : 'sesiones completas'}, la última vez el {dia(ultima)}. Lo que más ha hecho: {[...hechos].sort((a, b) => b.veces - a.veces).slice(0, 3).map((x) => `${escrito(x.c)} (${x.veces})`).join('; ')}.</> : 'Todavía no ha entrenado con el entrenador online.'}</p>
    </div>
  </section>;
}
