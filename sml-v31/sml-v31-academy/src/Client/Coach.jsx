import { useEffect, useRef, useState } from 'react';
import { deleteStudentCoach, getStudentCoach, sendStudentCoachMessage } from './clientApi.js';
import Texto from './Texto.jsx';

// El entrenador IA: preguntas entre clases. La conversación y el perfil se guardan en la cuenta del alumno (netlify/functions/mi-sml-coach.mjs).
const IDEAS = ['¿Qué entreno hoy?', 'Prepárame la semana', '¿Cómo salgo después de pegar?', 'Quiero defender mejor'];
const PERFIL = { discipline: 'Muay Thai', level: 'Principiante', goal: 'Mejorar técnica, táctica y condición física', frequency: '2', sessionMinutes: '60', equipment: 'Espacio para sombra (sin material)', constraints: 'Ninguna indicada', readiness: 'Normal', painToday: 'No' };
// Los valores son los que acepta el servidor; a la derecha, cómo se leen.
const CAMPOS = [
  ['readiness', '¿Cómo estás hoy?', { 'Con energía': 'Con energía', Normal: 'Normal', Cansado: 'Con cansancio', 'Con poca energía': 'Con poca energía' }],
  ['painToday', '¿Te duele algo hoy?', { No: 'No', Sí: 'Sí', 'No estoy seguro': 'No lo tengo claro' }],
  ['discipline', 'Qué entrenas', { 'Muay Thai': 'Muay Thai', Boxeo: 'Boxeo', K1: 'K1' }],
  ['level', 'Nivel', { Principiante: 'Principiante', Intermedio: 'Intermedio', Avanzado: 'Avanzado' }],
  ['frequency', 'Días por semana', Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [n, n]))],
  ['sessionMinutes', 'Minutos por sesión', Object.fromEntries([30, 45, 60, 75, 90].map((n) => [n, `${n} min`]))],
  ['goal', 'Qué quieres mejorar', 180], ['equipment', 'Material que tienes', 180], ['constraints', 'Lesiones o limitaciones (si quieres decirlo)', 300],
];
const FALLO = {
  'coach-timeout': 'Está tardando demasiado. Tu pregunta sigue escrita: vuelve a enviarla.',
  'gemini-not-configured': 'El entrenador IA no está disponible ahora mismo.',
};

