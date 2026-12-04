// MI SML Academy · generador de sesiones.
// Las reglas viven en código, no solo en el prompt: la IA puede PROPONER una sesión, pero solo se acepta si pasa `validatePlan`.
// Si no hay IA, la propuesta es inválida o el servicio falla, se usa la sesión por reglas (`source: 'rules'`).
import { createHash } from 'node:crypto';
import { EXERCISES, LEVEL_RULES, getExercise } from './trainingLibrary.mjs';
import { GOALS, LEVELS, MATERIALS, PHASES, SPORTS, levelIndex } from './trainingTaxonomy.mjs';

export const MIN_MINUTES = 20;
export const MAX_MINUTES = 90;
const WARM_SEC = 300;
const COOL_SEC = 180;
const hash = (s) => createHash('sha256').update(String(s)).digest('hex');

// ───────── Salud y límites declarados ─────────
// stop: no se genera sesión. caution: sesión suave sin impacto, sin contacto y con esfuerzo limitado.
const NEGATION = /\b(sin|ninguna?|ning[uú]n|no (tengo|hay|presento|indicad[oa]s?))\b[^.,;]{0,30}/gi;
const STOP = /(dolor (agudo|intenso|fuerte)|dolor (en|del) (el )?pecho|desmay|mare[oa]s?|conmoci[oó]n|golpe en la cabeza|falta de aire|v[oó]mit|n[aá]usea|visi[oó]n borrosa)/i;
const CAUTION = /(dolor|lesi[oó]n|lesionad|operaci[oó]n|cirug[ií]a|embarazo|hernia|esguince|fractura|rotura|tendin|molestia|rodilla|hombro|espalda|mu[ñn]eca|tobillo|cadera|mareo|hipertens|card[ií]ac|coraz[oó]n|asma)/i;

export function assessLimitations(text) {
  const cleaned = String(text || '').toLowerCase().replace(NEGATION, ' ');
  if (STOP.test(cleaned)) return { level: 'stop', message: 'Con dolor agudo, mareo, dolor en el pecho, falta de aire o un golpe reciente en la cabeza no se debe entrenar: para y consulta a un profesional sanitario antes de continuar.' };
  if (CAUTION.test(cleaned)) return { level: 'caution', message: 'Has indicado una limitación o molestia: la sesión será suave, sin impacto ni contacto. Consulta con un profesional sanitario y con tu entrenador antes de aumentar la carga.' };
  return { level: 'none', message: '' };
}

// ───────── Adaptación según el diario de sesiones ─────────
// logs: [{ rpe: 1-10, completed: 0-1, pain: boolean }] del más antiguo al más reciente.
export function adaptFromLogs(logs = []) {
  const recent = (Array.isArray(logs) ? logs : []).slice(-3).filter((l) => l && typeof l === 'object');
  if (!recent.length) return { factor: 1, pain: false, note: 'Sin historial: se propone una carga estándar para tu nivel.' };
  if (recent[recent.length - 1].pain) return { factor: 0.7, pain: true, note: 'Registraste dolor en tu última sesión: se reduce la carga y conviene que lo revise un profesional.' };
  const avg = (key) => recent.reduce((s, l) => s + (Number(l[key]) || 0), 0) / recent.length;
  const rpe = avg('rpe'); const completed = recent.some((l) => l.completed === undefined) ? 1 : avg('completed');
  if (rpe >= 9 || completed < 0.6) return { factor: 0.8, pain: false, note: 'Tus últimas sesiones fueron muy duras o incompletas: se reduce el volumen para recuperar calidad.' };
  if (recent.length >= 2 && rpe <= 5 && completed >= 0.9) return { factor: 1.1, pain: false, note: 'Tus últimas sesiones fueron cómodas y completas: se añade un pequeño aumento de volumen.' };
  return { factor: 1, pain: false, note: 'Tus últimas sesiones fueron adecuadas: se mantiene la carga.' };
}

