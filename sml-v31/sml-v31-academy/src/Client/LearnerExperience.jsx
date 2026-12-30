import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LECCIONES, TOTAL } from '../Academy/lecciones.js';
import { deleteStudentCoach, getStudentCoach, sendStudentCoachMessage } from './clientApi.js';
import Demo3D from './Demo3D.jsx';
import Respuesta from './Respuesta.jsx';
import './learner-experience.css';

const initialProfile = ({ disciplina, nivel } = {}) => ({
  discipline: ['Muay Thai','Boxeo','K1'].includes(disciplina) ? disciplina : 'Muay Thai',
  level: ['Principiante','Intermedio','Avanzado'].includes(nivel) ? nivel : 'Principiante',
  goal: 'Mejorar técnica, táctica y condición física', frequency: '2', sessionMinutes: '60',
  equipment: 'Espacio para sombra (sin material)', constraints: 'Ninguna indicada', readiness: 'Normal', painToday: 'No'
});
const starters = ['¿Qué entreno hoy?','Créame un plan semanal para mejorar','Enséñame a combinar y salir de la distancia','Quiero mejorar mi defensa y mis contraataques'];
const STAGES = ['Estoy revisando tu perfil y el contexto de la conversación…','Estoy organizando la sesión y sus ejercicios…','Estoy comprobando que la propuesta encaje con tu objetivo…'];
const ERRORS = {
  'coach-timeout': 'La respuesta está tardando demasiado. Tu pregunta sigue escrita abajo: vuelve a enviarla.',
  'coach-limit': 'Por hoy ya no quedan preguntas. Mañana tienes 20 más. Mientras tanto, entrena con las manoplas o repasa una lección.',
  'gemini-not-configured': 'El entrenador IA no está disponible ahora mismo.',
};

