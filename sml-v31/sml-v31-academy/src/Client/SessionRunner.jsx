import { useMemo, useState } from 'react';
import { generateStudentSession, saveStudentSessionLog } from './clientApi.js';

const MATERIAL_OPTIONS = [
  ['ninguno', 'Sin material'], ['saco', 'Saco'], ['manoplas', 'Manoplas'], ['paos', 'Paos'], ['companero', 'Compañero'],
];
const PHASE_NAMES = { calentamiento: 'Preparación', tecnica: 'Técnica', round: 'Aplicación', fisica: 'Trabajo físico', 'vuelta-calma': 'Recuperación' };
const SPORT_OPTIONS = [['muay-thai','Muay Thai'],['boxeo','Boxeo'],['k1','Kickboxing / K1']];
const LEVEL_OPTIONS = [['inicial','Inicial'],['intermedio','Intermedio'],['avanzado','Avanzado']];
const GOAL_OPTIONS = [['tecnica','Técnica'],['potencia','Potencia'],['velocidad','Velocidad'],['resistencia','Resistencia'],['coordinacion','Coordinación']];
const formatTime = (seconds = 0) => `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} s` : ''}`;

export default function SessionRunner({ client = {} }) {
  const [sport, setSport] = useState(({ 'Muay Thai':'muay-thai', Boxeo:'boxeo', K1:'k1' })[client.disciplina] || 'muay-thai');
  const [level, setLevel] = useState(({ Principiante:'inicial', Intermedio:'intermedio', Avanzado:'avanzado' })[client.nivel] || 'inicial');
  const [goal, setGoal] = useState('tecnica');
  const [minutes, setMinutes] = useState('45');
  const [materials, setMaterials] = useState(['ninguno']);
  const [hasPartner, setHasPartner] = useState(false);
  const [supervised, setSupervised] = useState(false);
  const [limitations, setLimitations] = useState('');
  const [session, setSession] = useState(null);
  const [completed, setCompleted] = useState([]);
  const [rpe, setRpe] = useState('5');
  const [pain, setPain] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const selectedMaterials = useMemo(() => materials.includes('ninguno') ? ['ninguno'] : materials, [materials]);

  const toggleMaterial = (value) => setMaterials((old) => {
    if (value === 'ninguno') return ['ninguno'];
    const next = old.filter((x) => x !== 'ninguno');
    return next.includes(value) ? next.filter((x) => x !== value) : [...next, value];
  });
  const createSession = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage(''); setSaved(false); setSession(null); setCompleted([]);
    try {
      const result = await generateStudentSession({ sport, level, goal, minutes: Number(minutes), materials: selectedMaterials, hasPartner, supervised, limitations, useAi: true });
      if (result.status !== 'ok' || !result.session?.blocks?.length) { setMessage(result.message || 'No se ha podido preparar una sesión con esos datos.'); return; }
      setSession(result.session); setRpe(String(Math.min(8, result.session.blocks.reduce((sum, block) => sum + block.rpe, 0) / result.session.blocks.length).toFixed(0)));
      setMessage(result.session.source === 'ai' ? 'Propuesta generada y validada contra la biblioteca de ejercicios.' : 'Sesión preparada con las reglas de la biblioteca de ejercicios.');
    } catch (e) { setError(e?.code === 'health' ? 'Con los síntomas indicados no se debe generar una sesión.' : 'No se ha podido generar la sesión. Comprueba tu conexión e inténtalo de nuevo.'); }
    finally { setBusy(false); }
  };
  const toggleCompleted = (id) => setCompleted((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const finishSession = async (event) => {
    event.preventDefault(); if (!session || saved) return; setBusy(true); setError('');
    try {
      await saveStudentSessionLog({ exerciseIds: session.blocks.filter((b) => completed.includes(b.exerciseId)).map((b) => b.exerciseId), rpe: Number(rpe), completed: session.blocks.length ? completed.length / session.blocks.length : 0, pain, minutes: session.totalMinutes, note });
      setSaved(true); setMessage('Entrenamiento registrado. Estos datos podrán ayudar a adaptar las próximas sesiones.');
    } catch { setError('No se ha podido guardar el entrenamiento. Vuelve a intentarlo.'); }
    finally { setBusy(false); }
  };

  return <section className="msml-session-runner" aria-labelledby="msml-session-title">
    <header className="msml-session-head"><div><p className="msml-learn__eyebrow">MI SML · SESIÓN DE ENTRENAMIENTO</p><h3 id="msml-session-title">Prepara tu sesión</h3><p>La propuesta se construye con ejercicios de la biblioteca y se adapta al material que declares.</p></div><span className="msml-session-mark">01 / TRAIN</span></header>
    {!session && <form className="msml-session-form" onSubmit={createSession}>
      <div className="msml-session-fields">
        <label>Disciplina<select value={sport} onChange={(e) => setSport(e.target.value)}>{SPORT_OPTIONS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Nivel<select value={level} onChange={(e) => setLevel(e.target.value)}>{LEVEL_OPTIONS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Objetivo<select value={goal} onChange={(e) => setGoal(e.target.value)}>{GOAL_OPTIONS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Duración<select value={minutes} onChange={(e) => setMinutes(e.target.value)}>{[30,45,60,75,90].map((v) => <option key={v} value={v}>{v} minutos</option>)}</select></label>
      </div>
      <fieldset><legend>¿Qué material tienes disponible hoy?</legend><p className="msml-session-hint">No damos por hecho que tengas ningún material. Marca solo lo que vayas a utilizar.</p><div className="msml-session-materials">{MATERIAL_OPTIONS.map(([value,label]) => <label key={value} className={materials.includes(value) ? 'is-selected' : ''}><input type="checkbox" checked={materials.includes(value)} onChange={() => toggleMaterial(value)}/><span>{label}</span></label>)}</div></fieldset>
      <div className="msml-session-checks"><label><input type="checkbox" checked={hasPartner} onChange={(e) => setHasPartner(e.target.checked)}/> Tengo compañero</label><label><input type="checkbox" checked={supervised} onChange={(e) => setSupervised(e.target.checked)}/> Hay entrenador supervisando</label></div>
      <label className="msml-session-full">Limitaciones, molestias o información importante<textarea value={limitations} onChange={(e) => setLimitations(e.target.value)} rows={2} maxLength={300} placeholder="Indica aquí cualquier limitación. Si no hay ninguna, déjalo vacío."/></label>
      <button className="msml-session-primary" type="submit" disabled={busy}>{busy ? 'Preparando…' : 'Generar mi sesión'}</button>
    </form>}
    {message && <p className="msml-session-message" role="status">{message}</p>}
    {error && <p className="msml-learn__error" role="alert">{error}</p>}
    {session && <div className="msml-session-plan">
      <div className="msml-session-summary"><div><span>PROPUESTA DE ENTRENAMIENTO</span><h4>{session.title || 'Tu sesión de hoy'}</h4><p>{SPORT_OPTIONS.find(([v]) => v === session.sport)?.[1] || session.sport} · {LEVEL_OPTIONS.find(([v]) => v === session.level)?.[1] || session.level} · {session.totalMinutes} min aprox.</p></div><strong>{session.blocks.length} bloques</strong></div>
      {session.notes?.length > 0 && <ul className="msml-session-notes">{session.notes.map((item,i) => <li key={i}>{item}</li>)}</ul>}
      {session.blocks.map((block,index) => <article className={`msml-session-block ${completed.includes(block.exerciseId) ? 'is-done' : ''}`} key={`${block.exerciseId}-${index}`}>
        <div className="msml-session-block-top"><span>{String(index+1).padStart(2,'0')} · {PHASE_NAMES[block.phase] || block.phase}</span><label><input type="checkbox" checked={completed.includes(block.exerciseId)} onChange={() => toggleCompleted(block.exerciseId)}/> Hecho</label></div>
        <h4>{block.title}</h4><p className="msml-session-objective">{block.objective}</p>
        <div className="msml-session-dose"><span>{block.rounds} {block.rounds === 1 ? 'serie' : 'series'}</span><span>{formatTime(block.workSec)} por serie</span>{block.restSec > 0 && <span>{block.restSec}s descanso</span>}<span>RPE {block.rpe}/10</span></div>
        {Array.isArray(block.structure) && block.structure.length > 0 && <div className="msml-session-instructions"><strong>Qué hacer</strong><ol>{block.structure.map((step,i) => <li key={i}>{typeof step === 'string' ? step : step.text || step.label || `${step.sec || ''} ${step.description || ''}`}</li>)}</ol></div>}
        {block.instructions && <p className="msml-session-coach-note"><strong>Clave técnica:</strong> {block.instructions}</p>}
        {block.focus && <p className="msml-session-focus"><strong>Comprueba esto:</strong> {block.focus}</p>}
        {block.commonErrors?.length > 0 && <details><summary>Errores que debes evitar</summary><ul>{block.commonErrors.map((item,i) => <li key={i}>{item}</li>)}</ul></details>}
        {block.expectedFeel && <details><summary>Qué deberías notar</summary><p>{block.expectedFeel}</p></details>}
        <details><summary>Cómo adaptar el ejercicio</summary><p><strong>Más fácil:</strong> {block.easier}</p><p><strong>Más difícil:</strong> {block.harder}</p></details>
        {block.video && <a href={block.video} target="_blank" rel="noreferrer">Ver demostración ↗</a>}
        {block.needsPartner && <p className="msml-session-warning">Este bloque necesita compañero.</p>}{block.supervision === 'obligatoria' && <p className="msml-session-warning">Requiere supervisión del entrenador.</p>}
      </article>)}
      <form className="msml-session-finish" onSubmit={finishSession}><h4>Cierra tu entrenamiento</h4><label>Esfuerzo percibido (RPE): <strong>{rpe}/10</strong><input type="range" min="1" max="10" value={rpe} onChange={(e) => setRpe(e.target.value)}/></label><label className="msml-session-pain"><input type="checkbox" checked={pain} onChange={(e) => setPain(e.target.checked)}/> He sentido dolor o molestias</label><label>¿Cómo te has encontrado?<textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Qué te ha costado, qué ha salido bien o qué quieres mejorar…"/></label><button className="msml-session-primary" type="submit" disabled={busy || saved}>{saved ? 'Entrenamiento guardado' : busy ? 'Guardando…' : 'Guardar resultado'}</button><button className="msml-session-secondary" type="button" onClick={() => {setSession(null);setCompleted([]);setMessage('');setError('');}}>Preparar otra sesión</button></form>
      <p className="msml-session-disclaimer">Esta es una propuesta de práctica generada a partir de la biblioteca. No equivale a una revisión presencial de tu técnica. Detén la sesión si aparece dolor agudo, mareo u otro síntoma preocupante.</p>
    </div>}
  </section>;
}
