import { useEffect, useState } from 'react';
import { getAdminClient, getAdminClients, getCurrentClient, signOut } from './clientApi.js';
import MovementAnalysisUpload from './MovementAnalysisUpload.jsx';

export default function MiSMLDashboard({ onSessionEnded }) {
  const [mode, setMode] = useState('loading');
  const [clients, setClients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const list = await getAdminClients();
        if (vivo) { setMode('admin'); setClients(list); }
      } catch (e) {
        if (e?.code === 'forbidden') {
          try { const client = await getCurrentClient(); if (vivo) { setMode('client'); setSelected(client); } }
          catch (inner) { if (inner?.code === 'unauthenticated') onSessionEnded?.(); else if (vivo) setError(true); }
        } else if (e?.code === 'unauthenticated') onSessionEnded?.();
        else if (vivo) setError(true);
      }
    })();
    return () => { vivo = false; };
  }, [onSessionEnded]);

  const abrir = async (id) => {
    setSelected(null); setMode('admin-loading'); setError(false);
    try { setSelected(await getAdminClient(id)); setMode('admin-detail'); }
    catch (e) { if (e?.code === 'unauthenticated') onSessionEnded?.(); else { setError(true); setMode('admin'); } }
  };
  const salir = async () => { try { await signOut(); } catch {} };

  return <section className="msml__panel msml__panel--dashboard" aria-label="Mi SML">
    <div className="msml__dashboard-top"><div><span className="msml__eyebrow">ÁREA PERSONAL</span><h1 className="msml__title">Mi SML</h1></div><button type="button" className="msml__btn msml__btn--ghost" onClick={salir}>Salir</button></div>
    {mode === 'loading' && <p className="msml__status">Cargando…</p>}
    {error && <p className="msml__note" role="alert">No hemos podido cargar tus datos.</p>}
    {mode === 'admin' && <>
      <p className="msml__lead">Panel de administración</p>
      <div className="msml__admin-list">{clients.map(c => <button key={c.id} type="button" className="msml__admin-client" onClick={() => abrir(c.id)}><strong>{c.nombre || 'Sin nombre'}</strong><span>{[c.estado, c.zona].filter(Boolean).join(' · ') || '—'}</span></button>)}</div>
    </>}
    {(mode === 'admin-loading' || mode === 'admin-detail') && <>
      {mode === 'admin-loading' && <p className="msml__status">Cargando cliente…</p>}
      {mode === 'admin-detail' && selected && <ClientView client={selected} admin />}
      <button type="button" className="msml__btn msml__btn--ghost" onClick={() => { setSelected(null); setError(false); setMode('admin'); }}>Volver a clientes</button>
    </>}
    {mode === 'client' && selected && <ClientView client={selected} />}
  </section>;
}