// `ejemplo`: la conversación de muestra de la vista previa (Ejemplo.jsx). Ahí no se envía ni se borra nada. `enVideo`: si ha salido algo que corregir en su último vídeo.
// `completadas`: las lecciones hechas del curso. `alLeccion`: abre una; sin ninguna, el temario.
export default function LearnerExperience({ disciplina, nivel, enVideo, ejemplo, completadas, alLeccion, onSessionEnded }) {
  const [profile,setProfile] = useState(initialProfile({ disciplina, nivel }));
  const [messages,setMessages] = useState(ejemplo || []);
  const [draft,setDraft] = useState('');
  const [status,setStatus] = useState(ejemplo ? 'ready' : 'loading');
  const [error,setError] = useState('');
  const [editing,setEditing] = useState(false);
  const [busy,setBusy] = useState(false);
  const [stage,setStage] = useState(0);
  const [deleting,setDeleting] = useState(false);
  const chatRef = useRef(null), boxRef = useRef(null), questionRef = useRef(null), following = useRef(true);

  useEffect(() => {
    if (ejemplo) return undefined;
    let live = true;
    getStudentCoach().then((data) => { if (!live) return; if (data.profile) setProfile((p) => ({ ...p, ...data.profile })); setMessages(data.messages || []); })
      .catch((e) => { if (!live) return; if (e?.code === 'unauthenticated') onSessionEnded?.(); else setError('No se pudo recuperar la conversación anterior. Puedes iniciar una nueva.'); })
      .finally(() => { if (live) setStatus('ready'); });
    return () => { live = false; };
  }, [ejemplo, onSessionEnded]);
  useEffect(() => { if (!busy) return undefined; setStage(0); const id = window.setInterval(() => setStage((i) => (i + 1) % STAGES.length), 4500); return () => window.clearInterval(id); }, [busy]);
  // La última pregunta queda arriba y su respuesta se lee desde el principio. Solo se mueve la conversación: la página se queda donde está.
  useLayoutEffect(() => {
    const box = boxRef.current, question = questionRef.current; if (!box || !question || !following.current) return;
    const falta = question.getBoundingClientRect().top - box.getBoundingClientRect().top - 14;
    if (falta > 0) box.scrollTop += falta;
  }, [messages]);

  const send = async (value = draft) => {
    const message = String(value || '').trim(); if (!message || busy || status !== 'ready') return;
    if (ejemplo) { setError('Esto es un ejemplo: aquí el entrenador IA no contesta.'); return; }
    const before = messages, at = new Date().toISOString();
    following.current = true; setBusy(true); setError(''); setDraft('');
    setMessages([...before, { role:'user', text:message, at }, { role:'assistant', text:'', at }]);
    chatRef.current?.scrollIntoView({ block:'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    try {
      const result = await sendStudentCoachMessage({ message, profile }, { onChunk: (chunk) => setMessages((old) => [...old.slice(0, -1), { ...old.at(-1), text: old.at(-1).text + chunk }]) });
      setMessages(result.messages || []); setProfile(result.profile || profile);
    } catch (e) {
      if (e?.code === 'unauthenticated') { onSessionEnded?.(); return; }
      setMessages(before); setDraft(message);
      setError(ERRORS[e?.code] || 'No se ha podido completar la respuesta. Tu pregunta sigue escrita abajo: vuelve a enviarla.');
    } finally { setBusy(false); }
  };
  const remove = async () => {
    setDeleting(false); setError('');
    try { if (!ejemplo) await deleteStudentCoach(); setMessages([]); } catch { setError('No se ha podido borrar la conversación. Inténtalo otra vez.'); }
  };
  const stopFollowing = () => { following.current = false; };
  const update = (key,value) => setProfile(p=>({...p,[key]:value}));
  const lastQuestion = messages.findLastIndex((m) => m.role === 'user');

  return <section className="msml-learn msml-learn--coach msml-ai-coach" aria-label="Entrenador IA personal">
    <div className="msml-learn__top"><div><p className="msml-learn__eyebrow">MI SML · ENTRENADOR PERSONAL IA</p><h2>Tu entrenador. Disponible cuando lo necesites.</h2><p>Diseña tus sesiones, te enseña cómo ejecutarlas y adapta el entrenamiento a tus objetivos.</p></div><span className="msml-learn__ai-mark" aria-hidden="true">AI</span></div>
    <div className="msml-ai-profile"><div><div><span className="msml-learn__tag">TU PERFIL DE ENTRENAMIENTO</span><p>{profile.discipline} · {profile.level} · {profile.frequency} {profile.frequency === '1' ? 'día' : 'días'}/semana</p></div><button type="button" className="msml-learn__edit" aria-expanded={editing} onClick={()=>setEditing(v=>!v)}>{editing?'Cerrar':'Personalizar'}</button></div>
      {editing && <div className="msml-ai-profile-grid">
        <label>Estado de hoy<select value={profile.readiness || 'Normal'} onChange={e=>update('readiness',e.target.value)}><option>Con energía</option><option>Normal</option><option value="Cansado">Con cansancio</option><option>Con poca energía</option></select></label>
        <label>¿Tienes dolor o molestias hoy?<select value={profile.painToday || 'No'} onChange={e=>update('painToday',e.target.value)}><option>No</option><option>Sí</option><option value="No estoy seguro">No lo tengo claro</option></select></label>
        {profile.painToday !== 'No' && <p className="msml-ai-profile-note">Cuéntale dónde te duele y cómo. Si es fuerte o no se va, para y consulta a un profesional sanitario.</p>}
        <label>Disciplina<select value={profile.discipline} onChange={e=>update('discipline',e.target.value)}><option>Muay Thai</option><option>Boxeo</option><option>K1</option></select></label>
        <label>Nivel<select value={profile.level} onChange={e=>update('level',e.target.value)}><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select></label>
        <label>Entrenamientos por semana<select value={profile.frequency} onChange={e=>update('frequency',e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={String(n)}>{n === 1 ? '1 día' : `${n} días`}</option>)}</select></label>
        <label>Duración<select value={profile.sessionMinutes} onChange={e=>update('sessionMinutes',e.target.value)}>{[30,45,60,75,90].map(n=><option key={n} value={String(n)}>{n} min</option>)}</select></label>
        <label className="msml-ai-wide">Objetivo<input value={profile.goal} onChange={e=>update('goal',e.target.value)} maxLength={180}/></label>
        <label className="msml-ai-wide">Material disponible<input value={profile.equipment} onChange={e=>update('equipment',e.target.value)} maxLength={180}/></label>
        <label className="msml-ai-wide">Limitaciones o molestias que quieras indicar<input value={profile.constraints} onChange={e=>update('constraints',e.target.value)} maxLength={300}/></label>
        <p className="msml-ai-profile-note">Con este perfil ya puede preparar tus sesiones. Si analizas tus vídeos de clase, también cuenta con lo que sale en ellos. Se guarda con tu próxima pregunta.</p>
      </div>}
    </div>
    <div className="msml-ai-chat" ref={chatRef}>
      <div className="msml-ai-chat-head"><div><span className="msml-learn__eyebrow">ENTRENADOR IA</span><strong>¿En qué vamos a trabajar?</strong></div><span className="msml-ai-online"><i/> ACTIVO</span></div>
      <div className="msml-ai-messages" ref={boxRef} role="log" aria-label="Conversación con el entrenador IA" aria-busy={busy} tabIndex={0} onWheel={stopFollowing} onTouchStart={stopFollowing}>
        {status==='loading' && <p className="msml-learn__state">Recuperando tu entrenador…</p>}
        {!messages.length && status==='ready' && <div className="msml-ai-welcome"><span className="msml-learn__ai-mark" aria-hidden="true">AI</span><h3>Vamos a entrenar.</h3><p>Puedo prepararte una sesión completa, diseñar un ciclo de mejora, enseñarte combinaciones y explicarte cómo trabajar cada detalle.</p><div className="msml-ai-starters">{(enVideo ? ['¿Cómo corrijo lo que salió en mi último vídeo?', ...starters.slice(0, 3)] : starters).map(item=><button type="button" key={item} onClick={()=>send(item)} disabled={busy}>{item}</button>)}</div></div>}
        {messages.map((m,i)=>{
          const last = i === messages.length - 1, user = m.role === 'user';
          return <article className={`msml-ai-message ${user?'is-user':'is-coach'}`} key={`${m.at||i}-${i}`} ref={i === lastQuestion ? questionRef : undefined}><span>{user?'TÚ':'ENTRENADOR IA'}</span>
            {!m.text ? <div className="msml-ai-thinking">{STAGES[stage]}</div> : <div className="msml-ai-message-content">{user ? m.text : <Respuesta texto={m.text} id={m.at}/>}</div>}
            {!user && !(busy && last) && <Demo3D key={last ? 'ultima' : 'anterior'} textos={[m.text]} abierta={last}/>}
          </article>;
        })}
      </div>
      {error && <p className="msml-learn__error" role="alert">{error}</p>}
      <form className="msml-ai-composer" onSubmit={e=>{e.preventDefault();send();}}><textarea aria-label="Tu pregunta para el entrenador IA" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{ if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer: fine)').matches) { e.preventDefault(); send(); } }} placeholder="Pregúntame qué entrenar o cómo mejorar…" rows={2} maxLength={4000} disabled={busy}/><button type="submit" disabled={busy||status!=='ready'||!draft.trim()}>{busy?'…':'Enviar ↑'}</button></form>
      <p className="msml-ai-disclaimer">El entrenador genera propuestas de entrenamiento. No ve tus vídeos ni sustituye la supervisión presencial. Lo que escribes aquí, tu perfil y lo que ha salido en tus vídeos (el texto, nunca el vídeo) se envían a Google para poder responderte. <a href="/privacidad">Privacidad</a>{messages.length > 0 && !busy && (deleting
        ? <> · ¿Borrar la conversación y tu perfil? <button type="button" onClick={remove}>Sí, borrar</button> <button type="button" onClick={()=>setDeleting(false)}>No</button></>
        : <> · <button type="button" onClick={()=>setDeleting(true)}>Borrar la conversación</button></>)}</p>
    </div>
    <Curso completadas={completadas} alLeccion={alLeccion}/>
  </section>;
}

// El curso de la Academy, por donde va cada alumno.
function Curso({ completadas, alLeccion }) {
  const hechas = LECCIONES.filter((l) => l.numero && completadas.includes(l.clave)).length;
  const siguiente = LECCIONES.find((l) => l.dia && !completadas.includes(l.clave));
  return <button type="button" className="msml-learn__academy-link" onClick={() => alLeccion(siguiente)}>{hechas ? `Tu curso: ${hechas} de ${TOTAL} lecciones hechas.` : 'Tu curso para practicar en casa.'}{siguiente && ` ${hechas ? 'Sigue' : 'Empieza'} por: ${siguiente.nombre}`} →</button>;
}
