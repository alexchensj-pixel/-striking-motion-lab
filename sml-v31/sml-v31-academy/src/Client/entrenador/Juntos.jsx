import { useState } from 'react';
import { archivo } from '../../Academy/archivos.js';
import { LECCIONES } from '../../Academy/lecciones.js';
import { useGustos } from './gustos.js';
import { JUNTOS, minutosDe } from './juntos.js';
import SalaJuntos from './SalaJuntos.jsx';
import { calla, despierta } from './voz.js';

// Entrenar con el vídeo del entrenador y su muñeco 3D haciendo lo mismo a la vez. `abiertas`: a distancia, solo lo que ya se le ha explicado; sin ella, todo.
export default function Juntos({ abiertas, alLeccion }) {
  const [gustos, gusto] = useGustos(), [cual, setCual] = useState(null), clase = JUNTOS.find((c) => c.leccion === cual), leccion = (c) => LECCIONES.find((l) => l.id === c.leccion);
  const empieza = (c) => { calla(Boolean(gustos.callado)); despierta('Prepárate.'); setCual(c.leccion); };
  return <section className="msml__section" id="msml-juntos" aria-labelledby="msml-juntos-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">EN CASA, A TU LADO</span><h2 id="msml-juntos-title">Entrena conmigo</h2></div></div>
    <p className="msml__clase-idea">Rondas de 2 minutos. En un lado me ves a mí en vídeo; en el otro, el entrenador online hace lo mismo a la vez. Tú sigues el ritmo y la voz te avisa de los cambios.</p>
    <ul className="msml__juntos">{JUNTOS.map((c) => { const abre = !abiertas || abiertas(leccion(c)), l = leccion(c); return <li key={c.leccion} className={abre ? undefined : 'is-luego'}>
      <img src={archivo(c.foto)} alt="" width="600" height="800" loading="lazy" />
      <div><h3>{c.titulo}</h3><small>{c.rondas.length} rondas · {minutosDe(c)} minutos</small>
        {abre ? <><details><summary>Qué vas a hacer</summary><ol>{c.rondas.map((r) => <li key={r.clip}>{r.titulo}</li>)}</ol>{c.material && <p>Necesitas: {c.material.charAt(0).toLocaleLowerCase('es')}{c.material.slice(1)}</p>}<button type="button" className="msml__quita" onClick={() => alLeccion(l)}>Ver la lección</button></details>
          <button type="button" className="msml__btn" aria-label={`Empezar: ${c.titulo}`} onClick={() => empieza(c)}>Empezar</button></>
          : <p>Se abre al terminar su lección, en la {l.semana.title.toLocaleLowerCase('es')}.</p>}</div>
    </li>; })}</ul>
    <button type="button" className="msml__quita" aria-pressed={Boolean(gustos.zurdo)} onClick={() => gusto({ zurdo: !gustos.zurdo })}>{gustos.zurdo ? 'Estás en modo zurdo. Volver a diestro' : '¿Eres zurdo? Dale la vuelta'}</button>
    {clase && <SalaJuntos clase={clase} zurdo={gustos.zurdo} callado={Boolean(gustos.callado)} alCallar={(callado) => gusto({ callado })} alCerrar={() => setCual(null)} alLeccion={() => alLeccion(leccion(clase))} />}
  </section>;
}
