import { useEffect, useState } from 'react';
import { waLink } from '../Data/Content.js';
import { LECCIONES } from '../Academy/lecciones.js';
import { useProgreso } from '../Academy/progreso.js';
import Clase from './clase/Clase.jsx';
import { FALLOS } from './clase/fallos.js';
import Demo3D from './Demo3D.jsx';
import Distancia from './Distancia.jsx';
import GruposAdmin from './GruposAdmin.jsx';
import LearnerExperience from './LearnerExperience.jsx';
import { Aprender, Parte, Pestanas, useLugar } from './lugar.jsx';
import ReservaClase from './ReservaClase.jsx';
import Rutina from './Rutina.jsx';
import { cuando } from './rutina.js';
import { getAdminClient, getAdminClients, getCurrentClient, signOut } from './clientApi.js';
import Entrenador from './entrenador/Entrenador.jsx';
import Entrenos from './entrenador/Entrenos.jsx';
import Fuerza from './entrenador/Fuerza.jsx';
import Juntos from './entrenador/Juntos.jsx';
import { despierta } from './entrenador/voz.js';
import Hecho from './Hecho.jsx';
import Manuales from './Manuales.jsx';
import useEntreno from './useEntreno.js';

const SIN_FICHA = 'Has entrado bien, pero no hemos podido abrir tu espacio. Escríbeme y lo arreglo.';
const SIN_CURSO = {}; // lo que ve el entrenador, o el ejemplo: un curso sin empezar, que no se guarda
const FALLO_WEB = 'Ha fallado la web, no tu conexión. Vuelve a intentarlo en un minuto.';

const lejos = (c) => Boolean(c?.distancia || c?.aDistancia); // aprende a distancia: con cuenta gratis, o con Mi SML comprado y sin bono de clases

