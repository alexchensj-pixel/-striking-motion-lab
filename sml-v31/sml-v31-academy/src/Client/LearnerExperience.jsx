import { useEffect, useRef, useState } from 'react';
import { getStudentCoach, sendStudentCoachMessage } from './clientApi.js';
import './learner-experience.css';

const initialProfile = (client = {}) => ({
  discipline: ['Muay Thai','Boxeo','K1'].includes(client.disciplina) ? client.disciplina : 'Muay Thai',
  level: ['Principiante','Intermedio','Avanzado'].includes(client.nivel) ? client.nivel : 'Principiante',
  goal: 'Mejorar técnica, táctica y condición física', frequency: '2', sessionMinutes: '60',
  equipment: 'Saco, comba y espacio para sombra', constraints: 'Ninguna indicada',
});
const starters = ['¿Qué entreno hoy?','Créame un plan semanal para mejorar','Enséñame a combinar y salir de la distancia','Quiero mejorar mi defensa y mis contraataques'];
const VISUAL_TECHNIQUES = [
  { id:'lowkick', label:'Low kick', pattern:/low\s?kick|patada baja/i },
  { id:'jab', label:'Jab', pattern:/\bjab\b|puño adelantado/i },
  { id:'cross', label:'Cross', pattern:/\bcross\b|directo trasero/i },
  { id:'hook', label:'Crochet / Hook', pattern:/crochet|\bhook\b/i },
  { id:'slip', label:'Esquiva', pattern:/esquiva|\bslip\b|desplazamiento defensivo/i },
  { id:'guard', label:'Guardia', pattern:/guardia|posición de guardia/i },
];
function CoachVisualDemo({ text }) {
  const available = VISUAL_TECHNIQUES.filter(item => item.pattern.test(String(text || ''))).slice(0, 4);
  const [selected, setSelected] = useState(available[0]?.id || 'guard');
  if (!available.length) return null;
  const current = available.find(item => item.id === selected) || available[0];
  return <section className="msml-ai-visual-demo" aria-label="Demostración visual interactiva">
    <div className="msml-ai-visual-head"><div><span>DEMOSTRACIÓN VISUAL</span><strong>{current.label}</strong></div><span>LAB 3D INTERACTIVO</span></div>
    {available.length > 1 && <div className="msml-ai-visual-tabs">{available.map(item => <button type="button" key={item.id} className={item.id===current.id?'is-active':''} onClick={()=>setSelected(item.id)}>{item.label}</button>)}</div>}
    <iframe title={`Demostración 3D: ${current.label}`} src={`/guardia-3d.html?embed=1&move=${current.id}`} loading="lazy" allow="fullscreen" />
    <p>Modelo 3D interactivo de apoyo. Es un prototipo de movimiento; la ejecución técnica debe validarse con el entrenador.</p>
  </section>;
}

