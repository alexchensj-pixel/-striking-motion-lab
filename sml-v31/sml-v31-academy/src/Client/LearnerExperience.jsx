import { createElement as h, useEffect, useRef, useState } from 'react';
import { getStudentCoach, sendStudentCoachMessage } from './clientApi.js';
import './learner-experience.css';

const initialProfile = (client = {}) => ({
  discipline: ['Muay Thai','Boxeo','K1'].includes(client.disciplina) ? client.disciplina : 'Muay Thai',
  level: ['Principiante','Intermedio','Avanzado'].includes(client.nivel) ? client.nivel : 'Principiante',
  goal: 'Mejorar técnica, táctica y condición física', frequency: '2', sessionMinutes: '60',
  equipment: 'Espacio para sombra (sin material)', constraints: 'Ninguna indicada', readiness: 'Normal', painToday: 'No'
});
const starters = ['¿Qué entreno hoy?','Créame un plan semanal para mejorar','Enséñame a combinar y salir de la distancia','Quiero mejorar mi defensa y mis contraataques'];
const VISUAL_TECHNIQUES = [
  { id:'lowkick', label:'Low kick', pattern:/low\s?kick|patada baja/i },
  { id:'middlekick', label:'Middle kick', pattern:/middle\s?kick|patada media/i },
  { id:'teep', label:'Teep', pattern:/\bteep\b|patada frontal|frontales/i },
  { id:'jab', label:'Jab', pattern:/\bjab\b|puño adelantado/i },
  { id:'cross', label:'Cross', pattern:/\bcross\b|directo trasero/i },
  { id:'hook', label:'Crochet / Hook', pattern:/crochet|\bhook\b/i },
  { id:'slip', label:'Esquiva', pattern:/esquiva|\bslip\b|desplazamiento defensivo/i },
  { id:'guard', label:'Guardia', pattern:/guardia|posición de guardia/i },
];

function renderInlineMarkdown(value, keyPrefix = 'in') {
  const source = String(value || '');
  const output = [];
  let cursor = 0;
  while (cursor < source.length) {
    let found = null;
    for (const marker of ['**', '__', '`', '*']) {
      const at = source.indexOf(marker, cursor);
      if (at >= 0 && (!found || at < found.at || (at === found.at && marker.length > found.marker.length))) found = { at, marker };
    }
    if (!found) { output.push(source.slice(cursor)); break; }
    if (found.at > cursor) output.push(source.slice(cursor, found.at));
    const close = source.indexOf(found.marker, found.at + found.marker.length);
    if (close < 0) { output.push(source.slice(found.at)); break; }
    const content = source.slice(found.at + found.marker.length, close);
    const tag = found.marker === '**' || found.marker === '__' ? 'strong' : found.marker === '`' ? 'code' : 'em';
    output.push(h(tag, { key: `${keyPrefix}-${output.length}` }, content));
    cursor = close + found.marker.length;
  }
  return output;
}

