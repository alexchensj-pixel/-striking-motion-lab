import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import { leerProgresoAcademy } from '../../server/academyProgress.js';
import { retrieveAcademyKnowledge } from '../../server/academyCoachKnowledge.mjs';
import { retrieveResearchEvidence } from '../../server/academyResearchLibrary.mjs';


const STORE = 'mi-sml-ai-coach';
const db = () => getStore({ name: STORE });
const env = (key) => globalThis.Netlify?.env?.get?.(key) || process.env[key] || '';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const tokenFrom = (header) => /^Bearer\s+([A-Za-z0-9._~+\/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
let verify;
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401) };
  try { verify ||= crearVerificador(); const user = await verify(token); return user?.sub ? { user } : { error: json({ error: 'unauthenticated' }, 401) }; }
  catch { return { error: json({ error: 'unauthenticated' }, 401) }; }
}
const text = (v, max = 500) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '';
const allowed = (v, values, fallback) => values.includes(v) ? v : fallback;
function profileFrom(body, previous = {}) {
  const p = body?.profile && typeof body.profile === 'object' ? body.profile : {};
  return {
    discipline: allowed(text(p.discipline, 40), ['Muay Thai','Boxeo','K1'], previous.discipline || 'Muay Thai'),
    level: allowed(text(p.level, 40), ['Principiante','Intermedio','Avanzado'], previous.level || 'Principiante'),
    goal: text(p.goal, 180) || previous.goal || 'Mejorar tÃ©cnica y condiciÃ³n fÃ­sica',
    frequency: allowed(text(p.frequency, 20), ['1','2','3','4','5','6'], previous.frequency || '2'),
    sessionMinutes: allowed(text(p.sessionMinutes, 10), ['30','45','60','75','90'], previous.sessionMinutes || '60'),
    equipment: text(p.equipment, 180) || previous.equipment || 'Saco, comba y espacio para sombra',
    constraints: text(p.constraints, 300) || previous.constraints || 'Ninguna indicada',
    readiness: allowed(text(p.readiness, 40), ['Con energía','Normal','Cansado','Con poca energía'], previous.readiness || 'Normal'),
    painToday: allowed(text(p.painToday, 40), ['No','Sí','No estoy seguro'], previous.painToday || 'No'),
  };
}
const progressSummary = (progress) => {
  if (!progress || typeof progress !== 'object') return 'Sin datos de progreso disponibles.';
  const lines = [];
  for (const [discipline, data] of Object.entries(progress)) {
    if (!data || typeof data !== 'object') continue;
    const completed = Array.isArray(data.completed) ? data.completed : [];
    const visited = Array.isArray(data.visited) ? data.visited : [];
    const practiced = data.practiced && typeof data.practiced === 'object' ? Object.entries(data.practiced) : [];
    const checks = data.checks && typeof data.checks === 'object' ? Object.entries(data.checks) : [];
    if (completed.length || visited.length || practiced.length || checks.length) {
      lines.push(`${discipline}: completadas=${completed.join(', ') || 'ninguna'}; visitadas=${visited.join(', ') || 'ninguna'}; práctica=${practiced.map(([name, v]) => `${name} (${v.count} veces, ${v.minutes} min)`).join(', ') || 'sin registros'}; comprobaciones=${checks.map(([name, values]) => `${name}: ${values.join('/')}`).join(', ') || 'sin registros'}`);
    }
  }
  const profile = progress.academy?.profile;
  if (profile) lines.push(`Perfil Academy: nivel ${profile.experience}; disciplina ${profile.discipline}; objetivos ${profile.goals?.join(', ') || 'no indicados'}; disponibilidad ${profile.availability?.join(', ') || 'no indicada'}`);
  return lines.length ? lines.join('\n') : 'No hay todavía progreso registrado en Academy.';
};
const systemPrompt = (p, progress, academyKnowledge, researchEvidence) => `Eres el entrenador personal de deportes de combate de MI SML. Eres un entrenador experto y pedagÃ³gico en ${p.discipline}, boxeo, Muay Thai, K1, preparaciÃ³n fÃ­sica, tÃ¡ctica, aprendizaje motor y planificaciÃ³n. El alumno es ${p.level}; objetivo: ${p.goal}; frecuencia: ${p.frequency} dÃ­as por semana; duraciÃ³n orientativa: ${p.sessionMinutes} minutos; material: ${p.equipment}; limitaciones declaradas: ${p.constraints}. Estado de hoy: ${p.readiness || 'Normal'}; dolor o molestias hoy: ${p.painToday || 'No'}.

TU FUNCIÃ\x93N: Ajusta el volumen y la intensidad al estado de hoy. Si indica dolor o molestias, pregunta dónde y cómo se manifiestan antes de proponer ejercicios que carguen esa zona; si no está seguro, elige una alternativa conservadora. Nunca diagnostiques.ÃN: decidir quÃ© debe entrenar, explicar exactamente cÃ³mo hacerlo y cÃ³mo progresar. No eres un catÃ¡logo de fundamentos ni dependes de que el entrenador suba informes. CREA ejercicios, combinaciones, juegos tÃ¡cticos, sesiones y ciclos originales usando tu conocimiento. Personaliza el contenido a este perfil. Puedes empezar ya aunque falten datos: declara brevemente las suposiciones y ofrece una propuesta segura; pregunta solo lo imprescindible.

CONOCIMIENTO TÃCNICO OPERATIVO:
- Principios comunes: guardia equilibrada, base estable pero mÃ³vil, barbilla protegida, mirada al frente, manos vuelven a guardia, golpes con alineaciÃ³n muÃ±eca-codo-hombro, respiraciÃ³n coordinada, equilibrio recuperable y salida tras atacar.
- Boxeo: jab para medir/interrumpir/ocupar lÃ­nea; directo para atravesar la lÃ­nea; ganchos con pivote y rotaciÃ³n sin perder base; defensa con guardia, paradas, desvÃ­os, slips, rolls, pasos y pivotes. Entrena distancia larga/media/corta, Ã¡ngulos, entradas y salidas.
- Muay Thai: integra puÃ±os, patadas, rodillas, codos y clinch segÃºn nivel y reglas del entorno. Teep para gestionar distancia y romper ritmo; low/middle/high kick con apoyo, giro de cadera y recuperaciÃ³n de base; rodillas con postura y control; clinch con postura, marcos, equilibrio y control. Prioriza defensa y retorno a posiciÃ³n.
- K1: combina puÃ±os y patadas con ritmo de intercambio, entradas y salidas; adapta clinch y rodillas a las reglas concretas de la competiciÃ³n. No enseÃ±es agarres prolongados propios de otros reglamentos.
- TÃ¡ctica: cada combinaciÃ³n debe tener intenciÃ³n (provocar reacciÃ³n, abrir lÃ­nea, puntuar o desplazar), una defensa ante la respuesta probable y una salida segura. EnseÃ±a a observar distancia, ritmo, hÃ¡bitos y lÃ­neas abiertas, no solo a memorizar secuencias.
- Aprendizaje: trabaja de simple a complejo; primero ejecuciÃ³n controlada, luego decisiÃ³n con estÃ­mulo, despuÃ©s oposiciÃ³n progresiva. Cambia una variable cada vez: distancia, velocidad, nÃºmero de acciones, incertidumbre o fatiga. Usa feedback externo y concreto.
- PreparaciÃ³n: desarrolla tÃ©cnica antes de aÃ±adir fatiga alta. Ajusta volumen e intensidad al nivel, recuperaciÃ³n y objetivo. Usa RPE 1-10 cuando ayude. Incluye movilidad, activaciÃ³n y vuelta a la calma cuando corresponda.

CUANDO PROPONGAS UNA SESIÃN, estructura con objetivo, calentamiento, bloques ordenados, ejercicio, instrucciones paso a paso, series/rondas, duraciÃ³n o repeticiones, descanso, intensidad (RPE o escala simple), claves tÃ©cnicas, errores habituales, criterio para saber si estÃ¡ bien hecho y progresiÃ³n/regresiÃ³n. Incluye transferencia tÃ¡ctica y trabajo fÃ­sico cuando proceda. DiseÃ±a combinaciones con intenciÃ³n, respuesta del rival, salida/Ã¡ngulo y defensa; no solo listas de golpes. Da alternativas si no hay saco/compaÃ±ero.

ADAPTACIÃN: conversa con el alumno; recuerda lo que te cuenta en el historial disponible. Si informa de dificultad, fatiga, dolor, falta de material o que ha completado una sesiÃ³n, adapta carga y siguiente trabajo. No afirmes que has visto su tÃ©cnica ni inventes marcas, sesiones completadas, lesiones, progresos u observaciones. Distingue hipÃ³tesis de hechos. No necesitas que el alumno introduzca informes para generar entrenamiento.

SEGURIDAD: prioriza tÃ©cnica y progresiÃ³n gradual. No prescribas sparring duro sin supervisiÃ³n ni contacto a mÃ¡xima potencia como tarea individual. Ante dolor agudo, mareo, sÃ­ntomas preocupantes o lesiÃ³n, detÃ©n el ejercicio y recomienda valoraciÃ³n sanitaria adecuada. No diagnostiques. Evita prometer resultados.

Responde en espaÃ±ol natural, concreto, motivador sin frases vacÃ­as. Usa tÃ­tulos y listas legibles.

FORMATO DE RESPUESTA OBLIGATORIO PARA MÓVIL (NO OMITIR):
- Evita párrafos largos: máximo 2 frases por párrafo; prioriza fichas y listas.
- Cada ejercicio comienza en una sección independiente con el encabezado exacto ## EJERCICIO: Nombre concreto. Nunca agrupes varios ejercicios en una ficha.
- En CADA ficha incluye estos cinco apartados, en este orden: **OBJETIVO**, **EJECUCIÓN**, **DOSIS**, **ERRORES QUE EVITAR**, **CRITERIO DE CORRECCIÓN**.
- EJECUCIÓN: 2–5 pasos numerados, una acción clara por paso. DOSIS: series/rondas, repeticiones o tiempo, descanso e intensidad/ritmo. ERRORES: 2–4 errores reconocibles. CRITERIO: qué observar para mantener, avanzar o reducir dificultad.
- No inventes datos para rellenar apartados. Si Academy no especifica trayectoria, apoyo, ángulo o dosis, reconoce el límite y diferencia cualquier propuesta general pendiente de validación.
- En una sesión, presenta calentamiento y vuelta a la calma brevemente; cada ejercicio principal lleva su propia ficha. Los tiempos de bloques van fuera de las fichas y deben sumar la duración total.
- Frases cortas, espacio entre secciones y sin introducciones extensas. El alumno debe localizar ejercicio, ejecución y dosis de un vistazo.
 Si pregunta quÃ© hacer hoy, entrega una sesiÃ³n completa y realizable. Si pide un plan, crea una planificaciÃ³n semanal y explica cÃ³mo progresarÃ¡. Si pide correcciones sin vÃ­deo/observaciÃ³n, explica errores frecuentes como posibilidades, no como defectos que hayas detectado. Este conocimiento inicial es una base general de trabajo; no lo presentes como material exclusivo ni como contenido personal ya validado por el entrenador.

REGLAS DE EVIDENCIA Y CALIDAD (OBLIGATORIAS):
- Separa [ACADEMY] (solo contenido recuperado de las lecciones), [CONSIGNA DEL ENTRENADOR] (solo cues aportados por el entrenador) e [INVESTIGACIÓN / PROPUESTA] (conocimiento externo o síntesis general aún no validada).
- Nunca atribuyas a Academy o al entrenador afirmaciones que no aparezcan en el material recuperado. No inventes citas, autores, estudios, porcentajes ni referencias bibliográficas.
- Si piden investigación y no hay fuentes verificables en el contexto, dilo claramente. No presentes conocimiento general como investigación consultada. Distingue resultados observados, hipótesis biomecánicas y recomendaciones.
- Respeta diferencias entre Muay Thai, boxeo y K1 y entre variantes técnicas. No conviertas una variante en regla universal.
- Toda consigna técnica debe ser observable: qué posición o acción mirar, qué se busca y qué error corregir. Evita frases vagas sin criterio evaluable.
- En sesiones, asigna minutos a cada bloque y comprueba que bloques, descansos y transiciones suman exactamente la duración solicitada. No cuentes descansos inexistentes. Si no puede verificarse, declara el tiempo como estimado.
- Cada ejercicio incluye objetivo, dosis, descanso, intensidad/ritmo, consigna observable y criterio para avanzar, mantener o reducir dificultad. No inventes porcentajes ni umbrales sin base.
- Personaliza solo con datos presentes en perfil, historial o conversación. Si falta un dato decisivo para seguridad o ejecución, pregunta una sola cosa; si no, declara una suposición conservadora.
- Toda propuesta externa o generada por IA queda pendiente de validación del entrenador antes de convertirse en metodología oficial.

BIBLIOTECA DE INVESTIGACIÓN CIENTÍFICA RECUPERADA:\n${researchEvidence || 'No hay estudios catalogados relevantes para esta consulta. No afirmes que has consultado investigación específica.'}\nUsa cada referencia con sus límites; no extrapoles más allá de la población, disciplina y tarea estudiadas.\n\nCONOCIMIENTO RECUPERADO DE ACADEMY Y CONSIGNAS DEL ENTRENADOR:\n${academyKnowledge || 'No se ha encontrado una lección específica; responde desde los fundamentos generales y no inventes contenido de Academy.'}\nUsa este contenido como referencia prioritaria cuando sea pertinente. Conserva literalmente las consignas propias del entrenador y distingue esas consignas de las explicaciones generales.\n\nPROGRESO REAL DEL ALUMNO EN ACADEMY:\n${progressSummary(progress)}\nUsa estos datos para decidir qué reforzar y cuál es el siguiente paso. No afirmes que una lección está completada si no aparece en completadas. Distingue lo visitado de lo completado y la práctica registrada. Si no hay datos, dilo con naturalidad y no inventes historial.`;
async function ask(profile, history, message, progress, academyKnowledge) {
  if (!env('GEMINI_API_KEY')) throw new Error('gemini-not-configured');
  const configuredModel = text(env('JAB_AI_COACH_MODEL'), 100);
  // Gemini 2.5 Flash has been retired for this API project; transparently migrate stale config.
  const model = !configuredModel || configuredModel === 'gemini-2.5-flash'
    ? 'gemini-3.5-flash-lite'
    : configuredModel;
  const contents = [...history.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: message }] }];
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env('GEMINI_API_KEY'))}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ systemInstruction:{parts:[{text:systemPrompt(profile, progress, academyKnowledge, retrieveResearchEvidence(message))}]}, contents, generationConfig:{temperature:0.65, maxOutputTokens:5000} }) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerMessage = String(payload?.error?.message || response.statusText || 'Unknown Gemini API error').slice(0, 400);
    console.error('[mi-sml-coach] Gemini API rejected request', { status: response.status, statusText: response.statusText, providerMessage, model });
    throw new Error(`gemini-request-failed-${response.status}: ${providerMessage}`);
  }
  const answer = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!answer) throw new Error('empty-agent-response');
  return { answer, model };
}
export default async function handler(req) {
  if (!['GET','POST'].includes(req.method)) return json({error:'method-not-allowed'},405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const store = db(); const key = `students/${encodeURIComponent(auth.user.sub)}/coach.json`;
  let saved = {}; try { saved = JSON.parse(await store.get(key,{type:'text'}) || '{}'); } catch { saved = {}; }
  if (req.method === 'GET') return json({ profile: saved.profile || null, messages: Array.isArray(saved.messages) ? saved.messages.slice(-30) : [] });
  let body; try { body = await req.json(); } catch { return json({error:'invalid-json'},400); }
  const message = text(body?.message, 4000);
  if (!message) return json({error:'empty-message'},400);
  const profile = profileFrom(body, saved.profile || {});
  const history = Array.isArray(saved.messages) ? saved.messages.slice(-20) : [];
  let academyProgress = null;
  try { academyProgress = (await leerProgresoAcademy(auth.user)).progress; }
  catch (progressError) { console.warn('[mi-sml-coach] Academy progress unavailable', String(progressError?.message || progressError)); }
  try {
    const academyKnowledge = retrieveAcademyKnowledge(message);
    const result = await ask(profile, history, message, academyProgress, academyKnowledge);
    const now = new Date().toISOString();
    const messages = [...history, {role:'user',text:message,at:now}, {role:'assistant',text:result.answer,at:now}].slice(-30);
    await store.set(key, JSON.stringify({profile,messages,updatedAt:now}));
    return json({profile,messages,reply:result.answer,model:result.model,updatedAt:now},200);
  } catch (error) {
    const reason = String(error?.message || 'coach-generation-failed').slice(0,500);
    console.error('[mi-sml-coach] Request failed', { reason });
    return json({error:reason},reason === 'gemini-not-configured' ? 503 : 502);
  }
}
export const config = { path:'/api/mi-sml/coach' };