export default function MiSMLDashboard({ onSessionEnded }) {
  const [mode, setMode] = useState('loading');
  const [clients, setClients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [search, setSearch] = useState('');
  const [comoAlumno, setComoAlumno] = useState(false); // el entrenador, viendo la ficha como la ve su alumno

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const list = await getAdminClients();
        if (vivo) { setMode('admin'); setClients(list); }
      } catch (e) {
        if (e?.code === 'forbidden') {
          try { const client = await getCurrentClient(); if (vivo) { setMode('client'); setSelected(client); } }
          catch (inner) { if (inner?.code === 'unauthenticated') onSessionEnded?.(); else if (vivo) { setMode('error'); setErrorMessage(['forbidden', 'not-connected'].includes(inner?.code) ? SIN_FICHA : inner?.code === 'server-error' ? `${FALLO_WEB} Si sigue igual, escríbeme y lo miro.` : 'No hemos podido cargar tu espacio. Puede ser la conexión: vuelve a intentarlo.'); } }
        } else if (e?.code === 'unauthenticated') onSessionEnded?.();
        else if (vivo) { setMode('error'); setErrorMessage(e?.code === 'server-error' ? FALLO_WEB : 'No hemos podido cargar el panel. Comprueba tu conexión e inténtalo de nuevo.'); }
      }
    })();
    return () => { vivo = false; };
  }, [onSessionEnded]);

  // El alumno deja la pestaña abierta días: al volver a ella pasados diez minutos, sus datos se ponen al día solos.
  useEffect(() => {
    if (mode !== 'client') return undefined;
    let ultima = Date.now();
    const alVolver = () => { if (document.visibilityState !== 'visible' || Date.now() - ultima < 6e5) return; ultima = Date.now(); getCurrentClient().then(setSelected).catch(() => {}); };
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, [mode]);

  const abrir = async (id) => {
    setSelected(null); setComoAlumno(false); setMode('admin-loading'); setErrorMessage('');
    try { setSelected(await getAdminClient(id)); setMode('admin-detail'); }
    catch (e) { if (e?.code === 'unauthenticated') onSessionEnded?.(); else { setErrorMessage('No se ha podido abrir la ficha del alumno. Vuelve a intentarlo.'); setMode('admin'); } }
  };
  const salir = async () => { try { await signOut(); } catch {} };

  const esNuevo = c => String(c.estado || '').toLocaleLowerCase('es').includes('nuev');
  const filteredClients = clients.filter(c => `${c.nombre || ''} ${c.estado || ''} ${c.zona || ''}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es'))).sort((a, b) => esNuevo(b) - esNuevo(a)); // las solicitudes nuevas, arriba
  const activeCount = clients.filter(c => String(c.estado || '').toLocaleLowerCase('es').includes('activ')).length;
  const pendingCount = clients.filter(c => esNuevo(c) || String(c.estado || '').toLocaleLowerCase('es').includes('pend')).length;
  return <section className="msml__panel msml__dashboard" aria-label="Mi SML">
    {mode === 'client' || comoAlumno ? <Cabecera titulo="Tu progreso" subtitulo={lejos(selected) ? 'Aprende. Entrena. Corrige. Desde donde estés.' : 'Tu entrenamiento. Tu evolución. Tu sistema.'} salir={comoAlumno ? 'Volver a la ficha' : undefined} alSalir={comoAlumno ? () => setComoAlumno(false) : salir} />
      : <Cabecera titulo={mode === 'admin' ? 'Panel de control' : mode === 'admin-detail' ? 'Ficha del alumno' : 'Mi SML'} subtitulo={mode === 'admin' ? 'Todo el seguimiento de tus alumnos, en un solo lugar.' : 'Seguimiento técnico y planificación.'} alSalir={salir} />}
    {mode === 'loading' && <p className="msml__status">Cargando…</p>}
    {errorMessage && <p className="msml__note" role="alert">{errorMessage}</p>}
    {mode === 'error' && <div className="msml__hero-actions"><button type="button" className="msml__btn msml__btn--ghost" onClick={() => window.location.reload()}>Volver a intentar</button><a className="msml__btn msml__btn--ghost" href={waLink('Hola, he entrado en Mi SML y no veo mi ficha.')} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp ↗︎</a></div>}
    {mode === 'admin' && <>
      <div className="msml__admin-welcome"><div><span className="msml__eyebrow">VISTA GENERAL</span><h2>Tu equipo, de un vistazo.</h2><p>Selecciona un alumno para abrir su ficha, ver qué le sale en sus vídeos y qué entrena por su cuenta.</p></div><div className="msml__welcome-mark" aria-hidden="true">SML<span> / 01</span></div></div>
      <div className="msml__overview msml__admin-overview">
        <article className="msml__metric"><span className="msml__eyebrow">ALUMNOS REGISTRADOS</span><strong>{clients.length}</strong><small>Contactos disponibles en Mi SML</small></article>
        <article className="msml__metric"><span className="msml__eyebrow">ACTIVOS</span><strong>{activeCount}</strong><small>Con estado activo en el CRM</small></article>
        <article className="msml__metric"><span className="msml__eyebrow">PENDIENTES</span><strong>{pendingCount}</strong><small>Requieren seguimiento</small></article>
      </div>
      <GruposAdmin />
      <section className="msml__section msml__clients-section"><div className="msml__section-heading"><div><span className="msml__eyebrow">GESTIÓN DE ALUMNOS</span><h2>Alumnos</h2></div><span className="msml__count">{filteredClients.length} resultados</span></div>
        <div className="msml__client-toolbar"><label className="msml__search"><span aria-hidden="true">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, estado o zona…" aria-label="Buscar alumnos" /></label><span className="msml__toolbar-note">ACCESO PRIVADO</span></div>
        {filteredClients.length ? <div className="msml__admin-list">{filteredClients.map((c, i) => <button key={c.id} type="button" className="msml__admin-client" onClick={() => abrir(c.id)}><span className="msml__client-avatar">{(c.nombre || '?').trim().split(/\s+/).slice(0,2).map(p => p[0]).join('').toUpperCase()}</span><span className="msml__client-main"><strong>{c.nombre || 'Sin nombre'}</strong><small>{[c.zona, c.formato].filter(Boolean).join(' · ') || 'Ficha de alumno'}</small></span><span className="msml__client-state"><i className={String(c.estado || '').toLocaleLowerCase('es').includes('activ') ? 'is-active' : ''}></i>{c.estado || 'Sin estado'}</span><span className="msml__client-arrow" aria-hidden="true">↗︎</span></button>)}</div> : <div className="msml__empty-state"><h3>No hay coincidencias</h3><p>Prueba con otro nombre, estado o zona.</p></div>}
      </section>
    </>}
    {(mode === 'admin-loading' || mode === 'admin-detail') && <>
      {mode === 'admin-loading' && <p className="msml__status">Cargando cliente…</p>}
      {mode === 'admin-detail' && comoAlumno && lejos(selected) && <Distancia client={selected} soloVer />}
      {mode === 'admin-detail' && selected && !(comoAlumno && lejos(selected)) && <ClientView key={comoAlumno ? 'alumno' : 'ficha'} client={selected} admin={!comoAlumno} soloVer={comoAlumno} onDataRefresh={setSelected} alVerComoAlumno={() => { setComoAlumno(true); window.scrollTo(0, 0); }} />}
      <button type="button" className="msml__btn msml__btn--ghost" onClick={() => { setSelected(null); setErrorMessage(''); setMode('admin'); }}>Volver a clientes</button>
    </>}
    {mode === 'client' && lejos(selected) && <Distancia client={selected} onSessionEnded={onSessionEnded} />}
    {mode === 'client' && selected && !lejos(selected) && <ClientView client={selected} onDataRefresh={setSelected} onSessionEnded={onSessionEnded} />}
  </section>;
}

export const Cabecera = ({ titulo, subtitulo, salir = 'Salir ↗︎', alSalir }) => <div className="msml__dashboard-top"><div><p className="msml__kicker">STRIKING MOTION LAB · ESPACIO PRIVADO</p><h1 className="msml__dashboard-title">{titulo}</h1><p className="msml__dashboard-subtitle">{subtitulo}</p></div><button type="button" className="msml__btn msml__btn--ghost msml__logout" onClick={alSalir}>{salir}</button></div>;

// Lo último, a la vista. Lo anterior, con un botón.
function Recientes({ items, vistos = 2, children }) {
  const [todos, setTodos] = useState(false);
  return <>{(todos ? items : items.slice(0, vistos)).map(children)}{items.length > vistos && <button type="button" className="msml__btn msml__btn--ghost msml__refresh" aria-expanded={todos} onClick={() => setTodos(!todos)}>{todos ? 'Ver solo lo último' : `Ver lo anterior (${items.length - vistos})`}</button>}</>;
}

// La ficha de un alumno. `admin`: con las herramientas del entrenador. `soloVer`: como la ve el alumno, sin el entrenador IA (es de cada cuenta). `ejemplo`: la conversación de muestra.
export function ClientView({ client, admin = false, soloVer = false, ejemplo, onDataRefresh, onSessionEnded, alVerComoAlumno }) {
  const { ver, lesson, ir } = useLugar(), progreso = useProgreso(LECCIONES, admin || soloVer || ejemplo ? SIN_CURSO : null), alCurso = (l) => ir('aprender', { lesson: l?.title });
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');
  const [refreshError, setRefreshError] = useState('');
  const rutinas = Array.isArray(client.rutinas) ? client.rutinas : [];
  const sessionReports = Array.isArray(client.sessionReports) ? client.sessionReports : [];
  const totalClases = Number(client.clases?.contratadas || 0);
  const realizadas = Number(client.clases?.realizadas || 0);
  const conClases = realizadas > 0 || sessionReports.length > 0;
  const progressPct = totalClases > 0 ? Math.max(0, Math.min(100, Math.round((realizadas / totalClases) * 100))) : 0;
  const { entreno, apunta, borra, sinGuardar, reintenta } = useEntreno(client.entreno, { guarda: !admin && !soloVer && !ejemplo, alCaducar: onSessionEnded });
  const [pide, setPide] = useState(null); // lo que se le pide al entrenador online: { fallo }
  const [reserva, setReserva] = useState(0); // cuántas veces ha pulsado «Reservar»; 0, cerrado
  const entrena = (fallo) => { despierta('Prepárate.'); setPide({ fallo }); }; // la sala se abre encima, esté en la parte que esté; la voz se pide aquí, con el dedo en el botón: después, el iPhone ya no deja
  const analysisSource = admin && Array.isArray(client.adminMovementAnalysis) ? client.adminMovementAnalysis : client.movementAnalysis;
  const analysis = Array.isArray(analysisSource)
    ? [...analysisSource].sort((a, b) => String(b['Fecha evaluación'] || '').localeCompare(String(a['Fecha evaluación'] || '')))
    : [];
  // Lo que toca ahora: lo primero que corregir de su último vídeo. Si lo último es un informe o un análisis escrito a mano, eso.
  const enVideo = entreno.clases[0]?.primero;
  const ahora = [
    ...(enVideo ? [{ fecha: entreno.clases[0].fecha, video: true, campos: [['A corregir', `${FALLOS[enVideo].titulo}.`], ['Cómo', FALLOS[enVideo].haz]], ademas: FALLOS[enVideo].leccion.replaceAll('-', ' ') }] : []),
    ...sessionReports.map((r) => ({ fecha: r.fecha, campos: [['Siguiente objetivo', r.siguienteObjetivo], ['A corregir', r.correcciones]], ademas: r.tecnicas })),
    ...analysis.map((a) => ({ fecha: a['Fecha evaluación'], campos: [['Siguiente objetivo', a['Texto cliente — Siguiente objetivo']], ['Observación', a['Texto cliente — Observación']]] })),
    ...rutinas.map((r) => ({ campos: [['Objetivo de tu rutina', r.objetivo]] })),
  ].map((x) => ({ ...x, campos: x.campos.filter(([, texto]) => String(texto || '').trim()) })).filter((x) => x.campos.length).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')))[0];
  const refreshDashboard = async () => {
    if (ejemplo) { setRefreshMessage('Esto es un ejemplo: no hay nada que actualizar.'); return; }
    setRefreshBusy(true); setRefreshError(''); setRefreshMessage('');
    try {
      const fresh = admin || soloVer ? await getAdminClient(client._meta?.contactoId || client.id) : await getCurrentClient();
      onDataRefresh?.(fresh);
      setRefreshMessage('Datos actualizados.');
    } catch (e) { setRefreshError(e?.code === 'unauthenticated' ? 'La sesión ha caducado. Vuelve a entrar.' : 'No se han podido actualizar los datos. Inténtalo de nuevo.'); }
    finally { setRefreshBusy(false); }
  };
  return <div className="msml__data" id="msml-partes" aria-label={admin ? 'Ficha de cliente' : 'Datos de cliente'}>
    {!admin && <Pestanas primera="Mis clases" ver={ver} ir={ir} />}
    <Parte si={admin || !ver}>
    <div className="msml__client-hero"><div><span className="msml__eyebrow">{admin ? 'PERFIL DEL ALUMNO' : 'ESTE ES TU ESPACIO SML'}</span><h2>{client.nombre || 'Tu entrenamiento'}</h2><p>{admin ? 'Sus datos, lo que le sale en sus vídeos y lo que entrena por su cuenta.' : 'Sube el vídeo de tu clase, mira qué corregir y entrénalo aquí.'}</p><div className="msml__hero-actions"><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={refreshDashboard} disabled={refreshBusy}>{refreshBusy ? 'Actualizando…' : '↻ Actualizar seguimiento'}</button>{admin ? <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={alVerComoAlumno}>Ver como lo ve el alumno</button> : client.enGrupo ? <a className="msml__btn msml__btn--ghost msml__refresh" href="/#grupos">Ver los horarios de los grupos ↗︎</a> : <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => setReserva(reserva + 1)}>{conClases ? 'Reservar mi próxima clase ↓' : 'Reservar una clase ↓'}</button>}</div>{refreshMessage && <small className="msml__refresh-status" role="status">{refreshMessage}</small>}{refreshError && <small className="msml__note" role="alert">{refreshError}</small>}</div><span className="msml__hero-emblem" aria-hidden="true">SML<span>+</span></span></div>
    {!admin && reserva > 0 && <ReservaClase nombre={client.nombre} conClases={conClases} veces={reserva} prueba={ejemplo ? 'Es un ejemplo: no se ha reservado nada.' : soloVer ? 'Lo ves como tu alumno: no se ha reservado nada.' : ''} alCerrar={() => setReserva(0)} />}
    {admin && client._admin?.notas && <section className="msml__section" aria-labelledby="msml-notas-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">EN TU CRM · SOLO LO VES TÚ</span><h2 id="msml-notas-title">Notas</h2></div></div>
      <div className="msml__routine-content">{client._admin.notas}</div>
      {client._admin.telefono && <a className="msml__btn msml__btn--ghost msml__refresh" href={`tel:${String(client._admin.telefono).replace(/[^\d+]/g, '')}`}>Llamar al {client._admin.telefono}</a>}
    </section>}
    {!admin && <section className="msml__student-focus" aria-label="Tu progreso de entrenamiento">
      <div className="msml__student-focus-head"><div><span className="msml__eyebrow">TU ENTRENAMIENTO</span><h3>Progreso y continuidad</h3>{!ahora && <p>{conClases ? 'Sube el vídeo de tu última clase y verás aquí qué corregir primero.' : 'Cuando tengas tu primera clase, sube el vídeo que te mando y verás aquí qué corregir. Mientras tanto, empieza por la guardia: todo sale de ahí y todo vuelve ahí.'}</p>}</div><span className="msml__student-focus-value">{totalClases > 0 ? `${progressPct}%` : '—'}</span></div>
      <div className="msml__student-progress" role="progressbar" aria-label="Sesiones realizadas del bono" aria-valuemin={0} aria-valuemax={totalClases || 1} aria-valuenow={Math.min(realizadas, totalClases || realizadas)}><span style={{ width: `${progressPct}%` }} /></div>
      <small>{totalClases > 0 ? `${realizadas} de ${totalClases} sesiones realizadas` : 'El progreso de sesiones aparecerá cuando haya un bono registrado.'}</small>
      {ahora && <div className="msml__analysis-fields">{ahora.campos.map(([label, texto]) => <div className="msml__analysis-field" key={label}><h3>{label}</h3><p>{texto}</p></div>)}</div>}
      <Demo3D textos={ahora ? [...ahora.campos.map(([, texto]) => texto), ahora.ademas] : conClases ? [sessionReports[0]?.tecnicas, sessionReports[0]?.contenido] : ['guardia']} />
      <div className="msml__hero-actions">{ahora?.video ? <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => entrena(enVideo)}>Entrenar esto</button> : conClases && <a className="msml__btn msml__btn--ghost msml__refresh" href="#msml-clase">Subir mi vídeo ↓</a>}{!conClases && <a className="msml__btn msml__btn--ghost msml__refresh" href="?ver=entrenar" onClick={(e) => { e.preventDefault(); ir('entrenar', { a: 'msml-entrenador' }); }}>Entrenar en casa →</a>}
      {rutinas.length > 0 && <a className="msml__btn msml__btn--ghost msml__refresh" href="?ver=entrenar" onClick={(e) => { e.preventDefault(); ir('entrenar', { a: 'msml-rutinas' }); }}>{cuando(rutinas[0]) === 'Esta semana' ? 'Ver mi rutina de esta semana →' : 'Ver mi rutina →'}</a>}</div>
    </section>}
    <div className="msml__overview">
      <article className="msml__metric"><span className="msml__eyebrow">PLAN ACTUAL</span><strong>{client.plan?.tipo || 'Plan por confirmar'}</strong><small>{[client.plan?.frecuencia, client.plan?.precio != null && `${client.plan.precio} €`].filter(Boolean).join(' · ') || 'Consulta los detalles con tu entrenador'}</small></article>
      <article className="msml__metric"><span className="msml__eyebrow">SESIONES RESTANTES</span><strong>{totalClases > 0 ? client.clases?.restantes ?? '—' : '—'}</strong><small>{totalClases > 0 ? `${realizadas} realizadas de ${totalClases} contratadas` : 'Aparecerán cuando haya un bono registrado'}</small></article>
      <article className="msml__metric"><span className="msml__eyebrow">ESTADO DEL PAGO</span><strong>{client.pago?.estado || 'Por confirmar'}</strong><small>{Number(client.pago?.importePendiente || 0) > 0 ? `Pendiente: ${Number(client.pago.importePendiente).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}` : /pagad/i.test(client.pago?.estado || '') ? 'Sin importes pendientes' : 'Consulta aquí cualquier actualización con tu entrenador'}</small></article>
    </div>
    {!admin && sinGuardar && <div className="msml__note" role="alert">No se ha podido guardar lo último que has hecho.<button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={reintenta}>Volver a guardar</button></div>}
    {!admin && <Clase clases={entreno.clases} conClases={conClases} alReservar={client.enGrupo ? null : () => setReserva(reserva + 1)} alGuardar={(clase) => apunta({ clase })} alBorrar={borra} alEntrenar={entrena} alLeccion={alCurso} />}
    {admin && client.entreno && <Hecho entreno={entreno} />}
    {sessionReports.length > 0 && <section className="msml__section" aria-labelledby="msml-session-reports-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">SEGUIMIENTO DE CADA CLASE</span><h2 id="msml-session-reports-title">Informes de sesión</h2></div><span className="msml__count">{sessionReports.length} {sessionReports.length === 1 ? 'informe' : 'informes'}</span></div>
      <div className="msml__analysis-list"><Recientes items={sessionReports}>{(report) => <article className="msml__analysis-card" key={report.id}><div className="msml__analysis-meta"><span>{report.disciplina || 'Entrenamiento'}</span><time>{report.fecha ? new Date(`${report.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Sesión'}</time></div><div className="msml__report-summary">{report.contenido && <p><strong>Trabajo realizado</strong>{report.contenido}</p>}{report.tecnicas && <p><strong>Técnicas trabajadas</strong>{report.tecnicas}</p>}{report.puntosFuertes && <p><strong>Puntos fuertes</strong>{report.puntosFuertes}</p>}{report.correcciones && <p><strong>Correcciones</strong>{report.correcciones}</p>}{report.siguienteObjetivo && <p><strong>Siguiente objetivo</strong>{report.siguienteObjetivo}</p>}<small>{[report.duracionMinutos && `${report.duracionMinutos} min`, report.formato || 'Personalizado'].filter(Boolean).join(' · ')}</small></div>{!admin && <Demo3D textos={[report.tecnicas, report.contenido]} />}</article>}</Recientes></div>
    </section>}
    {analysis.length > 0 && <section className="msml__section" id="msml-analysis" aria-labelledby="msml-analysis-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">SEGUIMIENTO TÉCNICO</span><h2 id="msml-analysis-title">Movement Analysis</h2></div><span className="msml__count">{analysis.length} {analysis.length === 1 ? 'registro' : 'registros'}</span></div>
      <div className="msml__analysis-list"><Recientes items={analysis}>{(entry, index) => {
        const date = entry['Fecha evaluación'];
        const dateLabel = date && !Number.isNaN(Date.parse(date)) ? new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : date;
        const fields = [['Observación', 'Texto cliente — Observación'], ['Por qué importa', 'Texto cliente — Por qué importa'], ['Qué trabajamos', 'Texto cliente — Qué trabajamos'], ['Evolución', 'Texto cliente — Evolución'], ['Siguiente objetivo', 'Texto cliente — Siguiente objetivo']].filter(([, key]) => entry[key] != null && String(entry[key]).trim());
        return <article className="msml__analysis-card" key={entry.id || `${date || 'registro'}-${index}`}>
          <div className="msml__analysis-meta"><span>{entry.Disciplina || 'Evaluación técnica'}</span>{dateLabel && <time>{dateLabel}</time>}</div>
          {fields.length ? <div className="msml__analysis-fields">{fields.map(([label, key]) => <div className="msml__analysis-field" key={key}><h3>{label}</h3><p>{String(entry[key])}</p></div>)}</div> : <p className="msml__empty">Este registro todavía no tiene un resumen visible para el alumno.</p>}
          {!admin && <Demo3D textos={fields.map(([, key]) => entry[key])} />}
        </article>;
      }}</Recientes></div>
    </section>}
    </Parte>
    {!admin && <Aprender si={ver === 'aprender'} progreso={progreso} lesson={lesson} ir={alCurso} />}
    {!admin && client.manuales && <Parte si={ver === 'aprender' && !lesson}><Manuales ejemplo={Boolean(ejemplo)} /></Parte>}
    <Parte si={admin || ver === 'entrenar'}>
    {!admin && <Entrenos pide={pide}
      manoplas={<Entrenador entreno={entreno} pide={pide} alEntrenar={apunta} alGrabar={() => ir('', { a: 'msml-clase' })} />}
      video={<><Juntos alLeccion={alCurso} /><Fuerza alLeccion={alCurso} /></>}
      preguntar={!soloVer && <LearnerExperience disciplina={sessionReports[0]?.disciplina} nivel={rutinas[0]?.nivel} enVideo={Boolean(enVideo)} ejemplo={ejemplo} completadas={progreso.completadas} alLeccion={alCurso} onSessionEnded={onSessionEnded} />} />}
    {rutinas.length > 0 && <section className="msml__section" id="msml-rutinas" aria-labelledby="msml-routines-title">
      <div className="msml__section-heading">
        <div><span className="msml__eyebrow">PLANIFICACIÓN SEMANAL</span><h2 id="msml-routines-title">Tus rutinas</h2></div>
        <span className="msml__count">{rutinas.length} {rutinas.length === 1 ? 'rutina' : 'rutinas'}</span>
      </div>
      <div className="msml__routine-list"><Recientes items={rutinas} vistos={1}>{(routine) => {
        const inicio = routine.semanaInicio && !Number.isNaN(Date.parse(routine.semanaInicio)) ? new Date(routine.semanaInicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : routine.semanaInicio;
        const fin = routine.semanaFin && !Number.isNaN(Date.parse(routine.semanaFin)) ? new Date(routine.semanaFin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : routine.semanaFin;
        return <article className="msml__routine-card" key={routine.id}>
          <div className="msml__analysis-meta"><span>{routine.nivel || 'Plan SML'}</span><time>{inicio ? `${cuando(routine)} · ${inicio}${fin ? ` — ${fin}` : ''}` : 'Plan semanal'}</time></div>
          <h3>{routine.titulo}</h3>
          {routine.objetivo && <p className="msml__routine-goal"><strong>Objetivo</strong>{routine.objetivo}</p>}
          <div className="msml__routine-meta">{routine.sesionesPorSemana != null && <span>{routine.sesionesPorSemana} sesiones/semana</span>}{routine.origen && <span>{routine.origen === 'IA revisada' ? 'Preparada con IA · revisada por el entrenador' : routine.origen === 'Plantilla SML' ? 'Sistema SML' : 'Planificación del entrenador'}</span>}</div>
          {routine.contenido && (admin ? <div className="msml__routine-content">{routine.contenido}</div> : <Rutina id={routine.id} contenido={routine.contenido} />)}
        </article>;
      }}</Recientes></div>
    </section>}
    </Parte>
    {admin && client._admin && <p>Zona: {client._admin.zona || '—'} · Formato: {client._admin.formato || '—'} · Frecuencia: {client._admin.frecuencia || '—'} · Disponibilidad: {client._admin.disponibilidad || '—'}</p>}
  </div>;
}