// ───────── Contexto normalizado ─────────
export function buildContext(input = {}) {
  const sport = SPORTS.includes(input.sport) ? input.sport : 'muay-thai';
  const level = LEVELS.includes(input.level) ? input.level : 'inicial';
  const rules = LEVEL_RULES[level];
  const requested = Number.isFinite(Number(input.minutes)) ? Math.round(Number(input.minutes)) : 45;
  const materials = new Set(['ninguno', ...(Array.isArray(input.materials) ? input.materials : []).filter((m) => MATERIALS.includes(m))]);
  const limitation = assessLimitations(input.limitations);
  const adaptation = adaptFromLogs(input.logs);
  const cautious = limitation.level === 'caution' || adaptation.pain;
  const doneExercises = new Set([...(Array.isArray(input.doneExercises) ? input.doneExercises : []), ...(Array.isArray(input.logs) ? input.logs.flatMap((l) => l?.exerciseIds || []) : [])]);
  return {
    sport, level, goal: GOALS.includes(input.goal) ? input.goal : 'tecnica',
    requestedMinutes: requested, minutes: Math.min(Math.max(requested, MIN_MINUTES), rules.maxMinutes),
    materials, hasPartner: Boolean(input.hasPartner) || materials.has('companero'), supervised: Boolean(input.supervised),
    completedLessons: Array.isArray(input.completedLessons) ? new Set(input.completedLessons) : null,
    doneExercises, recent: new Set(Array.isArray(input.recentExerciseIds) ? input.recentExerciseIds : []),
    seed: String(input.seed || ''), limitation, adaptation, cautious,
    rpeCap: Math.min(rules.maxRpe, cautious ? 5 : 10), equipmentCap: cautious ? 3 : rules.maxEquipmentRounds,
  };
}

// ───────── Elegibilidad ─────────
export function isEligible(ex, ctx) {
  if (!ex.sports.includes(ctx.sport)) return false;
  if (levelIndex(ex.level) > levelIndex(ctx.level)) return false;
  if (!ex.materials.every((m) => ctx.materials.has(m))) return false;
  if (ex.partner && !ctx.hasPartner) return false;
  if (ex.supervision === 'obligatoria' && (!ctx.supervised || ctx.cautious)) return false;
  if (ex.supervision === 'obligatoria' && !ex.prerequisites.exercises.every((id) => ctx.doneExercises.has(id))) return false;
  if (ex.rpe > ctx.rpeCap) return false;
  if (ctx.cautious && (ex.partner || ex.goals.includes('potencia') && ex.phase !== 'tecnica' && ex.rpe > 4)) return false;
  if (ctx.completedLessons && !ex.prerequisites.lessons.every((t) => ctx.completedLessons.has(t))) return false;
  return true;
}

const score = (ex, ctx) => (ex.goals.includes(ctx.goal) ? 3 : 0) + (ex.level === ctx.level ? 1 : 0) - (ctx.recent.has(ex.id) ? 2 : 0);
const rank = (list, ctx) => [...list].sort((a, b) => score(b, ctx) - score(a, ctx) || hash(ctx.seed + a.id).localeCompare(hash(ctx.seed + b.id)));
const unitSec = (ex) => ex.durationSec + ex.restSec;
const blockSec = (ex, n) => n * ex.durationSec + Math.max(0, n - 1) * ex.restSec;