function CoachMessageContent({ text }) {
  const [completed, setCompleted] = useState([]);
  const [expanded, setExpanded] = useState([]);
  const normalized = String(text || '').split(String.fromCharCode(13)).join('');
  const lines = normalized.split(String.fromCharCode(10));
  const blocks = [];
  let paragraph = [];
  let list = null;
  let exerciseCard = null;
  const appendBlock = (node) => { if (exerciseCard) exerciseCard.children.push(node); else blocks.push(node); };
  const flushExerciseCard = () => {
    if (!exerciseCard) return;
    const id = `exercise-${blocks.length}`;
    const isDone = completed.includes(id);
    const isOpen = expanded.includes(id);
    blocks.push(h('section', { key: id, className: `msml-ai-exercise-card${isDone ? ' is-complete' : ''}` }, [
      h('div', { key: 'head', className: 'msml-ai-exercise-card-head' }, [
        h('div', { key: 'title-wrap' }, [h('div', { key: 'eyebrow', className: 'msml-ai-exercise-kicker' }, 'EJERCICIO'), h('h3', { key: 'title' }, renderInlineMarkdown(exerciseCard.title, `exercise-title-${blocks.length}`))]),
        h('span', { key: 'state', className: 'msml-ai-exercise-state' }, isDone ? 'COMPLETADO' : 'PENDIENTE'),
      ]),
      h('button', { key: 'details', type: 'button', className: 'msml-ai-exercise-details', 'aria-expanded': isOpen, onClick: () => setExpanded(old => isOpen ? old.filter(x => x !== id) : [...old, id]) }, isOpen ? 'Ocultar instrucciones −' : 'Ver instrucciones +'),
      isOpen && h('div', { key: 'body', className: 'msml-ai-exercise-body' }, exerciseCard.children),
      h('button', { key: 'done', type: 'button', className: 'msml-ai-exercise-done', onClick: () => setCompleted(old => isDone ? old.filter(x => x !== id) : [...old, id]) }, isDone ? '✓ Hecho · Desmarcar' : 'Marcar como completado'),
    ]));
    exerciseCard = null;
  };
  const flushParagraph = () => {
    if (!paragraph.length) return;
    const key = `p-${blocks.length}-${exerciseCard?.children.length || 0}`;
    appendBlock(h('p', { key }, paragraph.flatMap((line, i) => i ? [h('br', { key: `br-${i}` }), ...renderInlineMarkdown(line, `${key}-${i}`)] : renderInlineMarkdown(line, `${key}-${i}`))));
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    const key = `list-${blocks.length}-${exerciseCard?.children.length || 0}`;
    appendBlock(h(list.type, { key }, list.items.map((item, i) => h('li', { key: i }, renderInlineMarkdown(item, `${key}-${i}`)))));
    list = null;
  };
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) { flushParagraph(); flushList(); return; }
    if (line === '---' || line === '***' || line === '___') { flushParagraph(); flushList(); appendBlock(h('hr', { key: `hr-${index}` })); return; }
    let headingLevel = 0;
    while (headingLevel < line.length && headingLevel < 4 && line[headingLevel] === '#') headingLevel++;
    if (headingLevel && line[headingLevel] === ' ') {
      flushParagraph(); flushList();
      const headingText = line.slice(headingLevel + 1).trim();
      if (headingLevel === 2 && /^EJERCICIO\s*:/i.test(headingText)) {
        flushExerciseCard();
        exerciseCard = { title: headingText.replace(/^EJERCICIO\s*:\s*/i, ''), children: [] };
      } else {
        if (headingLevel === 2) flushExerciseCard();
        appendBlock(h(`h${headingLevel}`, { key: `h-${index}` }, renderInlineMarkdown(headingText, `h-${index}`)));
      }
      return;
    }
    const isBullet = line.startsWith('- ') || line.startsWith('* ') || line.startsWith('+ ');
    const numberEnd = line.indexOf('. ');
    const isNumbered = numberEnd > 0 && numberEnd < 4 && line.slice(0, numberEnd).split('').every(char => char >= '0' && char <= '9');
    if (isBullet || isNumbered) {
      flushParagraph();
      const type = isNumbered ? 'ol' : 'ul';
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push(line.slice(isNumbered ? numberEnd + 2 : 2));
      return;
    }
    flushList();
    paragraph.push(raw);
  });
  flushParagraph(); flushList(); flushExerciseCard();
  const total = blocks.filter(node => node?.props?.className?.includes('msml-ai-exercise-card')).length;
  return h('div', { className: 'msml-ai-richtext' }, [
    total > 0 && h('div', { key: 'progress', className: 'msml-ai-session-progress' }, [
      h('div', { key: 'copy' }, [h('strong', { key: 'label' }, 'Tu sesión'), h('span', { key: 'count' }, `${completed.length} de ${total} ejercicios completados`)]),
      h('div', { key: 'track', className: 'msml-ai-session-track' }, h('span', { style: { width: `${Math.min(100, completed.length / total * 100)}%` } })),
    ]),
    ...blocks,
  ]);
}