function ClientView({ client, admin = false }) {
  const rutinas = Array.isArray(client.rutinas) ? client.rutinas : [];
  const analysis = Array.isArray(client.movementAnalysis)
    ? [...client.movementAnalysis].sort((a, b) => String(b['Fecha evaluación'] || '').localeCompare(String(a['Fecha evaluación'] || '')))
    : [];
  const restantes = client.clases?.restantes;
  const contratadas = client.clases?.contratadas;
  const realizadas = client.clases?.realizadas ?? 0;
  const progreso = Number.isFinite(Number(restantes)) && Number.isFinite(Number(contratadas)) && Number(contratadas) > 0
    ? Math.max(0, Math.min(100, (Number(realizadas) / Number(contratadas)) * 100)) : null;

  return <div className="msml__data" aria-label={admin ? 'Ficha de cliente' : 'Datos de cliente'}>
    <header className="msml__welcome">
      <div><span className="msml__eyebrow">{admin ? 'FICHA DE ALUMNO' : 'TU ENTRENAMIENTO · TU EVOLUCIÓN'}</span>
        <h2>{admin ? (client.nombre || 'Alumno') : (client.nombre ? 'Hola, ' + client.nombre : 'Tu espacio de entrenamiento')}</h2>
        <p>{admin ? 'Resumen de actividad y seguimiento.' : 'Aquí tienes reunido lo importante de tu proceso: sesiones, planificación y evolución técnica.'}</p>
      </div>
      {client.plan?.tipo && <span className="msml__plan-chip">{client.plan.tipo}</span>}
    </header>

    <section className="msml__progress" aria-label="Estado de tu plan">
      <div className="msml__progress-head"><div><span className="msml__eyebrow">TU PROGRESO</span><h3>Continuidad del entrenamiento</h3></div><strong>{restantes ?? '—'} <small>sesiones restantes</small></strong></div>
      <div className="msml__stats">
        <article><span>Realizadas</span><strong>{realizadas}</strong></article>
        <article><span>Contratadas</span><strong>{contratadas ?? '—'}</strong></article>
        <article><span>Pago</span><strong>{client.pago?.estado || 'Por confirmar'}</strong></article>
      </div>
      {progreso !== null && <div className="msml__progress-track" role="progressbar" aria-label="Sesiones realizadas del bono" aria-valuenow={Math.round(progreso)} aria-valuemin="0" aria-valuemax="100"><span style={{ width: progreso + '%' }} /></div>}
      <div className="msml__progress-foot"><span>{client.plan?.frecuencia || 'Frecuencia por confirmar'}</span><span>{client.plan?.precio != null ? Number(client.plan.precio).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }) : 'Plan activo'}</span></div>
      {Number(client.pago?.importePendiente || 0) > 0 && <p className="msml__payment-note">Pendiente de pago: {Number(client.pago.importePendiente).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</p>}
    </section>

    {!admin && <MovementAnalysisUpload />}

    <section className="msml__section" aria-labelledby="msml-training-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">PLANIFICACIÓN INDIVIDUAL</span><h2 id="msml-training-title">Mi entrenamiento</h2></div><span className="msml__count">{rutinas.length} {rutinas.length === 1 ? 'plan' : 'planes'}</span></div>
      {rutinas.length ? <div className="msml__routine-list">{rutinas.map((routine) => {
        const inicio = routine.semanaInicio && !Number.isNaN(Date.parse(routine.semanaInicio)) ? new Date(routine.semanaInicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : routine.semanaInicio;
        const fin = routine.semanaFin && !Number.isNaN(Date.parse(routine.semanaFin)) ? new Date(routine.semanaFin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : routine.semanaFin;
        return <article className="msml__routine-card" key={routine.id}>
          <div className="msml__analysis-meta"><span>{routine.nivel || 'Plan de entrenamiento'}</span><time>{inicio ? inicio + (fin ? ' — ' + fin : '') : 'Plan vigente'}</time></div>
          <h3>{routine.titulo}</h3>
          {routine.objetivo && <p className="msml__routine-goal"><strong>Objetivo</strong>{routine.objetivo}</p>}
          <div className="msml__routine-meta">{routine.sesionesPorSemana != null && <span>{routine.sesionesPorSemana} sesiones/semana</span>}{routine.origen && <span>{routine.origen === 'IA revisada' ? 'Preparada con IA · revisada por el entrenador' : routine.origen === 'Plantilla SML' ? 'Sistema SML' : 'Planificación del entrenador'}</span>}</div>
          {routine.contenido && <div className="msml__routine-content">{routine.contenido}</div>}
        </article>;
      })}</div> : <div className="msml__empty-state"><span className="msml__empty-mark">—</span><h3>Aún no hay un plan asignado</h3><p>Cuando tu entrenador publique una planificación, aparecerá aquí adaptada a tus objetivos y disponibilidad.</p></div>}
    </section>

    <section className="msml__section" aria-labelledby="msml-analysis-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">TÉCNICA · OBSERVACIÓN · CORRECCIÓN</span><h2 id="msml-analysis-title">Mi evolución técnica</h2></div><span className="msml__count">{analysis.length} {analysis.length === 1 ? 'informe' : 'informes'}</span></div>
      {analysis.length ? <div className="msml__analysis-list">{analysis.map((entry, index) => {
        const date = entry['Fecha evaluación'];
        const dateLabel = date && !Number.isNaN(Date.parse(date)) ? new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : date;
        const fields = [['Observación', 'Texto cliente — Observación'], ['Por qué importa', 'Texto cliente — Por qué importa'], ['Qué trabajamos', 'Texto cliente — Qué trabajamos'], ['Evolución', 'Texto cliente — Evolución'], ['Siguiente objetivo', 'Texto cliente — Siguiente objetivo']].filter(([, key]) => entry[key] != null && String(entry[key]).trim());
        return <article className="msml__analysis-card" key={entry.id || (date || 'registro') + '-' + index}>
          <div className="msml__analysis-meta"><span>{entry.Disciplina || 'Evaluación técnica'}</span>{dateLabel && <time>{dateLabel}</time>}</div>
          {fields.length ? <div className="msml__analysis-fields">{fields.map(([label, key]) => <div className="msml__analysis-field" key={key}><h3>{label}</h3><p>{String(entry[key])}</p></div>)}</div> : <p className="msml__empty">Este informe todavía no tiene un resumen visible.</p>}
        </article>;
      })}</div> : <div className="msml__empty-state"><span className="msml__empty-mark">—</span><h3>Tu seguimiento técnico aparecerá aquí</h3><p>Los informes revisados por tu entrenador se mostrarán en este espacio para que puedas consultar observaciones, correcciones y objetivos.</p></div>}
    </section>

    <section className="msml__section msml__next-step" aria-label="Siguiente paso">
      <span className="msml__eyebrow">SIGUIENTE PASO</span>
      <h2>Entrena. Registra. Evoluciona.</h2>
      <p>{rutinas.length ? 'Sigue la planificación que tienes asignada y revisa aquí tus próximos objetivos.' : 'Tu planificación y tus objetivos individuales se incorporarán aquí cuando estén definidos por tu entrenador.'}</p>
    </section>
    {admin && client._admin && <p className="msml__admin-meta">Zona: {client._admin.zona || '—'} · Formato: {client._admin.formato || '—'} · Frecuencia: {client._admin.frecuencia || '—'}</p>}
  </div>;
}