// ───────── Montaje de la sesión (común a reglas e IA) ─────────
function assemble(items, ctx, source, extras = {}) {
  const ordered = [...items].sort((a, b) => PHASES.indexOf(a.ex.phase) - PHASES.indexOf(b.ex.phase));
  const blocks = ordered.map(({ ex, n }) => ({
    phase: ex.phase, exerciseId: ex.id, title: ex.title, category: ex.category, rounds: n, workSec: ex.durationSec, restSec: n > 1 ? ex.restSec : 0,
    totalSec: blockSec(ex, n), rpe: Math.min(ex.rpe, ctx.rpeCap), objective: ex.objective, structure: ex.blocks, instructions: ex.technique, commonErrors: ex.errors, expectedFeel: ex.feel, easier: ex.easier, harder: ex.harder, focus: ex.progressWhen[0], video: ex.video,
    needsPartner: ex.partner, supervision: ex.supervision, prerequisiteLessons: ex.prerequisites.lessons,
  }));
  const totalSec = blocks.reduce((s, x) => s + x.totalSec, 0);
  const notes = [];
  if (ctx.limitation.level === 'caution') notes.push(ctx.limitation.message);
  if (ctx.adaptation.note && ctx.adaptation.factor !== 1) notes.push(ctx.adaptation.note);
  if (ctx.requestedMinutes !== ctx.minutes) notes.push(`La duración se ajustó a ${ctx.minutes} minutos, dentro de lo recomendado para tu nivel.`);
  if ((ctx.materials.has('manoplas') || ctx.materials.has('paos')) && !ctx.hasPartner) notes.push('Las manoplas y los paos necesitan a otra persona que los sujete: indica que tienes compañero para incluirlos.');
  if (blocks.some((x) => x.needsPartner)) notes.push('Esta sesión incluye trabajo con compañero: contacto ligero y acordado de antemano.');
  return {
    source, sport: ctx.sport, level: ctx.level, goal: ctx.goal, requestedMinutes: ctx.requestedMinutes, totalSec, totalMinutes: Math.ceil(totalSec / 60),
    needsReview: ctx.cautious, adaptation: ctx.adaptation, notes,
    safety: [...new Set(ordered.map(({ ex }) => ex.safety))],
    requires: { partner: blocks.some((x) => x.needsPartner), supervision: blocks.some((x) => x.supervision === 'obligatoria') },
    blocks, ...extras,
  };
}

// ───────── Generador por reglas ─────────
export function rulesSession(ctx) {
  const pool = EXERCISES.filter((e) => isEligible(e, ctx));
  const byPhase = (phase) => rank(pool.filter((e) => e.phase === phase), ctx);
  const warmList = byPhase('calentamiento'); const coolList = byPhase('vuelta-calma');
  const warm = warmList.find((e) => !ctx.recent.has(e.id)) || warmList[0]; const cool = coolList[0];
  const items = [];
  if (warm) items.push({ ex: warm, n: 1 });
  if (cool) items.push({ ex: cool, n: 1 });
  const fixed = (warm ? WARM_SEC : 0) + (cool ? COOL_SEC : 0);
  const mainSec = Math.max(0, ctx.minutes * 60 - fixed);

  const pick = (phase, max) => {
    const list = byPhase(phase); const chosen = [];
    for (const e of list) { if (chosen.length >= max) break; if (!chosen.some((c) => c.category === e.category && c.phase === 'round' && max > 1 && list.some((o) => o.category !== e.category && !chosen.includes(o)))) chosen.push(e); }
    return chosen.length ? chosen : list.slice(0, max);
  };
  const buckets = [
    { phase: 'tecnica', list: pick('tecnica', 2), share: ctx.goal === 'tecnica' || ctx.goal === 'coordinacion' ? 0.3 : ctx.goal === 'resistencia' ? 0.1 : 0.15 },
    { phase: 'round', list: pick('round', 2), share: 0 },
    { phase: 'fisica', list: pick('fisica', 2), share: ctx.goal === 'resistencia' ? 0.3 : ctx.goal === 'potencia' ? 0.15 : 0.1 },
  ];
  const withItems = buckets.filter((b) => b.list.length);
  if (!withItems.length) return assemble(items, ctx, 'rules');
  const roundBucket = buckets[1]; const usedShare = withItems.filter((b) => b !== roundBucket).reduce((s, b) => s + b.share, 0);
  roundBucket.share = roundBucket.list.length ? Math.max(0, 1 - usedShare - (withItems.some((b) => b.phase === 'tecnica') ? 0 : 0)) : 0;
  const totalShare = withItems.reduce((s, b) => s + b.share, 0) || 1;
  const chosenItems = [];
  for (const b of withItems) {
    const budget = (mainSec * b.share) / totalShare / b.list.length;
    for (const ex of b.list) {
      let n = Math.floor((budget + ex.restSec) / unitSec(ex));
      n = Math.min(n, ex.rounds[1]);
      if (ctx.adaptation.factor < 1) n = Math.floor(n * ctx.adaptation.factor);
      if (n >= 1) chosenItems.push({ ex, n });
    }
  }
  const equipmentRounds = () => chosenItems.filter((i) => i.ex.phase === 'round').reduce((s, i) => s + i.n, 0);
  while (equipmentRounds() > ctx.equipmentCap) { const it = chosenItems.filter((i) => i.ex.phase === 'round' && i.n > 1).pop() || chosenItems.filter((i) => i.ex.phase === 'round').pop(); if (!it) break; if (it.n > 1) it.n -= 1; else chosenItems.splice(chosenItems.indexOf(it), 1); }
  const used = () => chosenItems.reduce((s, i) => s + blockSec(i.ex, i.n), 0);
  const priority = (i) => (i.ex.goals.includes(ctx.goal) ? 0 : 1) + (i.ex.phase === 'round' ? 0 : 0.5);
  for (;;) {
    const room = mainSec - used();
    const candidates = chosenItems.filter((i) => i.n < i.ex.rounds[1] && unitSec(i.ex) <= room && (i.ex.phase !== 'round' || equipmentRounds() < ctx.equipmentCap) && (ctx.adaptation.factor >= 1 || i.n < Math.max(1, Math.floor(i.ex.rounds[1] * ctx.adaptation.factor))));
    if (!candidates.length) break;
    candidates.sort((a, b) => priority(a) - priority(b) || a.n - b.n);
    candidates[0].n += 1;
  }
  while (used() > mainSec && chosenItems.length > 1) chosenItems.pop();
  return assemble([...items, ...chosenItems], ctx, 'rules');
}

