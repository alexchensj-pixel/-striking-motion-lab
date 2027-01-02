import AlLado from '../Client/entrenador/AlLado.jsx';
import { EXPLOSIVA } from '../Client/entrenador/juntos.js';
import { Fragment, useState } from 'react';
import { enFrase } from './archivos.js';
import Comparacion from './Comparacion.jsx';
import Cronometro from './Cronometro.jsx';
import Cuaderno from './Cuaderno.jsx';
import Demostracion from './Demostracion.jsx';
import Entreno from './Entreno.jsx';
import { FOTOS_3D, PuntosConFoto } from './Fotos3D.jsx';
import Parte from './Parte.jsx';
import Visor from './arsenal/Visor.jsx';

const NIVELES = [['needs-work', 'Necesito repasarlo'], ['getting-there', 'Lo consigo despacio'], ['controlled', 'Lo hago con control']];

export default function Leccion({ leccion, lecciones, total, progreso, irAlTemario, abrir, alCerrarDia = irAlTemario, queda = null }) {
  const { clave, semana, dia, tipo, check } = leccion;
  const { completadas, marcas, niveles } = progreso;
  const hecha = completadas.includes(clave);
  const sitio = lecciones.indexOf(leccion); const anterior = lecciones[sitio - 1]; const posterior = lecciones[sitio + 1];
  const cierraDia = dia > 0 && !(posterior.semana === semana && posterior.dia === dia);
  const proximas = cierraDia && posterior.dia ? lecciones.filter((l) => l.semana === posterior.semana && l.dia === posterior.dia) : [];
  const deLaSemana = lecciones.filter((l) => l.semana === semana);
  const cuantas = lecciones.filter((l) => l.numero && completadas.includes(l.clave)).length;
  const seguir = () => { progreso.completar(clave); if (posterior && !(cierraDia && !hecha)) abrir(posterior); else alCerrarDia(); };

  return <section className="academy__lessonpage">
    <button className="academy__back" onClick={irAlTemario}>← Volver al temario</button>
    <div className="academy__lessonheading"><p className="academy__eyebrow">{dia ? `${semana.title} / DÍA ${dia} / ${tipo ? 'ENTRENAMIENTO' : `LECCIÓN ${leccion.sigla}`}` : leccion.grupo ? `${semana.cambio} / ${leccion.grupo} / ${leccion.sigla}` : 'EXTRA'}</p><h1>{leccion.title}</h1><p>{leccion.short}</p></div>
    <div className="academy__lessonlayout"><div className="academy__lessonmain">
      {tipo ? <Entreno leccion={leccion} progreso={progreso} /> : <Tecnica leccion={leccion} progreso={progreso} />}
      <section className="academy__selfcheck"><Parte n={tipo ? '02' : '✓'} rotulo="AUTOEVALUACIÓN" titulo="¿Lo estás haciendo bien?"><p className="academy__stageintro">Grábate con el móvil si puedes y compárate con estos tres puntos. Marca los que ya te salen.</p></Parte>
        {leccion.test && <div className="academy__callout academy__callout--key"><strong>Haz esta prueba</strong><p>{leccion.test}</p></div>}
        <ul className="academy__checklist academy__checklist--live">{check.map((punto, i) => { const si = (marcas[clave] || []).includes(i); return <li key={punto} className={si ? 'is-checked' : undefined}><label><input type="checkbox" checked={si} onChange={() => progreso.marcar(clave, i)} />{punto}</label></li>; })}</ul>
        <p className="academy__levelask">¿Cómo ha ido hoy? Puedes cambiarlo cuando quieras.</p>
        <div className="academy__selfcheckoptions">{NIVELES.map(([valor, texto]) => <label key={valor} className={niveles[clave] === valor ? 'is-selected' : ''}><input type="radio" name={`self-check-${clave}`} checked={niveles[clave] === valor} onChange={() => progreso.nivel(clave, valor)} /><span>{texto}</span></label>)}</div>
      </section>
      <section className="academy__integrate">
        {tipo && <Parte n="03" rotulo="INTEGRA" titulo="Grábate"><p>{leccion.despues}</p></Parte>}
        <div className="academy__advance-check"><h3>Antes de avanzar</h3><p>{posterior?.dia ? `Pasa a ${tipo ? 'la semana siguiente' : 'la siguiente lección'}` : dia ? 'Da el curso por terminado' : leccion.grupo ? 'Pasa a la siguiente lección' : 'Sube el peso o el ritmo'} cuando te salgan al menos dos de los tres puntos. Si no, repite otro día: puedes volver las veces que quieras.</p></div>
        {cierraDia && queda && <div className="academy__callout academy__callout--key"><strong>{queda[0]}</strong><p>{queda[1]}</p></div>}
        {cierraDia && !queda && <div className="academy__callout academy__callout--key"><strong>{proximas.length ? 'Por hoy, ya está' : 'Es el último día del curso'}</strong><p>{proximas.length ? `Descansa un día. Después te toca${posterior.semana !== semana ? ` empezar la ${posterior.semana.title.toLocaleLowerCase('es')}` : ''}: ${enFrase(proximas)}.` : 'Esta rutina ya es tuya: repítela dos o tres días por semana para no perder lo que has aprendido.'}</p></div>}
      </section>
      <div className="academy__lessonbottom"><button className="academy__button" onClick={() => (anterior ? abrir(anterior) : irAlTemario())}>← Anterior</button><button className="academy__button academy__button--accent" onClick={seguir}>{hecha ? (posterior ? 'Siguiente lección' : 'Volver al temario') : cierraDia ? (queda ? 'Completar y seguir' : 'Completar el día') : posterior ? 'Completar y seguir' : 'Completar'} <span>→</span></button><button className="academy__button" aria-pressed={hecha} onClick={() => progreso.completar(clave, !hecha)}>{hecha ? '✓ Completada · quitar la marca' : 'Marcar lección como completada'}</button></div>
    </div><aside className="academy__lessonaside"><p className="academy__eyebrow">{dia ? 'EN ESTA SEMANA' : leccion.grupo ? 'DESPUÉS DE LA SEMANA 5' : 'EXTRA'}</p><h3>{semana.cambio}</h3>{deLaSemana.map((l) => <button key={l.clave} className={`academy__asideitem ${l === leccion ? 'is-current' : ''}`} onClick={() => abrir(l)}><span>{completadas.includes(l.clave) ? '✓' : l.sigla}</span>{l.title}</button>)}<div className="academy__asideprogress"><span>LECCIONES COMPLETADAS</span><strong>{cuantas}/{total}</strong><div className="academy__progress"><span style={{ width: `${cuantas / total * 100}%` }}/></div></div></aside></div>
  </section>;
}

