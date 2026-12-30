import { Fragment, useEffect } from 'react';
import { MODULES } from '../../server/academyContent.mjs';
import chenRing from '../Assets/Images/chen-ring.webp';
import { minutosDe } from './crono.js';
import { SEMANAS } from './lecciones.js';

const ESTADO = {
  checking: ['COMPROBANDO PROGRESO', 'Tu progreso se guarda en este dispositivo. Accede a Mi SML para sincronizarlo con tu cuenta.'],
  local: ['GUARDADO EN ESTE DISPOSITIVO', 'Tu progreso se guarda en este dispositivo. Accede a Mi SML para sincronizarlo con tu cuenta.'],
  synced: ['PROGRESO SINCRONIZADO', 'Tu progreso se sincroniza con tu cuenta de Mi SML.'],
  'access-required': ['GUARDADO EN ESTE DISPOSITIVO', 'No se ha podido comprobar tu cuenta: el progreso se conserva en este dispositivo.'],
  prueba: ['EJEMPLO', 'Es un ejemplo: no se guarda.'],
  'sync-error': ['ERROR DE SINCRONIZACIÓN', 'No se ha podido sincronizar ahora; tu progreso local se conserva y volveremos a intentarlo al realizar cambios.'],
};
const nombreDe = (l) => (l.tipo ? `${l.nombre} · ${l.short}` : l.title).replace(/(\d)-(?=\d)/g, '$1-\u2060'); // «1-2» no se parte en dos líneas