export default function Coach({ disciplina, nivel, abrir, alCaducar, ejemplo }) {
  const [perfil, setPerfil] = useState({ ...PERFIL, ...(['Muay Thai', 'Boxeo', 'K1'].includes(disciplina) && { discipline: disciplina }), ...({ Inicial: { level: 'Principiante' }, Intermedio: { level: nivel }, Avanzado: { level: nivel } })[nivel] });
  const [mensajes, setMensajes] = useState(ejemplo || []);
  const [listo, setListo] = useState(Boolean(ejemplo));
  const [todo, setTodo] = useState(false);
  const [escrito, setEscrito] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState('');
  const [borrando, setBorrando] = useState(false);
  const ultima = useRef(null);

  useEffect(() => {
    if (ejemplo) return undefined;
    let vivo = true;
    getStudentCoach().then((d) => { if (!vivo) return; if (d.profile) setPerfil((p) => ({ ...p, ...d.profile })); setMensajes(d.messages || []); })
      .catch((e) => { if (vivo && e?.code === 'unauthenticated') alCaducar?.(); }) // sin la conversación anterior se puede empezar otra
      .finally(() => { if (vivo) setListo(true); });
    return () => { vivo = false; };
  }, [ejemplo, alCaducar]);
  // Al enviar, la pregunta queda arriba y la respuesta se lee según llega. Al abrir la página no se mueve nada.
  useEffect(() => { if (ocupado) ultima.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [ocupado]);

  const enviar = async (pregunta = escrito) => {
    const message = pregunta.trim(); if (!message || ocupado || !listo) return;
    if (ejemplo) { setFallo('Esto es un ejemplo: aquí el entrenador IA no contesta.'); return; }
    const antes = mensajes; const at = new Date().toISOString();
    setOcupado(true); setFallo(''); setEscrito('');
    setMensajes([...antes, { role: 'user', text: message, at }, { role: 'assistant', text: '', at }]);
    try {
      const r = await sendStudentCoachMessage({ message, profile: perfil }, { onChunk: (trozo) => setMensajes((m) => [...m.slice(0, -1), { ...m.at(-1), text: m.at(-1).text + trozo }]) });
      setMensajes(r.messages || []); if (r.profile) setPerfil(r.profile);
    } catch (e) {
      if (e?.code === 'unauthenticated') { alCaducar?.(); return; }
      setMensajes(antes); setEscrito(message);
      setFallo(FALLO[e?.code] || 'No ha llegado la respuesta. Tu pregunta sigue escrita: vuelve a enviarla.');
    } finally { setOcupado(false); }
  };
  const borrar = async () => {
    setFallo('');
    try { if (!ejemplo) await deleteStudentCoach(); setMensajes([]); setTodo(false); } catch { setFallo('No se ha podido borrar. Inténtalo otra vez.'); }
    setBorrando(false);
  };
  const conTeclado = (e) => { if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer: fine)').matches) { e.preventDefault(); enviar(); } };
  const vistos = todo ? mensajes : mensajes.slice(-2);

  return <section className="ms-coach" id="entrenador-ia">
    <div className="ms-coach-intro">
      <h2>¿Una duda entre clases?</h2>
      <p>Pregúntale al entrenador IA. Te prepara una sesión, te explica un golpe o adapta lo que toca a cómo estás hoy.</p>
      <details className="ac-porque"><summary>Cómo estás hoy y tu perfil</summary><div className="ms-perfil">{CAMPOS.map(([clave, rotulo, valores]) => <label key={clave} className={typeof valores === 'number' ? 'es-ancho' : undefined}>{rotulo}{typeof valores === 'number'
        ? <input value={perfil[clave]} maxLength={valores} onChange={(e) => setPerfil({ ...perfil, [clave]: e.target.value })} />
        : <select value={perfil[clave]} onChange={(e) => setPerfil({ ...perfil, [clave]: e.target.value })}>{Object.entries(valores).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>}</label>)}
        {perfil.painToday !== 'No' && <p>Cuéntale dónde te duele y cómo. Si es fuerte o no se va, para y consulta a un profesional sanitario.</p>}</div></details>
    </div>
    <div className="ms-charla">
      {mensajes.length > 2 && <button type="button" className="ac-enlace" onClick={() => setTodo(!todo)}>{todo ? 'Ver solo lo último' : `Ver lo anterior (${mensajes.length - 2} mensajes)`}</button>}
      <div className="ms-mensajes" aria-live="polite" aria-busy={ocupado}>{vistos.map((m, i) => (m.role === 'user'
        ? <p key={`${m.at}-u${i}`} className="ms-pregunta" ref={i === vistos.length - 2 ? ultima : undefined}><span className="ac-oculto">Tú: </span>{m.text}</p>
        : <div key={`${m.at}-r${i}`} className="ms-respuesta">{m.text ? <Texto texto={m.text} id={m.at} abrir={abrir} llegando={ocupado && i === vistos.length - 1} /> : <p className="ms-pensando">Preparando la respuesta…</p>}</div>))}</div>
      {!mensajes.length && <div className="ms-ideas">{IDEAS.map((idea) => <button key={idea} type="button" disabled={!listo || ocupado} onClick={() => enviar(idea)}>{idea}</button>)}</div>}
      {fallo && <p className="ms-fallo" role="alert">{fallo}</p>}
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <textarea value={escrito} onChange={(e) => setEscrito(e.target.value)} onKeyDown={conTeclado} rows={2} maxLength={4000} disabled={ocupado} placeholder="Escribe tu pregunta" aria-label="Tu pregunta para el entrenador IA" />
        <button type="submit" className="ac-boton" disabled={ocupado || !listo || !escrito.trim()}>Enviar</button>
      </form>
      <p className="ms-letra">Es una IA: no te ha visto entrenar y puede equivocarse. Si algo te duele, para. Lo que escribes aquí y tu perfil se envían a Google para poder responderte. <a href="/privacidad">Privacidad</a></p>
      {mensajes.length > 0 && !ocupado && (borrando
        ? <p className="ms-letra">Se borran la conversación y tu perfil. <button type="button" onClick={borrar}>Sí, borrar</button> <button type="button" onClick={() => setBorrando(false)}>No</button></p>
        : <p className="ms-letra"><button type="button" onClick={() => setBorrando(true)}>Borrar la conversación</button></p>)}
    </div>
  </section>;
}
