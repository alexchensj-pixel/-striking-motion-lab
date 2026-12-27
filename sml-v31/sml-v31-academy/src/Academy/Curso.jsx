import { useEffect, useState } from 'react';
import { CURSO } from '../../server/academyContent.mjs';
import { archivo, enFrase, enlaceLeccion } from './archivos.js';
import Comparacion from './Comparacion.jsx';
import Temario from './Temario.jsx';

const MUESTRA = ['jab', 'crochet', 'rodillas', 'bloqueo'];

// Lo que más frena a quien empieza en casa: no saber si lo hace bien. Cuatro técnicas de muestra, con su fallo y cómo se hace.
function Fallos({ lecciones, ir }) {
  const [id, setId] = useState(MUESTRA[0]);
  useEffect(() => { MUESTRA.forEach((x) => { new Image().src = archivo(`error-${x}.webp`); }); }, []); // al cambiar de técnica no hay parpadeo
  const muestra = MUESTRA.map((x) => lecciones.find((l) => l.id === x));
  const leccion = muestra.find((l) => l.id === id);
  return <section className="ac-fallos">
    <div>
      <h2>¿Y si lo hago mal?</h2>
      <p>En cada técnica ves el fallo típico al lado de cómo se hace. Así sabes en qué fijarte.</p>
      <div className="ac-pestanas" role="group" aria-label="Elige una técnica">{muestra.map((l) => <button key={l.id} type="button" aria-pressed={l.id === id} onClick={() => setId(l.id)}>{l.nombre.split(' ')[0]}</button>)}</div>
    </div>
    <Comparacion key={id} {...leccion.commonErrors.find((e) => e.clip)} />
    <a className="ac-enlace" href={enlaceLeccion(leccion)} onClick={ir(enlaceLeccion(leccion))}>Ver la lección: {leccion.nombre}</a>
  </section>;
}

// Inicio del curso: qué es, por dónde vas y todo lo que hay.
export default function Curso({ semanas, lecciones, total, progreso, ir }) {
  const hecha = (l) => progreso.completadas.includes(l.clave);
  const dias = semanas.flatMap((semana) => [1, 2, 3].map((dia) => ({ semana, dia, lecciones: lecciones.filter((l) => l.semana === semana && l.dia === dia) }))).filter((d) => d.lecciones.length)
    .map((d) => ({ ...d, hecho: d.lecciones.every(hecha), empezado: d.lecciones.some(hecha) }));
  const hoy = dias.find((d) => !d.hecho);
  const empezado = dias.some((d) => d.empezado);
  const destino = hoy ? hoy.lecciones.find((l) => !hecha(l)) : lecciones.find((l) => l.id === 'rutina');
  const diasHechos = dias.filter((d) => d.hecho).length;
  const entrenos = lecciones.filter((l) => l.tipo).length;

  const seguir = <a className="ac-seguir" href={enlaceLeccion(destino)} onClick={ir(enlaceLeccion(destino))}>
    <img src={archivo(destino.tipo ? `${destino.steps[0].clip}.webp` : `mini-${destino.id}.webp`)} alt="" width="240" height="300" />
    <span><small>{!hoy ? 'Para no perderlo' : empezado ? 'Sigue por aquí' : 'Empieza por aquí'}</small><strong>{hoy && !hoy.empezado ? enFrase(hoy.lecciones, true) : destino.nombre}</strong><span>{hoy ? `Semana ${semanas.indexOf(hoy.semana) + 1}, día ${hoy.dia}` : destino.short}</span></span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" /></svg>
  </a>;
  const avance = <div className="ac-avance" role="img" aria-label={`${diasHechos} de ${dias.length} días hechos`}>{semanas.filter((s) => s.alAcabar).map((semana, i) => <div key={semana.id}><span>{dias.filter((d) => d.semana === semana).map((d) => <i key={d.dia} className={d.hecho ? 'es-hecho' : d === hoy ? 'es-hoy' : undefined} />)}</span><small>Semana {i + 1}</small></div>)}</div>;

  return <main className="ac-curso" tabIndex={-1}>
    <section className={empezado ? 'ac-portada es-empezado' : 'ac-portada'}>
      <video src={archivo('bloqueo.mp4')} poster={archivo('bloqueo.jpg')} autoPlay muted loop playsInline aria-hidden="true" tabIndex={-1} />
      <div>
        <p className="ac-ceja">SML Academy</p>
        {empezado ? <h1>{hoy ? <>Semana {semanas.indexOf(hoy.semana) + 1}. <span>{hoy.semana.cambio}.</span></> : <>Mira atrás. <span>No empezaste así.</span></>}</h1>
          : <h1>{CURSO.titular[0]} <span>{CURSO.titular[1]}</span></h1>}
        <p className="ac-entrada">{!empezado ? CURSO.resumen : !diasHechos ? 'Ya has dado el primer paso. Sigue a tu ritmo.' : hoy ? `${diasHechos} de ${dias.length} días hechos.` : 'Has hecho las cuatro semanas. La rutina de 12 minutos ya es tuya: repítela dos o tres días por semana.'}</p>
        {empezado && avance}
        {seguir}
      </div>
    </section>

    {!empezado && <>
      <section className="ac-saber">
        <div><h2>Al acabar vas a saber</h2><ul>{CURSO.alFinal.map((cosa) => <li key={cosa}>{cosa}</li>)}</ul></div>
        <dl><div><dt>Es para ti</dt><dd>{CURSO.paraTi}</dd></div><div><dt>Necesitas</dt><dd>{CURSO.necesitas}</dd></div></dl>
      </section>
      <Fallos lecciones={lecciones} ir={ir} />
      <section className="ac-asi">
        <h2>Así es cada semana</h2>
        <ol>{CURSO.semana.map(({ cuando, que, como }) => <li key={que}><small>{cuando}</small><strong>{que}</strong><p>{como}</p></li>)}</ol>
      </section>
    </>}

    <section id="temario" className="ac-temario">
      <h2>El curso entero</h2><p>{total} lecciones y {entrenos} entrenamientos en cuatro semanas. Ve en orden o entra donde quieras.</p>
      <Temario semanas={semanas} lecciones={lecciones} progreso={progreso} ir={ir} />
    </section>
    <section className="ac-persona"><div><h2>¿Algo no te sale?</h2><p>Un vídeo no puede corregirte. En una sesión en persona lo vemos y sales sabiendo qué cambiar.</p></div><a className="ac-boton es-suave" href="/#calendario">Reservar una sesión</a></section>
  </main>;
}