// ───────── Validación de propuestas de IA ─────────
// proposal: { title?, coachNote?, blocks: [{ exerciseId, rounds }] }
export function validatePlan(proposal, ctx) {
  const problems = [];
  const blocks = Array.isArray(proposal?.blocks) ? proposal.blocks : [];
  if (!blocks.length) return { ok: false, problems: ['La propuesta no contiene bloques.'] };
  if (blocks.length > 12) problems.push('Demasiados bloques.');
  const items = []; const seen = new Set();
  for (const b of blocks.slice(0, 12)) {
    const ex = getExercise(b?.exerciseId);
    if (!ex) { problems.push(`Ejercicio inexistente: ${String(b?.exerciseId).slice(0, 30)}.`); continue; }
    if (seen.has(ex.id)) problems.push(`Ejercicio repetido: ${ex.id}.`); seen.add(ex.id);
    if (!isEligible(ex, ctx)) problems.push(`${ex.id} no es adecuado para el deporte, nivel, material, compañero o seguridad de esta sesión.`);
    const n = Number(b.rounds);
    if (!Number.isInteger(n) || n < 1 || n > ex.rounds[1]) { problems.push(`${ex.id}: número de rounds fuera de rango (1-${ex.rounds[1]}).`); continue; }
    items.push({ ex, n });
  }
  const phases = items.map((i) => PHASES.indexOf(i.ex.phase));
  if (!items.some((i) => i.ex.phase === 'calentamiento')) problems.push('Falta el calentamiento.');
  if (!items.some((i) => i.ex.phase === 'vuelta-calma')) problems.push('Falta la vuelta a la calma.');
  if (phases.some((p, i) => i > 0 && p < phases[i - 1])) problems.push('Los bloques no siguen el orden calentamiento, técnica, rounds, físico, vuelta a la calma.');
  const equipment = items.filter((i) => i.ex.phase === 'round').reduce((s, i) => s + i.n, 0);
  if (equipment > ctx.equipmentCap) problems.push(`Demasiados rounds de trabajo (${equipment}; máximo ${ctx.equipmentCap}).`);
  const total = items.reduce((s, i) => s + blockSec(i.ex, i.n), 0);
  if (total > ctx.minutes * 60) problems.push('La sesión excede el tiempo disponible.');
  if (total < ctx.minutes * 60 * 0.7) problems.push('La sesión queda muy por debajo del tiempo disponible.');
  if (problems.length) return { ok: false, problems };
  const coachNote = typeof proposal.coachNote === 'string' ? proposal.coachNote.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 400) : '';
  return { ok: true, problems: [], session: assemble(items, ctx, 'ai', coachNote ? { coachNote } : {}) };
}

