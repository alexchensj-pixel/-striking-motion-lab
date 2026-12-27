import { useState } from 'react';
import { enFrase } from './archivos.js';
import Comparacion from './Comparacion.jsx';
import Cronometro from './Cronometro.jsx';
import Cuaderno from './Cuaderno.jsx';
import Demostracion from './Demostracion.jsx';
import Entreno from './Entreno.jsx';
import Parte from './Parte.jsx';

const NIVELES = [['needs-work', 'Necesito repasarlo'], ['getting-there', 'Lo consigo despacio'], ['controlled', 'Lo hago con control']];

export default function Leccion({ leccion, lecciones, total, progreso, irAlTemario, abrir }) {
  const { clave, semana, dia, tipo, check } = leccion;
  const { completadas, marcas, niveles } = progreso;
  const hecha = completadas.includes(clave);
  const sitio = lecciones.indexOf(leccion); const anterior = lecciones[sitio - 1]; const posterior = lecciones[sitio + 1];
  const cierraDia = dia > 0 && !(posterior.semana === semana && posterior.dia === dia);
  const proximas = cierraDia && posterior.dia ? lecciones.filter((l) => l.semana === posterior.semana && l.dia === posterior.dia) : [];
  const deLaSemana = lecciones.filter((l) => l.semana === semana);
  const cuantas = lecciones.filter((l) => l.numero && completadas.includes(l.clave)).length;
  const seguir = () => { progreso.completar(clave); if (posterior && !(cierraDia && !hecha)) abrir(posterior); else irAlTemario(); };

  return <section className="academy__lessonpage">
    <button className="academy__back" onClick={irAlTemario}>← Volver al temario</button>
    <div className="academy__lessonheading"><p className="academy__eyebrow">{dia ? `${semana.title} / DÍA ${dia} / ${tipo ? 'ENTRENAMIENTO' : `LECCIÓN ${leccion.sigla}`}` : 'EXTRA'}</p><h1>{leccion.title}</h1><p>{leccion.short}</p></div>
    <div className="academy__lessonlayout"><div className="academy__lessonmain">
      {tipo ? <Entreno leccion={leccion} progreso={progreso} /> : <Tecnica leccion={leccion} progreso={progreso} />}
      <section className="academy__selfcheck"><Parte n={tipo ? '02' : '05'} rotulo="COMPRUEBA" titulo="¿Cómo te ha salido?"><p className="academy__stageintro">Compara tu ejecución con estos puntos (grábate con el móvil si puedes) y marca los que ya te salen. Después elige la opción que mejor describa tu práctica de hoy. Puedes cambiarla cuando quieras.</p></Parte>
        <ul className="academy__checklist academy__checklist--live">{check.map((punto, i) => { const si = (marcas[clave] || []).includes(i); return <li key={punto} className={si ? 'is-checked' : undefined}><label><input type="checkbox" checked={si} onChange={() => progreso.marcar(clave, i)} />{punto}</label></li>; })}</ul>
        <div className="academy__selfcheckoptions">{NIVELES.map(([valor, texto]) => <label key={valor} className={niveles[clave] === valor ? 'is-selected' : ''}><input type="radio" name={`self-check-${clave}`} checked={niveles[clave] === valor} onChange={() => progreso.nivel(clave, valor)} /><span>{texto}</span></label>)}</div>
      </section>
      <section className="academy__integrate"><Parte n={tipo ? '03' : '06'} rotulo="INTEGRA" titulo={tipo ? 'Grábate' : 'Conecta lo aprendido'}><p>{leccion.integrate || leccion.despues}</p>
        <div className="academy__advance-check"><h3>Antes de avanzar</h3><p>{posterior?.dia ? `Pasa a ${tipo ? 'la semana siguiente' : 'la siguiente lección'}` : dia ? 'Da el curso por terminado' : 'Sube el peso o el ritmo'} cuando te salgan al menos dos de los tres puntos. Si no, repite otro día: puedes volver las veces que quieras.</p></div></Parte>
        {cierraDia && <div className="academy__callout academy__callout--key"><strong>{proximas.length ? 'Por hoy, ya está' : 'Es el último día del curso'}</strong><p>{proximas.length ? `Descansa un día. Después te toca${posterior.semana !== semana ? ` empezar la ${posterior.semana.title.toLocaleLowerCase('es')}` : ''}: ${enFrase(proximas)}.` : 'Esta rutina ya es tuya: repítela dos o tres días por semana para no perder lo que has aprendido.'}</p></div>}
      </section>
      <div className="academy__lessonbottom"><button className="academy__button" onClick={() => (anterior ? abrir(anterior) : irAlTemario())}>← Anterior</button><button className="academy__button academy__button--accent" onClick={seguir}>{hecha ? (posterior ? 'Siguiente lección' : 'Volver al temario') : cierraDia ? 'Completar el día' : posterior ? 'Completar y seguir' : 'Completar'} <span>→</span></button><button className="academy__button" aria-pressed={hecha} onClick={() => progreso.completar(clave, !hecha)}>{hecha ? '✓ Completada · quitar la marca' : 'Marcar lección como completada'}</button></div>
    </div><aside className="academy__lessonaside"><p className="academy__eyebrow">{dia ? 'EN ESTA SEMANA' : 'EXTRA'}</p><h3>{semana.cambio}</h3>{deLaSemana.map((l) => <button key={l.clave} className={`academy__asideitem ${l === leccion ? 'is-current' : ''}`} onClick={() => abrir(l)}><span>{completadas.includes(l.clave) ? '✓' : l.sigla}</span>{l.title}</button>)}<div className="academy__asideprogress"><span>LECCIONES COMPLETADAS</span><strong>{cuantas}/{total}</strong><div className="academy__progress"><span style={{ width: `${cuantas / total * 100}%` }}/></div></div></aside></div>
  </section>;
}