function CoachVisualDemo({ text }) {
  const available = VISUAL_TECHNIQUES.filter(item => item.pattern.test(String(text || ''))).slice(0, 4);
  const [selected, setSelected] = useState(available[0]?.id || 'guard');
  if (!available.length) return null;
  const current = available.find(item => item.id === selected) || available[0];
  return <section className="msml-ai-visual-demo" aria-label="Demostración visual interactiva">
    <div className="msml-ai-visual-head"><div><span>DEMOSTRACIÓN VISUAL</span><strong>{current.label}</strong></div><span>LAB 3D INTERACTIVO</span></div>
    {available.length > 1 && <div className="msml-ai-visual-tabs">{available.map(item => <button type="button" key={item.id} className={item.id===current.id?'is-active':''} onClick={()=>setSelected(item.id)}>{item.label}</button>)}</div>}
    <iframe title={`Demostración 3D: ${current.label}`} src={`/guardia-3d.html?embed=1&move=${current.id === 'lowkick' ? 'low-kick' : current.id === 'middlekick' ? 'middle-kick' : current.id}`} loading="lazy" allow="fullscreen" scrolling="no" />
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
  const [progress,setProgress] = useState('');
  const endRef = useRef(null);
  useEffect(() => { let live=true; getStudentCoach().then(data => { if(!live)return; if(data.profile)setProfile({...initialProfile(client),...data.profile}); setMessages(data.messages || []); setStatus('ready'); }).catch(() => { if(live){setStatus('ready');setError('No se pudo recuperar la conversación anterior. Puedes iniciar una nueva.');} }); return () => {live=false}; }, []);
  useEffect(() => { endRef.current?.scrollIntoView({behavior:'smooth',block:'end'}); }, [messages,busy]);
  useEffect(() => { if(!busy) return; const stages=['Estoy revisando tu perfil y el contexto de la conversación…','Estoy organizando la sesión y sus ejercicios…','Estoy comprobando que la propuesta encaje con tu objetivo…']; let i=0; const id=window.setInterval(()=>{i=(i+1)%stages.length;setProgress(stages[i]);},4500); return ()=>window.clearInterval(id); },[busy]);
  const send = async (value = draft) => {
    const message = String(value || '').trim(); if(!message || busy)return;
    setBusy(true);setError('');setDraft('');
    const sentAt = new Date().toISOString();
    setMessages(old => [...old,{role:'user',text:message,at:sentAt},{role:'assistant',text:'',at:sentAt,streaming:true}]);
    setProgress('Estoy revisando tu perfil y preparando la respuesta…');
    try {
      const result=await sendStudentCoachMessage({message,profile},{onChunk:(chunk)=>setMessages(old=>old.map((m,i)=>i===old.length-1 && m.role==='assistant' ? {...m,text:m.text+chunk,streaming:true} : m))});
      setMessages(result.messages || []);setProfile(result.profile || profile);
    } catch(e) {
      setMessages(old=>old.filter(m=>!(m.role==='assistant' && m.streaming)));
      setError(e?.message==='coach-timeout' || e?.code==='coach-timeout' ? 'La respuesta está tardando demasiado. Tu mensaje sigue en la conversación; vuelve a intentarlo.' : e?.message==='gemini-not-configured' ? 'El motor de IA no está configurado todavía en el servidor.' : 'No se ha podido completar la respuesta. Tu mensaje sigue en la conversación; inténtalo de nuevo.');
    } finally {setBusy(false);setProgress('');}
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
        <label>Estado de hoy<select value={profile.readiness || 'Normal'} onChange={e=>update('readiness',e.target.value)}><option>Con energía</option><option>Normal</option><option>Cansado</option><option>Con poca energía</option></select></label>
        <label>¿Tienes dolor o molestias hoy?<select value={profile.painToday || 'No'} onChange={e=>update('painToday',e.target.value)}><option>No</option><option>Sí</option><option>No estoy seguro</option></select></label>
        <label className="msml-ai-wide">Limitaciones o molestias que quieras indicar<input value={profile.constraints} onChange={e=>update('constraints',e.target.value)} maxLength={300}/></label>
        <p className="msml-ai-profile-note">No necesitas rellenar informes ni subir vídeos. Con este perfil el entrenador ya puede crear tus sesiones.</p>
      </div>}
    </div>
    <div className="msml-ai-chat" aria-live="polite">
      <div className="msml-ai-chat-head"><div><span className="msml-learn__eyebrow">ENTRENADOR IA</span><strong>¿En qué vamos a trabajar?</strong></div><span className="msml-ai-online"><i/> ACTIVO</span></div>
      <div className="msml-ai-messages">
        {status==='loading' && <p className="msml-learn__state">Recuperando tu entrenador…</p>}
        {!messages.length && status==='ready' && <div className="msml-ai-welcome"><span className="msml-learn__ai-mark">AI</span><h3>Vamos a entrenar.</h3><p>Puedo prepararte una sesión completa, diseñar un ciclo de mejora, enseñarte combinaciones y explicarte cómo trabajar cada detalle.</p><div className="msml-ai-starters">{starters.map(item=><button type="button" key={item} onClick={()=>send(item)} disabled={busy}>{item}</button>)}</div></div>}
        {messages.map((m,i)=><article className={`msml-ai-message ${m.role==='user'?'is-user':'is-coach'}`} key={`${m.at||i}-${i}`}><span>{m.role==='user'?'TÚ':'ENTRENADOR IA'}</span><div className="msml-ai-message-content"><CoachMessageContent text={m.text}/></div>{m.role!=='user' && <CoachVisualDemo text={m.text}/>}</article>)}
        {busy && <div className="msml-ai-message is-coach"><span>ENTRENADOR IA</span><div className="msml-ai-thinking">{progress || 'Preparando tu entrenamiento…'}</div></div>}
        <div ref={endRef}/>
      </div>
      {error && <p className="msml-learn__error" role="status">{error}</p>}
      <form className="msml-ai-composer" onSubmit={e=>{e.preventDefault();send();}}><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Pregúntame qué entrenar, cómo ejecutar un ejercicio o cómo mejorar…" rows={2} maxLength={4000} disabled={busy}/><button type="submit" disabled={busy||!draft.trim()}>{busy?'…':'Enviar ↑'}</button></form>
      <p className="msml-ai-disclaimer">El entrenador genera propuestas de entrenamiento. No puede evaluar tu técnica real sin observarla ni sustituye la supervisión presencial.</p>
    </div>
    <a className="msml-learn__academy-link" href="/academia">Consultar biblioteca de fundamentos (opcional) ↗</a>
  </section>;
}
