import { useEffect, useState } from 'react';
import { waLink } from '../Data/Content.js';
import { PRIORIDADES } from '../Data/Prioridades.js';
import Demo3D from './Demo3D.jsx';
import GruposAdmin from './GruposAdmin.jsx';
import LearnerExperience from './LearnerExperience.jsx';
import Rutina from './Rutina.jsx';
import { cuando } from './rutina.js';
import { createAdminMovementAnalysis, publishAdminMovementAnalysis, createAdminSessionReport, generateAdminRoutine, publishAdminRoutine, getAdminClient, getAdminClients, getCurrentClient, signOut } from './clientApi.js';

const SIN_FICHA = 'Has entrado bien, pero tu cuenta todavía no está unida a tu ficha. Escríbeme y lo arreglo.';
const FALLO_WEB = 'Ha fallado la web, no tu conexión. Vuelve a intentarlo en un minuto.';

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
    {mode === 'client' || comoAlumno ? <Cabecera titulo="Tu progreso" subtitulo="Tu entrenamiento. Tu evolución. Tu sistema." salir={comoAlumno ? 'Volver a la ficha' : undefined} alSalir={comoAlumno ? () => setComoAlumno(false) : salir} />
      : <Cabecera titulo={mode === 'admin' ? 'Panel de control' : mode === 'admin-detail' ? 'Ficha del alumno' : 'Mi SML'} subtitulo={mode === 'admin' ? 'Todo el seguimiento de tus alumnos, en un solo lugar.' : 'Seguimiento técnico y planificación.'} alSalir={salir} />}
    {mode === 'loading' && <p className="msml__status">Cargando…</p>}
    {errorMessage && <p className="msml__note" role="alert">{errorMessage}</p>}
    {mode === 'error' && <div className="msml__hero-actions"><button type="button" className="msml__btn msml__btn--ghost" onClick={() => window.location.reload()}>Volver a intentar</button><a className="msml__btn msml__btn--ghost" href={waLink('Hola, he entrado en Mi SML y no veo mi ficha.')} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp ↗︎</a></div>}
    {mode === 'admin' && <>
      <div className="msml__admin-welcome"><div><span className="msml__eyebrow">VISTA GENERAL</span><h2>Tu equipo, de un vistazo.</h2><p>Selecciona un alumno para abrir su ficha, revisar su evolución y preparar su rutina semanal.</p></div><div className="msml__welcome-mark" aria-hidden="true">SML<span> / 01</span></div></div>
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
      {mode === 'admin-detail' && selected && <ClientView key={comoAlumno ? 'alumno' : 'ficha'} client={selected} admin={!comoAlumno} soloVer={comoAlumno} onDataRefresh={setSelected} alVerComoAlumno={() => { setComoAlumno(true); window.scrollTo(0, 0); }} />}
      <button type="button" className="msml__btn msml__btn--ghost" onClick={() => { setSelected(null); setErrorMessage(''); setMode('admin'); }}>Volver a clientes</button>
    </>}
    {mode === 'client' && selected && <ClientView client={selected} onDataRefresh={setSelected} onSessionEnded={onSessionEnded} />}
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
  const [routineForm, setRoutineForm] = useState({ objetivo: '', nivel: 'Inicial', sesionesPorSemana: '2', duracionMinutos: '30', material: 'Sombra, cuerda y manoplas si están disponibles', focoTecnico: 'Técnica, coordinación y biomecánica', limitaciones: '' });
  const [routineBusy, setRoutineBusy] = useState(false);
  const [routinePublishBusy, setRoutinePublishBusy] = useState(false);
  const [routineMessage, setRoutineMessage] = useState('');
  const [routineError, setRoutineError] = useState('');
  const [createdRoutine, setCreatedRoutine] = useState(null);
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');
  const [refreshError, setRefreshError] = useState('');
  const rutinas = Array.isArray(client.rutinas) ? client.rutinas : [];
  const sessionReports = Array.isArray(client.sessionReports) ? client.sessionReports : [];
  const totalClases = Number(client.clases?.contratadas || 0);
  const realizadas = Number(client.clases?.realizadas || 0);
  const conClases = realizadas > 0 || sessionReports.length > 0;
  const progressPct = totalClases > 0 ? Math.max(0, Math.min(100, Math.round((realizadas / totalClases) * 100))) : 0;
  const [reportForm, setReportForm] = useState({ fecha: new Date().toISOString().slice(0, 10), duracionMinutos: '60', disciplina: 'Muay Thai', formato: 'Personalizado', contenido: '', tecnicas: '', puntosFuertes: '', correcciones: '', siguienteObjetivo: '' });
  const [reportBusy, setReportBusy] = useState(false);
  const [reportMessage, setReportMessage] = useState('');
  const [reportError, setReportError] = useState('');
  const [createdReport, setCreatedReport] = useState(null);
  const [analysisForm, setAnalysisForm] = useState({ fecha: new Date().toISOString().slice(0,10), disciplina: 'Muay Thai', observacion: '', hipotesis: '', prioridad: PRIORIDADES[1], intervencion: '', siguientePrueba: '', textoObservacion: '', porQueImporta: '', queTrabajamos: '', evolucion: '', siguienteObjetivo: '' });
  const [analysisBusy, setAnalysisBusy] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisMessage, setAnalysisMessage] = useState('');
  const [draftAnalysis, setDraftAnalysis] = useState(null);
  const analysisSource = admin && Array.isArray(client.adminMovementAnalysis) ? client.adminMovementAnalysis : client.movementAnalysis;
  const analysis = Array.isArray(analysisSource)
    ? [...analysisSource].sort((a, b) => String(b['Fecha evaluación'] || '').localeCompare(String(a['Fecha evaluación'] || '')))
    : [];
  // Lo que toca ahora: el objetivo y la corrección de la última clase (o del último análisis, si es más nuevo). Si no hay, el objetivo de la rutina.
  const ahora = [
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
  return <div className="msml__data" aria-label={admin ? 'Ficha de cliente' : 'Datos de cliente'}>
    <div className="msml__client-hero"><div><span className="msml__eyebrow">{admin ? 'PERFIL DEL ALUMNO' : 'ESTE ES TU ESPACIO SML'}</span><h2>{client.nombre || 'Tu entrenamiento'}</h2><p>{admin ? 'Datos, seguimiento técnico y planificación individual.' : 'Aquí se reúne tu plan, las sesiones y tu evolución técnica.'}</p><div className="msml__hero-actions"><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={refreshDashboard} disabled={refreshBusy}>{refreshBusy ? 'Actualizando…' : '↻ Actualizar seguimiento'}</button>{admin ? <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={alVerComoAlumno}>Ver como lo ve el alumno</button> : <a className="msml__btn msml__btn--ghost msml__refresh" href={waLink(`Hola${client.nombre ? `, soy ${client.nombre}` : ''}. ¿Qué hueco tienes para ${conClases ? 'mi próxima' : 'una'} clase?`)} target="_blank" rel="noopener noreferrer">{conClases ? 'Reservar mi próxima clase ↗︎' : 'Reservar una clase ↗︎'}</a>}</div>{refreshMessage && <small className="msml__refresh-status" role="status">{refreshMessage}</small>}{refreshError && <small className="msml__note" role="alert">{refreshError}</small>}</div><span className="msml__hero-emblem" aria-hidden="true">SML<span>+</span></span></div>
    {admin && client._admin?.notas && <section className="msml__section" aria-labelledby="msml-notas-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">EN TU CRM · SOLO LO VES TÚ</span><h2 id="msml-notas-title">Notas</h2></div></div>
      <div className="msml__routine-content">{client._admin.notas}</div>
      {client._admin.telefono && <a className="msml__btn msml__btn--ghost msml__refresh" href={`tel:${String(client._admin.telefono).replace(/[^\d+]/g, '')}`}>Llamar al {client._admin.telefono}</a>}
    </section>}
    {!admin && <section className="msml__student-focus" aria-label="Tu progreso de entrenamiento">
      <div className="msml__student-focus-head"><div><span className="msml__eyebrow">TU ENTRENAMIENTO</span><h3>Progreso y continuidad</h3>{!ahora && <p>Después de cada clase verás aquí tu siguiente objetivo y qué corregir.{!conClases && ' Mientras tanto, empieza por la guardia: todo sale de ahí y todo vuelve ahí.'}</p>}</div><span className="msml__student-focus-value">{totalClases > 0 ? `${progressPct}%` : '—'}</span></div>
      <div className="msml__student-progress" role="progressbar" aria-label="Sesiones realizadas del bono" aria-valuemin={0} aria-valuemax={totalClases || 1} aria-valuenow={Math.min(realizadas, totalClases || realizadas)}><span style={{ width: `${progressPct}%` }} /></div>
      <small>{totalClases > 0 ? `${realizadas} de ${totalClases} sesiones realizadas` : 'El progreso de sesiones aparecerá cuando haya un bono registrado.'}</small>
      {ahora && <div className="msml__analysis-fields">{ahora.campos.map(([label, texto]) => <div className="msml__analysis-field" key={label}><h3>{label}</h3><p>{texto}</p></div>)}</div>}
      <Demo3D textos={ahora ? [...ahora.campos.map(([, texto]) => texto), ahora.ademas] : conClases ? [sessionReports[0]?.tecnicas, sessionReports[0]?.contenido] : ['guardia']} />
      {rutinas.length > 0 && <a className="msml__btn msml__btn--ghost msml__refresh" href="#msml-rutinas">{cuando(rutinas[0]) === 'Esta semana' ? 'Ver mi rutina de esta semana ↓' : 'Ver mi rutina ↓'}</a>}
    </section>}
    <div className="msml__overview">
      <article className="msml__metric"><span className="msml__eyebrow">PLAN ACTUAL</span><strong>{client.plan?.tipo || 'Plan por confirmar'}</strong><small>{[client.plan?.frecuencia, client.plan?.precio != null && `${client.plan.precio} €`].filter(Boolean).join(' · ') || 'Consulta los detalles con tu entrenador'}</small></article>
      <article className="msml__metric"><span className="msml__eyebrow">SESIONES RESTANTES</span><strong>{totalClases > 0 ? client.clases?.restantes ?? '—' : '—'}</strong><small>{totalClases > 0 ? `${realizadas} realizadas de ${totalClases} contratadas` : 'Aparecerán cuando haya un bono registrado'}</small></article>
      <article className="msml__metric"><span className="msml__eyebrow">ESTADO DEL PAGO</span><strong>{client.pago?.estado || 'Por confirmar'}</strong><small>{Number(client.pago?.importePendiente || 0) > 0 ? `Pendiente: ${Number(client.pago.importePendiente).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}` : /pagad/i.test(client.pago?.estado || '') ? 'Sin importes pendientes' : 'Consulta aquí cualquier actualización con tu entrenador'}</small></article>
    </div>
    {!admin && !soloVer && <LearnerExperience disciplina={sessionReports[0]?.disciplina} nivel={rutinas[0]?.nivel} ejemplo={ejemplo} onSessionEnded={onSessionEnded} />}
    <section className="msml__section" aria-labelledby="msml-session-reports-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">SEGUIMIENTO DE CADA CLASE</span><h2 id="msml-session-reports-title">Informes de sesión</h2></div><span className="msml__count">{sessionReports.length} {sessionReports.length === 1 ? 'informe' : 'informes'}</span></div>
      {sessionReports.length ? <div className="msml__analysis-list"><Recientes items={sessionReports}>{(report) => <article className="msml__analysis-card" key={report.id}><div className="msml__analysis-meta"><span>{report.disciplina || 'Entrenamiento'}</span><time>{report.fecha ? new Date(`${report.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Sesión'}</time></div><div className="msml__report-summary">{report.contenido && <p><strong>Trabajo realizado</strong>{report.contenido}</p>}{report.tecnicas && <p><strong>Técnicas trabajadas</strong>{report.tecnicas}</p>}{report.puntosFuertes && <p><strong>Puntos fuertes</strong>{report.puntosFuertes}</p>}{report.correcciones && <p><strong>Correcciones</strong>{report.correcciones}</p>}{report.siguienteObjetivo && <p><strong>Siguiente objetivo</strong>{report.siguienteObjetivo}</p>}<small>{[report.duracionMinutos && `${report.duracionMinutos} min`, report.formato || 'Personalizado'].filter(Boolean).join(' · ')}</small></div>{!admin && <Demo3D textos={[report.tecnicas, report.contenido]} />}</article>}</Recientes></div> : <div className="msml__empty-state"><span className="msml__empty-mark" aria-hidden="true">+</span><h3>Aún no hay informes de sesión</h3><p>Después de cada entrenamiento, tu entrenador podrá dejar aquí qué habéis trabajado, tus puntos fuertes y el siguiente objetivo.</p></div>}
    </section>
    <section className="msml__section" id="msml-analysis" aria-labelledby="msml-analysis-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">SEGUIMIENTO TÉCNICO</span><h2 id="msml-analysis-title">Movement Analysis</h2></div><span className="msml__count">{analysis.length} {analysis.length === 1 ? 'registro' : 'registros'}</span></div>
      {analysis.length ? <div className="msml__analysis-list"><Recientes items={analysis}>{(entry, index) => {
        const date = entry['Fecha evaluación'];
        const dateLabel = date && !Number.isNaN(Date.parse(date)) ? new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : date;
        const fields = [['Observación', 'Texto cliente — Observación'], ['Por qué importa', 'Texto cliente — Por qué importa'], ['Qué trabajamos', 'Texto cliente — Qué trabajamos'], ['Evolución', 'Texto cliente — Evolución'], ['Siguiente objetivo', 'Texto cliente — Siguiente objetivo']].filter(([, key]) => entry[key] != null && String(entry[key]).trim());
        return <article className="msml__analysis-card" key={entry.id || `${date || 'registro'}-${index}`}>
          <div className="msml__analysis-meta"><span>{entry.Disciplina || 'Evaluación técnica'}</span>{dateLabel && <time>{dateLabel}</time>}</div>
          {fields.length ? <div className="msml__analysis-fields">{fields.map(([label, key]) => <div className="msml__analysis-field" key={key}><h3>{label}</h3><p>{String(entry[key])}</p></div>)}</div> : <p className="msml__empty">Este registro todavía no tiene un resumen visible para el alumno.</p>}
          {!admin && <Demo3D textos={fields.map(([, key]) => entry[key])} />}
        </article>;
      }}</Recientes></div> : <div className="msml__empty-state"><span className="msml__empty-mark" aria-hidden="true">+</span><h3>Tu seguimiento empieza aquí</h3><p>Cuando tu entrenador publique una evaluación para ti, encontrarás aquí los puntos trabajados, tu evolución y el siguiente objetivo.</p></div>}
    </section>
    <section className="msml__section" id="msml-rutinas" aria-labelledby="msml-routines-title">
      <div className="msml__section-heading">
        <div><span className="msml__eyebrow">PLANIFICACIÓN SEMANAL</span><h2 id="msml-routines-title">Tus rutinas</h2></div>
        <span className="msml__count">{rutinas.length} {rutinas.length === 1 ? 'rutina' : 'rutinas'}</span>
      </div>
      {rutinas.length ? <div className="msml__routine-list"><Recientes items={rutinas} vistos={1}>{(routine) => {
        const inicio = routine.semanaInicio && !Number.isNaN(Date.parse(routine.semanaInicio)) ? new Date(routine.semanaInicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : routine.semanaInicio;
        const fin = routine.semanaFin && !Number.isNaN(Date.parse(routine.semanaFin)) ? new Date(routine.semanaFin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : routine.semanaFin;
        return <article className="msml__routine-card" key={routine.id}>
          <div className="msml__analysis-meta"><span>{routine.nivel || 'Plan SML'}</span><time>{inicio ? `${cuando(routine)} · ${inicio}${fin ? ` — ${fin}` : ''}` : 'Plan semanal'}</time></div>
          <h3>{routine.titulo}</h3>
          {routine.objetivo && <p className="msml__routine-goal"><strong>Objetivo</strong>{routine.objetivo}</p>}
          <div className="msml__routine-meta">{routine.sesionesPorSemana != null && <span>{routine.sesionesPorSemana} sesiones/semana</span>}{routine.origen && <span>{routine.origen === 'IA revisada' ? 'Preparada con IA · revisada por el entrenador' : routine.origen === 'Plantilla SML' ? 'Sistema SML' : 'Planificación del entrenador'}</span>}</div>
          {routine.contenido && (admin ? <div className="msml__routine-content">{routine.contenido}</div> : <Rutina id={routine.id} contenido={routine.contenido} />)}
        </article>;
      }}</Recientes></div> : <div className="msml__empty-state"><span className="msml__empty-mark" aria-hidden="true">+</span><h3>Tu próxima rutina aparecerá aquí</h3><p>Las rutinas se mostrarán cuando estén publicadas por tu entrenador. Así tendrás el trabajo semanal, su objetivo y las indicaciones en un único lugar.</p></div>}
    </section>
    {admin && client._admin && <p>Zona: {client._admin.zona || '—'} · Formato: {client._admin.formato || '—'} · Frecuencia: {client._admin.frecuencia || '—'} · Disponibilidad: {client._admin.disponibilidad || '—'}</p>}
    {admin && <section className="msml__section" aria-labelledby="msml-movement-create-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">OBSERVAR · REGISTRAR · CORREGIR</span><h2 id="msml-movement-create-title">Nuevo Movement Analysis</h2></div></div>
      <p className="msml__routine-help">Registra la evaluación técnica. Se guarda como borrador privado; solo se muestra al alumno cuando pulses publicar.</p>
      <form className="msml__routine-form" onSubmit={async (event) => { event.preventDefault(); setAnalysisBusy(true); setAnalysisError(''); setAnalysisMessage(''); setDraftAnalysis(null); try { const result = await createAdminMovementAnalysis({ contactId: client._meta?.contactoId || client.id, ...analysisForm }); setDraftAnalysis(result); setAnalysisMessage('Borrador guardado. Revisa el texto para el alumno antes de publicarlo.'); } catch (e) { setAnalysisError(e?.code === 'forbidden' ? 'Tu cuenta no tiene permiso.' : e?.code === 'invalid-input' ? 'Completa fecha, observación y siguiente objetivo.' : 'No se ha podido guardar el análisis. Comprueba Airtable.'); } finally { setAnalysisBusy(false); } }}>
        <div className="msml__routine-form-grid"><label>Fecha<input type="date" required value={analysisForm.fecha} onChange={e => setAnalysisForm(v => ({...v, fecha:e.target.value}))} /></label><label>Disciplina<select value={analysisForm.disciplina} onChange={e => setAnalysisForm(v => ({...v, disciplina:e.target.value}))}><option>Muay Thai</option><option>Boxeo</option><option>Kickboxing</option><option>K1</option></select></label><label>Prioridad<select value={analysisForm.prioridad} onChange={e => setAnalysisForm(v => ({...v, prioridad:e.target.value}))}>{PRIORIDADES.map(p => <option key={p}>{p}</option>)}</select></label></div>
        <label>Observación técnica<textarea required maxLength="2000" rows={3} value={analysisForm.observacion} onChange={e => setAnalysisForm(v => ({...v, observacion:e.target.value}))} placeholder="Qué has observado en el movimiento…" /></label>
        <label>Hipótesis del entrenador<textarea maxLength="1200" rows={2} value={analysisForm.hipotesis} onChange={e => setAnalysisForm(v => ({...v, hipotesis:e.target.value}))} /></label>
        <label>Intervención / corrección<textarea maxLength="1200" rows={2} value={analysisForm.intervencion} onChange={e => setAnalysisForm(v => ({...v, intervencion:e.target.value}))} /></label>
        <label>Siguiente prueba<textarea maxLength="500" rows={2} value={analysisForm.siguientePrueba} onChange={e => setAnalysisForm(v => ({...v, siguientePrueba:e.target.value}))} /></label>
        <div className="msml__analysis-card"><strong>Versión para el alumno</strong>
          <label>Observación<textarea maxLength="1000" rows={2} value={analysisForm.textoObservacion} onChange={e => setAnalysisForm(v => ({...v, textoObservacion:e.target.value}))} /></label>
          <label>Por qué importa<textarea maxLength="1000" rows={2} value={analysisForm.porQueImporta} onChange={e => setAnalysisForm(v => ({...v, porQueImporta:e.target.value}))} /></label>
          <label>Qué trabajamos<textarea maxLength="1000" rows={2} value={analysisForm.queTrabajamos} onChange={e => setAnalysisForm(v => ({...v, queTrabajamos:e.target.value}))} /></label>
          <label>Evolución<textarea maxLength="1000" rows={2} value={analysisForm.evolucion} onChange={e => setAnalysisForm(v => ({...v, evolucion:e.target.value}))} /></label>
          <label>Siguiente objetivo<textarea required maxLength="500" rows={2} value={analysisForm.siguienteObjetivo} onChange={e => setAnalysisForm(v => ({...v, siguienteObjetivo:e.target.value}))} /></label>
        </div>
        <button className="msml__btn" type="submit" disabled={analysisBusy}>{analysisBusy ? 'Guardando…' : 'Guardar como borrador privado'}</button>
      </form>
      {analysisError && <p className="msml__note" role="alert">{analysisError}</p>}{analysisMessage && <p className="msml__routine-success" role="status">{analysisMessage}</p>}
      {draftAnalysis && <article className="msml__analysis-card"><div className="msml__analysis-meta"><strong>Borrador guardado</strong><span>Privado</span></div><p>{draftAnalysis.Observación || draftAnalysis.observacion || analysisForm.observacion}</p><button className="msml__btn" type="button" disabled={analysisBusy} onClick={async () => { setAnalysisBusy(true); setAnalysisError(''); try { await publishAdminMovementAnalysis({ contactId: client._meta?.contactoId || client.id, analysisId: draftAnalysis.id, ...analysisForm }); const fresh = await getAdminClient(client._meta?.contactoId || client.id); onDataRefresh?.(fresh); setAnalysisMessage('Análisis publicado y visible en el espacio del alumno.'); setDraftAnalysis(null); } catch { setAnalysisError('No se ha podido publicar. Revisa la ficha y vuelve a intentarlo.'); } finally { setAnalysisBusy(false); } }}>Publicar para el alumno</button></article>}
    </section>}
    {admin && <section className="msml__section" aria-labelledby="msml-session-report-create-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">REGISTRO DEL ENTRENADOR</span><h2 id="msml-session-report-create-title">Crear informe de sesión</h2></div></div>
      <p className="msml__routine-help">Registra el valor de esta clase. El informe se vincula al alumno y aparece en su espacio privado.</p>
      <form className="msml__routine-form" onSubmit={async (event) => { event.preventDefault(); setReportBusy(true); setReportError(''); setReportMessage(''); setCreatedReport(null); try { const report = await createAdminSessionReport({ contactId: client._meta?.contactoId || client.id, ...reportForm, duracionMinutos: Number(reportForm.duracionMinutos) }); setCreatedReport(report); const fresh = await getAdminClient(client._meta?.contactoId || client.id); onDataRefresh?.(fresh); setReportMessage('Informe guardado y añadido al historial del alumno.'); } catch (e) { setReportError(e?.code === 'forbidden' ? 'Tu cuenta no tiene permiso para crear informes.' : e?.code === 'unauthenticated' ? 'La sesión ha caducado. Vuelve a entrar.' : e?.code === 'invalid-input' ? 'Revisa la fecha, duración y los campos obligatorios.' : 'No se ha podido guardar el informe. Comprueba Airtable y vuelve a intentarlo.'); } finally { setReportBusy(false); } }}>
        <div className="msml__routine-form-grid"><label>Fecha<input type="date" required value={reportForm.fecha} onChange={e => setReportForm(v => ({...v, fecha:e.target.value}))} /></label><label>Duración<select value={reportForm.duracionMinutos} onChange={e => setReportForm(v => ({...v, duracionMinutos:e.target.value}))}>{[30,45,60,75,90,120].map(n => <option key={n} value={n}>{n} min</option>)}</select></label><label>Disciplina<select value={reportForm.disciplina} onChange={e => setReportForm(v => ({...v, disciplina:e.target.value}))}><option>Muay Thai</option><option>Boxeo</option><option>Kickboxing</option><option>K1</option><option>Preparación física</option></select></label></div>
        <label>Formato<input maxLength="80" value={reportForm.formato} onChange={e => setReportForm(v => ({...v, formato:e.target.value}))} /></label>
        <label>Qué hemos trabajado<textarea required maxLength="2000" rows={3} value={reportForm.contenido} onChange={e => setReportForm(v => ({...v, contenido:e.target.value}))} placeholder="Contenido principal de la sesión…" /></label>
        <label>Técnicas trabajadas<textarea maxLength="1000" rows={2} value={reportForm.tecnicas} onChange={e => setReportForm(v => ({...v, tecnicas:e.target.value}))} /></label>
        <label>Puntos fuertes<textarea maxLength="1000" rows={2} value={reportForm.puntosFuertes} onChange={e => setReportForm(v => ({...v, puntosFuertes:e.target.value}))} /></label>
        <label>Correcciones y ajustes<textarea maxLength="1000" rows={2} value={reportForm.correcciones} onChange={e => setReportForm(v => ({...v, correcciones:e.target.value}))} /></label>
        <label>Siguiente objetivo<textarea required maxLength="500" rows={2} value={reportForm.siguienteObjetivo} onChange={e => setReportForm(v => ({...v, siguienteObjetivo:e.target.value}))} /></label>
        <button className="msml__btn" type="submit" disabled={reportBusy}>{reportBusy ? 'Guardando informe…' : 'Guardar informe para el alumno'}</button>
      </form>
      {reportError && <p className="msml__note" role="alert">{reportError}</p>}{reportMessage && <p className="msml__routine-success" role="status">{reportMessage}</p>}
      {createdReport && <article className="msml__analysis-card"><strong>Informe creado · {createdReport.fecha}</strong><p>{createdReport.contenido}</p></article>}
    </section>}
    {admin && <section className="msml__section" aria-labelledby="msml-routine-create-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">HERRAMIENTAS DEL ENTRENADOR</span><h2 id="msml-routine-create-title">Preparar rutina semanal</h2></div></div>
      <p className="msml__routine-help">Genera una propuesta para este alumno. Se guardará como borrador privado para revisarla antes de publicarla.</p>
      <form className="msml__routine-form" onSubmit={async (event) => {
        event.preventDefault(); setRoutineBusy(true); setRoutineError(''); setRoutineMessage(''); setCreatedRoutine(null);
        try {
          const draft = await generateAdminRoutine({
            contactId: client._meta?.contactoId || client.id || client._admin?.contactoId,
            objetivo: routineForm.objetivo, nivel: routineForm.nivel,
            sesionesPorSemana: Number(routineForm.sesionesPorSemana),
            duracionMinutos: Number(routineForm.duracionMinutos),
            material: routineForm.material, focoTecnico: routineForm.focoTecnico, limitaciones: routineForm.limitaciones,
          });
          setCreatedRoutine(draft); setRoutineMessage('Borrador guardado en Airtable. Sigue privado hasta su revisión.');
        } catch (e) {
          setRoutineError(e?.code === 'routine-generator-unavailable' ? 'La generación todavía no está configurada en el servidor.' : e?.code === 'forbidden' ? 'Tu cuenta no tiene permiso para generar rutinas.' : e?.code === 'unauthenticated' ? 'La sesión ha caducado. Vuelve a entrar.' : 'No se ha podido crear la rutina. Comprueba los datos y la configuración del servidor.');
        } finally { setRoutineBusy(false); }
      }}>
        <label>Objetivo de la semana<input required minLength="3" maxLength="300" value={routineForm.objetivo} onChange={e => setRoutineForm(v => ({ ...v, objetivo: e.target.value }))} placeholder="Ej. Mejorar guardia, desplazamientos y coordinación" /></label>
        <div className="msml__routine-form-grid">
          <label>Nivel<select value={routineForm.nivel} onChange={e => setRoutineForm(v => ({ ...v, nivel: e.target.value }))}><option>Inicial</option><option>Intermedio</option><option>Avanzado</option></select></label>
          <label>Sesiones/semana<select value={routineForm.sesionesPorSemana} onChange={e => setRoutineForm(v => ({ ...v, sesionesPorSemana: e.target.value }))}>{[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          <label>Duración por sesión<select value={routineForm.duracionMinutos} onChange={e => setRoutineForm(v => ({ ...v, duracionMinutos: e.target.value }))}>{[15,20,30,40,45,60,90,120].map(n => <option key={n} value={n}>{n} min</option>)}</select></label>
        </div>
        <label>Material disponible<input value={routineForm.material} maxLength="300" onChange={e => setRoutineForm(v => ({ ...v, material: e.target.value }))} /></label>
        <label>Foco técnico<input value={routineForm.focoTecnico} maxLength="500" onChange={e => setRoutineForm(v => ({ ...v, focoTecnico: e.target.value }))} /></label>
        <label>Limitaciones relevantes (opcional)<textarea value={routineForm.limitaciones} maxLength="500" onChange={e => setRoutineForm(v => ({ ...v, limitaciones: e.target.value }))} rows={3} placeholder="Molestias, restricciones o aspectos que el entrenador debe comprobar" /></label>
        <button className="msml__btn" type="submit" disabled={routineBusy}>{routineBusy ? 'Generando borrador…' : 'Generar borrador con IA'}</button>
      </form>
      {routineError && <p className="msml__note" role="alert">{routineError}</p>}
      {routineMessage && <p className="msml__routine-success" role="status">{routineMessage}</p>}
      {createdRoutine && <article className="msml__routine-card"><div className="msml__analysis-meta"><span>BORRADOR PRIVADO</span><span>{createdRoutine.estado || 'Pendiente revisión'}</span></div><h3>{createdRoutine.titulo || 'Rutina semanal SML'}</h3>{createdRoutine.objetivo && <p><strong>Objetivo:</strong> {createdRoutine.objetivo}</p>}<div className="msml__routine-content">{createdRoutine.contenido}</div><button className="msml__btn" type="button" disabled={routinePublishBusy || !createdRoutine.id} onClick={async () => { setRoutinePublishBusy(true); setRoutineError(''); setRoutineMessage(''); try { await publishAdminRoutine({ contactId: client._meta?.contactoId || client.id, routineId: createdRoutine.id }); const fresh = await getAdminClient(client._meta?.contactoId || client.id); onDataRefresh?.(fresh); setRoutineMessage('Rutina publicada y visible en el espacio del alumno.'); setCreatedRoutine(null); } catch (e) { setRoutineError(e?.code === 'forbidden' ? 'Tu cuenta no tiene permiso para publicar rutinas.' : e?.code === 'not-found' ? 'No se ha encontrado la rutina vinculada a este alumno.' : 'No se ha podido publicar la rutina. Comprueba la conexión e inténtalo de nuevo.'); } finally { setRoutinePublishBusy(false); } }}>{routinePublishBusy ? 'Publicando…' : 'Publicar rutina para el alumno'}</button></article>}
    </section>}
  </div>;
}