// Catálogo cerrado que se entrega a la IA: solo ids elegibles para este contexto.
export function aiCatalog(ctx) {
  return EXERCISES.filter((e) => isEligible(e, ctx)).map((e) => ({ id: e.id, title: e.title, phase: e.phase, category: e.category, goals: e.goals, level: e.level, roundSec: e.durationSec, restSec: e.restSec, maxRounds: e.rounds[1], rpe: e.rpe }));
}

export function aiPrompt(ctx) {
  const rules = [
    `Compón una sesión de ${ctx.minutes} minutos para ${ctx.sport}, nivel ${ctx.level}, objetivo ${ctx.goal}.`,
    'Usa SOLO ejercicios del catálogo (campo id). No inventes ejercicios, técnicas, cargas ni duraciones.',
    'Orden obligatorio: un calentamiento, bloques de técnica, rounds, trabajo físico y una vuelta a la calma.',
    `Tiempo por bloque = rounds × roundSec + (rounds − 1) × restSec. La suma debe quedar entre ${Math.floor(ctx.minutes * 0.7)} y ${ctx.minutes} minutos.`,
    `Rounds de trabajo (fase round) en total: máximo ${ctx.equipmentCap}. rounds de cada bloque entre 1 y su maxRounds.`,
    'Responde solo JSON: {"title": string, "coachNote": string (máx. 300 caracteres, tono pedagógico), "blocks": [{"exerciseId": string, "rounds": number}]}.',
  ];
  return { system: rules.join('\n'), catalog: aiCatalog(ctx) };
}

export function parseProposal(raw) {
  const text = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

// ───────── Punto de entrada ─────────
// deps.propose?: async ({ system, catalog, ctx }) => string|object con la propuesta de la IA.
export async function generateSession(input = {}, deps = {}) {
  const ctx = buildContext(input);
  if (ctx.limitation.level === 'stop') return { status: 'blocked', reason: 'health', message: ctx.limitation.message };
  const rules = rulesSession(ctx);
  if (!rules.blocks.length) return { status: 'unavailable', message: 'No hay ejercicios validados para este deporte, nivel y material. Prueba con otro material o nivel.' };
  if (typeof deps.propose !== 'function') return { status: 'ok', session: rules };
  try {
    const raw = await deps.propose({ ...aiPrompt(ctx), ctx });
    const proposal = typeof raw === 'string' ? parseProposal(raw) : raw;
    const checked = validatePlan(proposal, ctx);
    if (checked.ok) return { status: 'ok', session: { ...checked.session, title: typeof proposal.title === 'string' ? proposal.title.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80) : undefined } };
    return { status: 'ok', session: { ...rules, aiRejected: checked.problems.slice(0, 5) } };
  } catch {
    return { status: 'ok', session: { ...rules, aiRejected: ['La IA no estuvo disponible: se usó el generador por reglas.'] } };
  }
}

export function sessionText(session) {
  if (!session?.blocks?.length) return '';
  return session.blocks.map((b) => `${b.title} (${b.exerciseId}): ${b.rounds} × ${Math.round(b.workSec / 60 * 10) / 10} min${b.restSec ? `, descanso ${b.restSec} s` : ''}, esfuerzo ${b.rpe}/10`).join('; ');
}
