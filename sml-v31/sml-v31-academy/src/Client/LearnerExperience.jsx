import { useEffect, useMemo, useState } from 'react';
import { getStudentCoachPlan, generateStudentCoachPlan } from './clientApi.js';
import './learner-experience.css';

const dateLabel = (value) => value ? new Date(value).toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'}) : '';
const profileFromStorage = () => { try { return JSON.parse(localStorage.getItem('sml-mi-sml-learner-profile-v1') || 'null'); } catch { return null; } };
function buildContext(client, profile) {
  const reports = Array.isArray(client.sessionReports) ? client.sessionReports : [];
  const routines = Array.isArray(client.rutinas) ? client.rutinas : [];
  const analysis = Array.isArray(client.movementAnalysis) ? client.movementAnalysis : [];
  const admin = client._admin || {};
  return {
    student: client.nombre || 'Alumno',
    discipline: profile?.discipline || admin.disciplina || client.disciplina || 'No especificada',
    level: profile?.experience || admin.nivel || client.nivel || 'No registrado',
    goals: Array.isArray(profile?.goals) ? profile.goals : [],
    plan: client.plan?.tipo || '', frequency: client.plan?.frecuencia || admin.frecuencia || '',
    sessions: { contracted:client.clases?.contratadas, completed:client.clases?.realizadas, remaining:client.clases?.restantes },
    reports: reports.slice(0,8).map(r=>({date:r.fecha,discipline:r.disciplina,work:r.contenido,strengths:r.puntosFuertes,corrections:r.correcciones,next:r.siguienteObjetivo})),
    routines: routines.slice(0,5).map(r=>({title:r.titulo,objective:r.objetivo,content:r.contenido})),
    analysis: analysis.slice(0,8).map(a=>({date:a['Fecha evaluación'],discipline:a.Disciplina,observation:a['Texto cliente — Observación'],evolution:a['Texto cliente — Evolución'],next:a['Texto cliente — Siguiente objetivo']})),
  };
}
const signature = (context) => JSON.stringify({discipline:context.discipline,level:context.level,goals:context.goals,plan:context.plan,frequency:context.frequency,sessions:context.sessions,reports:context.reports,analysis:context.analysis,routines:context.routines});
export default function LearnerExperience({client}) {
  const [profile,setProfile] = useState(profileFromStorage);
  const [record,setRecord] = useState(null);
  const [status,setStatus] = useState('loading');
  const [error,setError] = useState('');
  const [refreshing,setRefreshing] = useState(false);
  const context = useMemo(()=>buildContext(client,profile),[client,profile]);
  const currentSignature = useMemo(()=>signature(context),[context]);

  const generate = async () => {
    setRefreshing(true); setError(''); setStatus('generating');
    try { const result = await generateStudentCoachPlan(context); setRecord({...result,sourceSignature:currentSignature}); setStatus('ready'); }
    catch (e) { setError(e?.code === 'gemini-not-configured' ? 'El motor de IA todavía no está configurado en el servidor.' : 'No se ha podido generar tu plan ahora. Volveremos a intentarlo cuando se actualicen tus datos.'); setStatus('error'); }
    finally { setRefreshing(false); }
  };
  useEffect(()=>{
    let live=true;
    (async()=>{
      try {
        const existing=await getStudentCoachPlan(); if(!live)return;
        const plan=existing?.plan;
        if(plan){setRecord(existing);setStatus('ready');
          const generatedAt=Date.parse(plan.generatedAt||existing.updatedAt||'');
          const stale=!generatedAt || Date.now()-generatedAt>24*60*60*1000;
          const dataChanged=Number(plan.basedOn?.reports||0)!==context.reports.length || Number(plan.basedOn?.analyses||0)!==context.analysis.length || Number(plan.basedOn?.routines||0)!==context.routines.length;
          if(stale||dataChanged){try{const next=await generateStudentCoachPlan(context);if(live){setRecord(next);setStatus('ready')}}catch{ /* Keep the last valid plan visible. */ }}
        } else {
          try { const next=await generateStudentCoachPlan(context); if(live){setRecord(next);setStatus('ready')} }
          catch(e){if(live){setError(e?.code==='gemini-not-configured'?'El motor de IA todavía no está configurado en el servidor.':'No se ha podido activar el entrenador IA.');setStatus('error')}}
        }
      } catch { if(live){setError('No se ha podido conectar con el entrenador IA.');setStatus('error')} }
    })();
    return ()=>{live=false};
  },[]);

  const plan=record?.plan;
  return <section className="msml-learn msml-learn--coach" aria-label="Entrenador IA personal">
    <div className="msml-learn__top"><div><p className="msml-learn__eyebrow">MI SML · ENTRENADOR IA</p><h2>Tu entrenamiento, adaptado a ti.</h2><p>Planificación individual basada en tus objetivos, sesiones y evolución disponible.</p></div><span className="msml-learn__ai-mark">AI</span></div>
    {status==='loading' && <p className="msml-learn__state">Conectando con tu entrenador IA…</p>}
    {status==='generating' && !plan && <div className="msml-learn__state"><span className="msml-learn__pulse"/> Analizando tu perfil y preparando tu trabajo individual…</div>}
    {error && <p className="msml-learn__error" role="status">{error}</p>}
    {plan && <>
      <article className="msml-learn__coach-intro"><span className="msml-learn__tag">TU FOCO ACTUAL</span><h3>{plan.currentFocus || 'Construir tu siguiente mejora'}</h3><p>{plan.coachMessage || plan.whyThisFocus}</p>{plan.whyThisFocus && <small>{plan.whyThisFocus}</small>}</article>
      <section className="msml-learn__coach-section"><div className="msml-learn__coach-heading"><div><p className="msml-learn__eyebrow">PLAN INDIVIDUAL</p><h3>Tu trabajo programado</h3></div><span>{plan.weeklyPlan?.length || 0} sesiones</span></div>
        {Array.isArray(plan.weeklyPlan)&&plan.weeklyPlan.length ? <div className="msml-learn__coach-days">{plan.weeklyPlan.map((day,i)=><article className="msml-learn__coach-day" key={`${day.day}-${i}`}><div className="msml-learn__coach-dayhead"><strong>{day.day || `Sesión ${i+1}`}</strong><span>{day.objective}</span></div>{(day.work||[]).map((work,j)=><div className="msml-learn__coach-work" key={`${work.exercise}-${j}`}><span>{work.block}</span><div><strong>{work.exercise}</strong><p>{work.purpose || ''}</p><small>{work.dose}{work.quality?` · ${work.quality}`:''}</small></div></div>)}</article>)}</div> : <p className="msml-learn__muted">El entrenador IA necesita más información de entrenamiento para concretar la planificación.</p>}
      </section>
      {plan.nextSession && <article className="msml-learn__next"><div><span className="msml-learn__tag">PRÓXIMA SESIÓN</span><h3>{plan.nextSession.objective}</h3><ol>{(plan.nextSession.sequence||[]).map((item,i)=><li key={i}>{item}</li>)}</ol>{plan.nextSession.coachCue&&<p>{plan.nextSession.coachCue}</p>}</div></article>}
      {Array.isArray(plan.progressSignals)&&plan.progressSignals.length>0&&<section className="msml-learn__coach-section"><p className="msml-learn__eyebrow">EVOLUCIÓN DETECTADA</p><ul>{plan.progressSignals.map((item,i)=><li key={i}>{item}</li>)}</ul></section>}
      {Array.isArray(plan.dataGaps)&&plan.dataGaps.length>0&&<p className="msml-learn__muted">Para afinar el plan: {plan.dataGaps.join(' · ')}</p>}
      {Array.isArray(plan.safetyNotes)&&plan.safetyNotes.length>0&&<p className="msml-learn__muted">{plan.safetyNotes.join(' · ')}</p>}
      <div className="msml-learn__coach-footer"><small>Actualizado {dateLabel(plan.generatedAt)} · {plan.modelVersion || 'IA'}</small><button className="msml-learn__edit" onClick={generate} disabled={refreshing}>{refreshing?'Actualizando…':'Actualizar mi plan ↻'}</button></div>
    </>}
    {!plan && status!=='loading' && <button className="msml-learn__primary" onClick={generate} disabled={refreshing}>{refreshing?'Preparando…':'Reintentar entrenador IA'}</button>}
    <a className="msml-learn__academy-link" href="/academia">Consultar biblioteca de fundamentos (opcional) ↗</a>
  </section>;
}
