import { useState } from 'react';
import { LECCIONES } from '../../Academy/lecciones.js';
import { clip as clipDe } from './clips.js';
import { cuandoSeCaen, cuantas, FALLOS, PARTES, mejora, paraGuardar } from './fallos.js';
import { minuto } from './pintar.js';

const veces = (n) => (n === 1 ? '1 vez' : `${n} veces`);
const lista = (x) => (x.length > 1 ? `${x.slice(0, -1).join(', ')} y ${x.at(-1)}` : x[0]);
const minuscula = (x) => x[0].toLocaleLowerCase('es') + x.slice(1), mayuscula = (x) => x[0].toLocaleUpperCase('es') + x.slice(1);
const dia = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
const cada = (c, f) => Math.max(1, Math.round(c.dura / cuantas(c.veces, f)));

// Lo primero que se lee: qué corregir, en una frase. O por qué no se puede decir.
const NADA = {
  corto: ['Es muy poco vídeo', 'Con menos de 5 segundos no se sabe si algo se te repite.'],
  parado: ['Aquí casi todo el rato estás descansando', 'Elige un momento del vídeo en el que estés entrenando.'],
  'no-se-ve': ['No se te ve lo bastante bien', 'Para el próximo: de lado, de cuerpo entero y sin la luz detrás. Este lo puedes repasar tú en un minuto.'],
};
export function Titular({ r, dura, distancia }) {
  const donde = r.primero && !r.aMano ? cuandoSeCaen(r.primero.momentos) : [];
  if (r.primero) return <div className="msml__clase-texto"><span className="msml__eyebrow">CORRIGE ESTO PRIMERO</span><h3>{FALLOS[r.primero.fallo].titulo}</h3><p>{r.aMano ? 'Lo has visto tú en tu vídeo.' : `Te pasa ${veces(r.primero.momentos.length)} en ${Math.round(dura)} segundos${donde.length ? `: ${lista(donde)}` : ''}.`}</p></div>;
  if (NADA[r.estado]) return <div className="msml__clase-texto"><h3>{NADA[r.estado][0]}</h3><p>{NADA[r.estado][1]}</p></div>;
  return <div className="msml__clase-texto"><span className="msml__eyebrow">BUEN TRABAJO</span><h3>{r.bien.length ? `${mayuscula(lista(r.bien.map((p) => PARTES[p].nombre.toLocaleLowerCase('es'))))}, en su sitio` : 'Nada que se te repita'}</h3><p>{r.aMano ? 'No has visto que se te repita nada.' : `En estos ${Math.round(dura)} segundos no se te repite ninguno de los fallos que miro.`} {distancia ? 'Sigue con tu semana.' : 'Los detalles, en clase.'}</p></div>;
}

// Cómo es bien hecho: la mitad derecha del clip de su lección.
export function Asi({ clip }) {
  const { video, foto } = clipDe(clip), quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <div className="msml__clase-asi"><video key={video} src={video} poster={foto} muted loop playsInline autoPlay={!quieto} aria-label="Cómo se hace bien" /><span className="msml__clase-marca is-bien">ASÍ</span></div>;
}