// Los seis apartados de una técnica. El texto la explica entera; cada vídeo va detrás de su explicación, como apoyo para verla en movimiento.
const ESPEJO = 'Está explicado con el pie izquierdo delante, como en el vídeo. Si tú llevas el derecho, haz lo mismo cambiando izquierda por derecha.';
const TITULOS = { uno: ['¿Qué es?', '¿Para qué sirve?', '¿Cuándo se utiliza?', '¿Cómo se ejecuta?'], varios: ['¿Qué son?', '¿Para qué sirven?', '¿Cuándo se utilizan?', '¿Cómo se ejecutan?'] };
const Puntos = ({ lista }) => <ul className="academy__points">{lista.map((punto) => <li key={punto}>{punto}</li>)}</ul>;
// Si la lección tiene fotos del entrenador 3D, cada una va debajo del párrafo que explica.
const Texto = ({ parrafos, fotos }) => parrafos.map((parrafo, i) => <Fragment key={parrafo}><p>{parrafo}</p>{fotos?.[i]}</Fragment>);

function Tecnica({ leccion, progreso }) {
  const { clave, clips, commonErrors, drill } = leccion;
  const [que, para, cuando, como] = TITULOS[leccion.plural ? 'varios' : 'uno'];
  const pasos = leccion.steps.map((p, i) => ({ ...p, n: i + 1 }));
  const comparados = commonErrors.filter((e) => e.clip); const otros = commonErrors.filter((e) => !e.clip);
  const practica = progreso.practicas[clave] || {};
  const fotos = FOTOS_3D[leccion.id] || {};
  const lista = (puntos, con) => (con ? <PuntosConFoto lista={puntos} {...con} /> : <Puntos lista={puntos} />);
  const [en3D, setEn3D] = useState(false);
  return <>
    <section className="academy__lessontext"><Parte n="01" rotulo="DEFINICIÓN" titulo={que} /><Texto parrafos={leccion.que} fotos={fotos.que} /></section>
    <section className="academy__lessontext"><Parte n="02" rotulo="FINALIDAD" titulo={para} /><Texto parrafos={leccion.para} fotos={fotos.para} /></section>
    <section className="academy__lessontext"><Parte n="03" rotulo="CONTEXTO" titulo={cuando} />{lista(leccion.cuando, fotos.cuando)}
      <div className="academy__callout"><strong>Cuándo no</strong><p>{leccion.cuandoNo}</p>{fotos.cuandoNo}</div>
    </section>
    <section className="academy__lessontext academy__how"><Parte n="04" rotulo="EJECUCIÓN" titulo={como} />
      <div className="academy__callout academy__callout--key"><strong>Qué debes entender antes de practicar</strong>{lista(leccion.antes, fotos.antes)}</div>
      {leccion.nota !== null && <div className="academy__callout"><strong>Derecha o izquierda</strong><p>{leccion.nota || ESPEJO}</p></div>}
      {leccion.material && <div className="academy__callout"><strong>Vas a usar</strong><p>{leccion.material}</p></div>}
      {clips.map((clip, i) => <Demostracion key={clip.id || clip.title} Visor={clip.en3d && Visor} clip={clip} rotulo={clips.length > 1 ? `EJERCICIO ${i + 1} DE ${clips.length}` : 'PASO A PASO'} pasos={pasos.filter((p) => (p.clip || 0) === i)} />)}
    </section>
    <section className="academy__correct"><Parte n="05" rotulo="CORRECCIÓN" titulo="Errores habituales"><p className="academy__stageintro">Léelos antes de practicar. Así los reconoces si te pasan.</p></Parte>
      {comparados.map((e) => <Fragment key={e.clip}>
        <Comparacion {...e} nombre={e.vista ? `${leccion.nombre}, ${e.vista}` : leccion.nombre} />
        {e.ejercicio && <Demostracion clip={e.ejercicio} rotulo="EJERCICIO PARA CORREGIRLO" pasos={e.ejercicio.steps.map((p, i) => ({ ...p, n: i + 1 }))} />}
      </Fragment>)}
      {otros.map(({ error, porque, correction }) => <div className="academy__callout" key={error}><strong>{comparados.length ? 'También pasa' : 'Si te pasa'}</strong><p><b>{error}</b> {porque}</p><p className="academy__fix"><b>Cómo se corrige:</b> {correction}</p></div>)}
      {comparados.length > 0 && !clips[0].en3d && (en3D ? <iframe className="academy__lab" src={`/guardia-3d.html?embed=1&move=${leccion.id}`} title={`Laboratorio 3D: ${leccion.nombre}`} />
        : <button className="academy__button" onClick={() => setEn3D(true)}>Ver en el laboratorio 3D <span>↗︎</span></button>)}
    </section>
    <Cuaderno leccion={leccion} />
    <section className="academy__lessontext academy__apply"><Parte n="06" rotulo="PRÁCTICA EN CASA" titulo="Aplicación práctica" />
      <h3>Cómo reconocer el momento</h3><Puntos lista={leccion.momento} />
      {leccion.id === EXPLOSIVA.leccion && <div className="academy__callout academy__callout--key"><strong>Hazlo conmigo</strong><p>A un lado, mi vídeo. Al otro, el entrenador online hace lo mismo a la vez. {EXPLOSIVA.trabajo} segundos a tope y {EXPLOSIVA.descanso} de descanso.</p><AlLado clase={EXPLOSIVA} alLeccion={() => {}} className="academy__button">Entrenar a la vez <span>→</span></AlLado></div>}
      <div className="academy__practice"><div><h3>Practica poco a poco</h3><p>{drill.text}</p><p>Son {drill.series.length} rondas de {drill.trabajo} segundos y {drill.descanso} de descanso. El reloj cambia solo y te avisa con un pitido.</p><p>Empieza sin impacto y deja espacio libre a tu alrededor. Si aparece dolor, detente.</p></div>
        <Cronometro drill={drill} alTerminar={(minutos) => progreso.practicar(clave, minutos)} /></div>
      <div className="academy__practiceLog"><p><strong>{practica.count || 0}</strong> prácticas registradas · <strong>{practica.minutes || 0}</strong> minutos con el reloj</p><button className="academy__button" onClick={() => progreso.practicar(clave)}>Registrar sesión sin reloj <span>＋</span></button></div>
      {leccion.conAlguien && <><h3>Si practicas con alguien</h3><p>{leccion.conAlguien}</p></>}
      <h3>Cuando te salga</h3><p>{leccion.integrate}</p>
    </section>
  </>;
}