// Las cuatro primeras partes de una lección: el vídeo con sus pasos, la idea clave y el cuaderno, el error y la práctica con reloj.
function Tecnica({ leccion, progreso }) {
  const { clave, clips, commonErrors, drill } = leccion;
  const pasos = leccion.steps.map((p, i) => ({ ...p, n: i + 1 }));
  const comparado = commonErrors.find((e) => e.clip); const otros = commonErrors.filter((e) => e !== comparado);
  const practica = progreso.practicas[clave] || {};
  const [en3D, setEn3D] = useState(false);
  return <>
    <section className="academy__videoSection academy__videoSection--featured"><Parte n="01" rotulo="OBSERVA" titulo="Demostración"><p className="academy__stageintro">Mira la ejecución completa antes de practicar. Después toca cada paso y el vídeo va a ese momento; puedes pausar y repetir las veces que necesites.</p></Parte>
      {leccion.material && <div className="academy__callout"><strong>Vas a usar</strong><p>{leccion.material}</p></div>}
      <div className="academy__videogrid">{clips.map((clip, i) => <Demostracion key={clip.id} clip={clip} rotulo={clips.length > 1 ? `VÍDEO ${i + 1} DE ${clips.length} · ` : ''} pasos={pasos.filter((p) => (p.clip || 0) === i)} />)}</div>
    </section>
    <section className="academy__lessontext"><Parte n="02" rotulo="COMPRENDE" titulo="La idea clave"><p className="academy__stageintro">{leccion.key}</p></Parte>
      <details className="academy__lessonmore"><summary>Entender la técnica a fondo <span>＋</span></summary><div className="academy__lessonmorebody"><p className="academy__eyebrow">FUNDAMENTO</p><h2>Por qué funciona</h2>{leccion.foundation.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}</div></details>
    </section>
    <Cuaderno leccion={leccion} />
    <section className="academy__correct"><Parte n="03" rotulo="CORRIGE" titulo={comparado ? 'El error más común' : 'Errores frecuentes'}><p className="academy__stageintro">Míralo antes de practicar. Así lo reconoces si te pasa.</p></Parte>
      {comparado && <Comparacion {...comparado} nombre={leccion.nombre} />}
      {otros.map(({ error, correction }) => <div className="academy__callout" key={error}><strong>{comparado ? 'También pasa' : 'Si te pasa'}</strong><p><b>{error}</b> {correction}</p></div>)}
      {comparado && (en3D ? <iframe className="academy__lab" src={`/guardia-3d.html?embed=1&move=${leccion.id}`} title={`Laboratorio 3D: ${leccion.nombre}`} />
        : <button className="academy__button" onClick={() => setEn3D(true)}>Ver en el laboratorio 3D <span>↗︎</span></button>)}
    </section>
    <section className="academy__practice"><div><Parte n="04" rotulo="PRACTICA" titulo="Práctica en casa"><p className="academy__lesson-drill">{drill.text}</p><p className="academy__stageintro">Trabaja despacio y prioriza el control. Empieza sin impacto y deja espacio libre a tu alrededor. Si aparece dolor, detente.</p></Parte>
      <p>El reloj pasa solo de la ronda al descanso y te avisa con un pitido. Al terminar, guarda la práctica con sus minutos. No sustituye la supervisión de un entrenador.</p>
      <div className="academy__practiceLog"><p><strong>{practica.count || 0}</strong> prácticas registradas · <strong>{practica.minutes || 0}</strong> minutos con el reloj</p><button className="academy__button" onClick={() => progreso.practicar(clave)}>Registrar sesión sin reloj <span>＋</span></button></div>
    </div><Cronometro drill={drill} alTerminar={(minutos) => progreso.practicar(clave, minutos)} /></section>
  </>;
}