// El temario: por dónde vas, las semanas con sus días y el Movement Passport.
export default function Programa({ lecciones, total, progreso, siguiente, empezado, abrir, volver, partes, abreParte }) {
  const { completadas, vistas, practicas, estado } = progreso;
  const hecha = (l) => completadas.includes(l.clave);
  const cuantas = lecciones.filter((l) => l.numero && hecha(l)).length;
  const entrenos = lecciones.filter((l) => l.tipo);
  const practicadas = Object.values(practicas).filter((p) => p?.count > 0);
  const minutos = practicadas.reduce((suma, p) => suma + (p.minutes || 0), 0);
  // Desde MI SML se llega aquí para ver el progreso.
  useEffect(() => { if (window.location.hash === '#movement-passport') document.getElementById('movement-passport')?.scrollIntoView({ block: 'start' }); }, []);

  return <section className="academy__program">
    {volver && <button className="academy__back" onClick={volver}>← Academy</button>}
    <div className="academy__programhero"><div><p className="academy__eyebrow">TU RECORRIDO · PRINCIPIANTES</p><h1>Aprende Boxeo<br/>y Muay Thai<br/><em>desde 0 en casa.</em></h1><p>Empieza por los fundamentos y avanza hacia los golpes, las patadas y la coordinación. Puedes seguir el orden recomendado o volver a cualquier lección cuando necesites repasar.</p>
      <div className="academy__progresslabel"><span>LECCIONES COMPLETADAS</span><strong>{cuantas}/{total}</strong></div><div className="academy__progress"><span style={{ width: `${cuantas / total * 100}%` }}/></div>
      <div className="academy__passportstats"><span><strong>{vistas.length}</strong> visitadas</span><span><strong>{practicadas.length}</strong> con práctica registrada</span><span><strong>{entrenos.filter(hecha).length}/{entrenos.length}</strong> entrenamientos</span><span><strong>{minutos}</strong> minutos de práctica</span></div>
      {siguiente && <div className="academy__heroactions"><button className="academy__button academy__button--accent" onClick={() => abrir(siguiente)}>{empezado ? 'Seguir' : 'Empezar'}: {siguiente.nombre} <span>→</span></button></div>}
    </div><img src={chenRing} alt="Entrenamiento de combate de Striking Motion Lab"/></div>
    <div className="academy__moduleshead"><h2>Tu recorrido de aprendizaje</h2><p>{total} lecciones y {entrenos.length} entrenamientos en {SEMANAS.length} semanas: tres días por semana, unos 20 minutos. Recomendación: avanza en orden para construir la base antes de integrar las técnicas. Solo necesitas un hueco de dos metros.</p></div>
    <div className="academy__modules">{MODULES.map((modulo) => {
      const suyas = lecciones.filter((l) => l.semana === modulo);
      return <Fragment key={modulo.id}>{partes && !modulo.alAcabar && <article className="academy__module">
        <div className="academy__moduleintro"><span>{String(SEMANAS.length + 1).padStart(2, '0')}</span><div><h3>Codos y combos</h3><p>Los siete codos del Muay Thai, cinco combos con otra persona delante y una rutina para que la cadera deje subir la patada.</p><p className="academy__goal"><strong>Míralos en 3D:</strong> puedes pararlos, frenarlos y girarlos.</p></div><small>Después de la semana {SEMANAS.length}</small></div>
        <div className="academy__lessons">{partes.map((p) => <button key={p.id} className="academy__lessonrow" onClick={() => abreParte(p)}><span className="academy__check">3D</span><span>{p.titulo}</span><span className="academy__lessonmeta">VER ↗︎</span></button>)}</div>
      </article>}<article className="academy__module">
        <div className="academy__moduleintro"><span>{modulo.alAcabar ? modulo.id : '+'}</span><div><h3>{modulo.cambio}</h3><p>{modulo.description}</p>{modulo.alAcabar && <p className="academy__goal"><strong>Al acabarla:</strong> {modulo.alAcabar.toLocaleLowerCase('es').charAt(0) + modulo.alAcabar.slice(1)}</p>}</div><small>{modulo.title}</small></div>
        <div className="academy__lessons">{suyas.map((l, i) => <div key={l.clave}>
          {l.dia > 0 && l.dia !== suyas[i - 1]?.dia && <p className="academy__day">DÍA {l.dia}{l.tipo ? ` · ${minutosDe(l.steps.length, l.trabajo, l.descanso)} MIN` : ''}</p>}
          <button className={l === siguiente ? 'academy__lessonrow is-next' : 'academy__lessonrow'} onClick={() => abrir(l)}><span className={hecha(l) ? 'academy__check is-done' : 'academy__check'}>{hecha(l) ? '✓' : l.sigla}</span><span>{nombreDe(l)}</span><span className="academy__lessonmeta">{hecha(l) ? 'COMPLETADA' : l === siguiente ? 'TE TOCA' : vistas.includes(l.clave) ? 'VISITADA' : 'EMPEZAR'} ↗︎</span></button>
        </div>)}</div>
      </article></Fragment>;
    })}</div>
    <section className="academy__passport" id="movement-passport"><div className="academy__passporthead"><div><p className="academy__eyebrow">REGISTRO PERSONAL</p><h2>Movement Passport</h2><p>Una vista de las lecciones que has visitado, completado y practicado.</p></div><span className="academy__passportlocal">{ESTADO[estado][0]}</span></div>
      <div className="academy__passportgrid">{lecciones.map((l) => {
        const veces = practicas[l.clave]?.count || 0; const vista = vistas.includes(l.clave);
        return <div className="academy__passportrow" key={l.clave}><span className="academy__passportnum">{l.sigla}</span><div><strong>{nombreDe(l)}</strong><small>{l.semana.title}{l.dia ? ` · Día ${l.dia}` : ''}</small></div><span className={`academy__passportstatus ${hecha(l) ? 'is-complete' : veces ? 'is-practiced' : vista ? 'is-visited' : ''}`}>{hecha(l) ? `Completada${veces > 1 ? ` · ×${veces}` : ''}` : veces ? `Practicada ×${veces}` : vista ? 'Visitada' : 'Pendiente'}</span></div>;
      })}</div>
    </section>
    <p className="academy__prototypeNote">Puedes aprender a tu ritmo y volver a las lecciones cuando lo necesites. {ESTADO[estado][1]} {volver && estado !== 'synced' && <a href="/mi-sml">Abrir Mi SML ↗︎</a>}</p>
  </section>;
}
