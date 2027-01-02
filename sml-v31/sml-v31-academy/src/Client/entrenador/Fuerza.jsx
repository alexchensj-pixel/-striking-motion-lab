import { useState } from 'react';
import { archivo } from '../../Academy/archivos.js';
import { LECCIONES } from '../../Academy/lecciones.js';
import AlLado from './AlLado.jsx';
import { useGustos } from './gustos.js';
import { EXPLOSIVA, minutosDe } from './juntos.js';
import { cantidad, cuantas, RUTINAS } from './rutinas.js';
import SalaFuerza from './SalaFuerza.jsx';
import { calla, despierta } from './voz.js';

// Las rutinas de fuerza del entrenador, para hacerlas en el gimnasio con el entrenador 3D al lado, y la de su vídeo de explosividad, que va por tiempo.
export default function Fuerza({ alLeccion }) {
  const [gustos, gusto] = useGustos(), [cual, setCual] = useState(null), rutina = RUTINAS.find((r) => r.id === cual);
  const empieza = (r) => { calla(Boolean(gustos.callado)); despierta(`${r.titulo}.`); setCual(r.id); }, x = EXPLOSIVA, suya = () => alLeccion(LECCIONES.find((l) => l.id === x.leccion));
  return <section className="msml__section" id="msml-fuerza" aria-labelledby="msml-fuerza-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">EN EL GIMNASIO</span><h2 id="msml-fuerza-title">Fuerza</h2></div></div>
    <p className="msml__clase-idea">Elige: explosiva por tiempo, con mi vídeo y el entrenador online a la vez, o la rutina por series, a tu ritmo. La voz te dice qué viene.</p>
    <ul className="msml__juntos is-fuerza">{RUTINAS.map((r) => <li key={r.id}>
      <img src={archivo(r.foto)} alt="" width="600" height="800" loading="lazy" />
      <div><h3>{r.titulo}</h3><small>{r.que}</small>
        <details><summary>Qué vas a hacer</summary>{r.bloques.map((b) => <div key={b.titulo}><h4>{b.titulo}</h4><p>{b.nota}{b.segundos && `, de ${b.segundos[0] / 60} a ${b.segundos[1] / 60} minutos`}</p>{b.tipo !== 'calienta' && <ul>{b.ejercicios.map((e) => <li key={e.id}><span>{e.titulo}</span><b>{b.tipo === 'series' && `${cuantas(b.series)} × `}{cantidad(e)}</b></li>)}</ul>}</div>)}<p>Necesitas: {r.material.charAt(0).toLocaleLowerCase('es')}{r.material.slice(1)}</p></details>
        <button type="button" className="msml__btn" aria-label={`Empezar: ${r.titulo}`} onClick={() => empieza(r)}>Empezar</button></div>
    </li>)}<li>
      <img src={archivo(x.foto)} alt="" width="600" height="800" loading="lazy" />
      <div><h3>{x.titulo}</h3><small>{x.rondas.length} ejercicios · {x.trabajo} s a tope, {x.descanso} s de descanso · {minutosDe(x)} minutos</small>
        <details><summary>Qué vas a hacer</summary><ol>{x.rondas.map((r) => <li key={r.clip}>{r.titulo}</li>)}</ol><p>Necesitas: {x.material.charAt(0).toLocaleLowerCase('es')}{x.material.slice(1)}</p><button type="button" className="msml__quita" onClick={suya}>Ver la lección</button></details>
        <AlLado clase={x} alLeccion={suya} className="msml__btn" aria-label={`Empezar: ${x.titulo}`}>Empezar</AlLado></div>
    </li></ul>
    {rutina && <SalaFuerza rutina={rutina} callado={Boolean(gustos.callado)} alCallar={(callado) => gusto({ callado })} alCerrar={() => setCual(null)} />}
  </section>;
}