export default function LearnerExperience({ client = {} }) {
  const [profile,setProfile] = useState(initialProfile(client));
  const [messages,setMessages] = useState([]);
  const [draft,setDraft] = useState('');
  const [status,setStatus] = useState('loading');
  const [error,setError] = useState('');
  const [editing,setEditing] = useState(false);
  const [busy,setBusy] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { let live=true; getStudentCoach().then(data => { if(!live)return; if(data.profile)setProfile({...initialProfile(client),...data.profile}); setMessages(data.messages || []); setStatus('ready'); }).catch(() => { if(live){setStatus('ready');setError('No se pudo recuperar la conversación anterior. Puedes iniciar una nueva.');} }); return () => {live=false}; }, []);
  useEffect(() => { endRef.current?.scrollIntoView({behavior:'smooth',block:'end'}); }, [messages,busy]);
  const send = async (value = draft) => {
    const message = String(value || '').trim(); if(!message || busy)return;
    setBusy(true);setError('');setDraft('');
    setMessages(old => [...old,{role:'user',text:message,at:new Date().toISOString()}]);
    try { const result=await sendStudentCoachMessage({message,profile}); setMessages(result.messages || []);setProfile(result.profile || profile); }
    catch(e){ setMessages(old => old.filter((m,i)=>!(i===old.length-1 && m.role==='user' && m.text===message))); setDraft(message); setError(e?.code==='gemini-not-configured'?'El motor de IA no está configurado todavía en el servidor.':'No se ha podido generar la respuesta. Inténtalo de nuevo.'); }
    finally {setBusy(false);}
  };
  const update = (key,value) => setProfile(p=>({...p,[key]:value}));
  return <section className="msml-learn msml-learn--coach msml-ai-coach" aria-label="Entrenador IA personal">
    <div className="msml-learn__top"><div><p className="msml-learn__eyebrow">MI SML · ENTRENADOR PERSONAL IA</p><h2>Tu entrenador. Disponible cuando lo necesites.</h2><p>Diseña tus sesiones, te enseña cómo ejecutarlas y adapta el entrenamiento a tus objetivos.</p></div><span className="msml-learn__ai-mark">AI</span></div>
    <div className="msml-ai-profile"><div><div><span className="msml-learn__tag">TU PERFIL DE ENTRENAMIENTO</span><p>{profile.discipline} · {profile.level} · {profile.frequency} días/semana</p></div><button type="button" className="msml-learn__edit" onClick={()=>setEditing(v=>!v)}>{editing?'Cerrar':'Personalizar'}</button></div>
      {editing && <div className="msml-ai-profile-grid">
        <label>Disciplina<select value={profile.discipline} onChange={e=>update('discipline',e.target.value)}><option>Muay Thai</option><option>Boxeo</option><option>K1</option></select></label>
        <label>Nivel<select value={profile.level} onChange={e=>update('level',e.target.value)}><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select></label>
        <label>Entrenamientos por semana<select value={profile.frequency} onChange={e=>update('frequency',e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={String(n)}>{n} días</option>)}</select></label>
        <label>Duración<select value={profile.sessionMinutes} onChange={e=>update('sessionMinutes',e.target.value)}>{[30,45,60,75,90].map(n=><option key={n} value={String(n)}>{n} min</option>)}</select></label>
        <label className="msml-ai-wide">Objetivo<input value={profile.goal} onChange={e=>update('goal',e.target.value)} maxLength={180}/></label>
        <label className="msml-ai-wide">Material disponible<input value={profile.equipment} onChange={e=>update('equipment',e.target.value)} maxLength={180}/></label>
        <label className="msml-ai-wide">Limitaciones o molestias que quieras indicar<input value={profile.constraints} onChange={e=>update('constraints',e.target.value)} maxLength={300}/></label>
        <p className="msml-ai-profile-note">No necesitas rellenar informes ni subir vídeos. Con este perfil el entrenador ya puede crear tus sesiones.</p>
      </div>}
    </div>
    <div className="msml-ai-chat" aria-live="polite">
      <div className="msml-ai-chat-head"><div><span className="msml-learn__eyebrow">ENTRENADOR IA</span><strong>¿En qué vamos a trabajar?</strong></div><span className="msml-ai-online"><i/> ACTIVO</span></div>
      <div className="msml-ai-messages">
        {status==='loading' && <p className="msml-learn__state">Recuperando tu entrenador…</p>}
        {!messages.length && status==='ready' && <div className="msml-ai-welcome"><span className="msml-learn__ai-mark">AI</span><h3>Vamos a entrenar.</h3><p>Puedo prepararte una sesión completa, diseñar un ciclo de mejora, enseñarte combinaciones y explicarte cómo trabajar cada detalle.</p><div className="msml-ai-starters">{starters.map(item=><button type="button" key={item} onClick={()=>send(item)} disabled={busy}>{item}</button>)}</div></div>}
        {messages.map((m,i)=><article className={`msml-ai-message ${m.role==='user'?'is-user':'is-coach'}`} key={`${m.at||i}-${i}`}><span>{m.role==='user'?'TÚ':'ENTRENADOR IA'}</span><div>{m.text}</div>{m.role!=='user' && <CoachVisualDemo text={m.text}/>}</article>)}
        {busy && <div className="msml-ai-message is-coach"><span>ENTRENADOR IA</span><div className="msml-ai-thinking">Preparando tu entrenamiento…</div></div>}
        <div ref={endRef}/>
      </div>
      {error && <p className="msml-learn__error" role="status">{error}</p>}
      <form className="msml-ai-composer" onSubmit={e=>{e.preventDefault();send();}}><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Pregúntame qué entrenar, cómo ejecutar un ejercicio o cómo mejorar…" rows={2} maxLength={4000} disabled={busy}/><button type="submit" disabled={busy||!draft.trim()}>{busy?'…':'Enviar ↑'}</button></form>
      <p className="msml-ai-disclaimer">El entrenador genera propuestas de entrenamiento. No puede evaluar tu técnica real sin observarla ni sustituye la supervisión presencial.</p>
    </div>
    <a className="msml-learn__academy-link" href="/academia">Consultar biblioteca de fundamentos (opcional) ↗</a>
  </section>;
}