export function Resultado({ r, medida, fotos = {}, clases, cual, setCual, quita, queda, alEntrenar, alLeccion, alRepaso, otroMomento, children }) {
  const p = r.primero, f = p && FALLOS[p.fallo], leccion = f && LECCIONES.find((l) => l.id === f.leccion), va = p && medida && mejora(p.fallo, paraGuardar(medida, r, ''), clases);
  return <>
    {p && p.momentos.length > 1 && <div className="msml__momentos" role="group" aria-label="Cuándo te pasa">{p.momentos.slice(0, 8).map((q, i) => <button key={q.t} type="button" aria-pressed={i === cual} aria-label={`Verte en el segundo ${minuto(q.t)}`} onClick={() => setCual(i)}>{fotos[q.t] && <img src={fotos[q.t]} alt="" />}<span>{minuto(q.t)}</span></button>)}</div>}
    {f && <p className="msml__corrige"><strong>{f.haz}</strong>{f.porque}</p>}
    {va && <p className={`msml__va${va.mejor ? ' is-bien' : ''}`}>{va.mejor ? `Vas mejor: antes te pasaba cada ${va.antes} segundos. En este vídeo, cada ${va.ahora}.` : 'También te pasaba en tu vídeo anterior. Es lo que más te conviene entrenar.'}</p>}
    {!NADA[r.estado] && <ul className="msml__balance">
      {r.bien.length > 0 && p && <li className="is-bien"><b aria-hidden="true">✓</b><span>Ya te sale: {lista(r.bien.map((x) => PARTES[x].bien))}.</span></li>}
      {r.despues.length > 0 && <li><b aria-hidden="true">→</b><span>Lo siguiente: {lista(r.despues.slice(0, 3).map((g) => minuscula(FALLOS[g.fallo].titulo)))}.</span></li>}
      {r.suelta && <li><b aria-hidden="true">·</b><span>Solo una vez se te baja la mano: en el {minuto(r.suelta.t)}.</span></li>}
      {r.noVen.length > 0 && <li className="is-nada"><b aria-hidden="true">–</b><span>{r.aMano ? 'Te falta por mirar' : 'No se ven bien, así que no lo he mirado'}: {lista(r.noVen.map((x) => PARTES[x].noSeVe))}.</span></li>}
    </ul>}
    <div className="msml__clase-botones">
      {!NADA[r.estado] && <button type="button" className="msml__btn" onClick={() => alEntrenar(p?.fallo || null)}>{p ? 'Entrenar esto ahora' : 'Seguir con tu entrenador'}</button>}
      {r.estado === 'no-se-ve' && <button type="button" className="msml__btn" onClick={alRepaso}>Repasarlo yo</button>}
      {NADA[r.estado] && <button type="button" className={`msml__btn${r.estado === 'no-se-ve' ? ' msml__btn--ghost' : ''}`} onClick={otroMomento}>Elegir otro momento</button>}
      {!NADA[r.estado] && queda && <button type="button" className="msml__btn msml__btn--ghost" onClick={otroMomento}>Mirar otro trozo</button>}
      {children}
      {leccion && <button type="button" className="msml__btn msml__btn--ghost" onClick={() => alLeccion(leccion)}>Ver la lección</button>}
      {p && quita && <button type="button" className="msml__quita" onClick={quita}>En este momento no me pasa: quítalo</button>}
    </div>
  </>;
}

// Lo que salió en sus vídeos anteriores, y si el fallo de entonces le pasa menos.
export function Anterior({ clases, alEntrenar, alBorrar }) {
  const [todos, setTodos] = useState(false), [seguro, setSeguro] = useState(false); const pendiente = clases[0].primero;
  const antes = clases.filter((c) => pendiente && !c.aMano && c.reglas === clases[0].reglas && cuantas(c.veces, pendiente)).slice(0, 4).reverse();
  return <div className="msml__anterior">
    <ol>{(todos ? clases : clases.slice(0, 3)).map((c) => <li key={c.fecha}><time dateTime={c.fecha}>{dia(c.fecha)}</time><strong>{c.primero ? FALLOS[c.primero]?.titulo : 'Nada que se repita'}</strong>{c.primero && !c.aMano && <em>{veces(cuantas(c.veces, c.primero))}</em>}</li>)}</ol>
    {antes.length > 1 && <p className={`msml__va${cada(antes.at(-1), pendiente) > cada(antes[0], pendiente) ? ' is-bien' : ''}`}><strong>{FALLOS[pendiente].titulo}:</strong> {antes.map((c) => `cada ${cada(c, pendiente)} s`).join(' → ')}</p>}
    <div className="msml__clase-botones">
      {pendiente && <button type="button" className="msml__btn" onClick={() => alEntrenar(pendiente)}>Entrenar lo que te falta</button>}
      {clases.length > 3 && <button type="button" className="msml__btn msml__btn--ghost" aria-expanded={todos} onClick={() => setTodos(!todos)}>{todos ? 'Ver solo los últimos' : `Ver los ${clases.length}`}</button>}
      {alBorrar && (seguro ? <span className="msml__seguro"><span>¿Borrar lo guardado de tus vídeos y tus entrenamientos?</span><button type="button" className="msml__quita" onClick={() => { setSeguro(false); alBorrar(); }}>Sí, borrar</button><button type="button" className="msml__quita" onClick={() => setSeguro(false)}>No</button></span> : <button type="button" className="msml__quita" onClick={() => setSeguro(true)}>Borrar todo lo guardado</button>)}
    </div>
  </div>;
}
