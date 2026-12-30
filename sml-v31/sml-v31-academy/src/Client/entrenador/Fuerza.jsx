import { useState } from 'react';
import { archivo } from '../../Academy/archivos.js';
import { useGustos } from './gustos.js';
import { cantidad, cuantas, RUTINAS } from './rutinas.js';
import SalaFuerza from './SalaFuerza.jsx';
import { calla, despierta } from './voz.js';

// Las rutinas de fuerza del entrenador, para hacerlas en el gimnasio con el entrenador 3D al lado.
export default function Fuerza() {
  const [gustos, gusto] = useGustos(), [cual, setCual] = useState(null), rutina = RUTINAS.find((r) => r.id === cual);
  const empieza = (r) => { calla(Boolean(gustos.callado)); despierta(`${r.titulo}.`); setCual(r.id); };
  return <section className="msml__section" id="msml-fuerza" aria-labelledby="msml-fuerza-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">EN EL GIMNASIO</span><h2 id="msml-fuerza-title">Fuerza</h2></div></div>
    <p className="msml__clase-idea">Haces cada serie a tu ritmo y tocas «Hecho». El descanso lo cuenta la app, y la voz te dice qué viene.</p>
    <ul className="msml__juntos is-fuerza">{RUTINAS.map((r) => <li key={r.id}>
      <img src={archivo(r.foto)} alt="" width="600" height="800" loading="lazy" />
      <div><h3>{r.titulo}</h3><small>{r.que}</small>
        <details><summary>Qué vas a hacer</summary>{r.bloques.map((b) => <div key={b.titulo}><h4>{b.titulo}</h4><p>{b.nota}{b.segundos && `, de ${b.segundos[0] / 60} a ${b.segundos[1] / 60} minutos`}</p>{b.tipo !== 'calienta' && <ul>{b.ejercicios.map((e) => <li key={e.id}><span>{e.titulo}</span><b>{b.tipo === 'series' && `${cuantas(b.series)} × `}{cantidad(e)}</b></li>)}</ul>}</div>)}<p>Necesitas: {r.material.charAt(0).toLocaleLowerCase('es')}{r.material.slice(1)}</p></details>
        <button type="button" className="msml__btn" aria-label={`Empezar: ${r.titulo}`} onClick={() => empieza(r)}>Empezar</button></div>
    </li>)}</ul>
    {rutina && <SalaFuerza rutina={rutina} callado={Boolean(gustos.callado)} alCallar={(callado) => gusto({ callado })} alCerrar={() => setCual(null)} />}
  </section>;
}
