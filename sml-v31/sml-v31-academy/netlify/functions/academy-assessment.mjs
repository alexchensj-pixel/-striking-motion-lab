import { buildExam, gradeTheory, PRACTICAL_ITEMS } from '../../server/academyAssessments.mjs';
import { evaluateLevel, currentLevel } from '../../server/academyLevels.mjs';
import { assessmentsKey, levelInput, readAssessments, readJournal, recordPractical, recordTheory, takeQuota } from '../../server/trainingJournal.mjs';
import { LEVELS, SPORTS } from '../../server/trainingTaxonomy.mjs';
import { completedLessonsOf, identity, json, readBody, trainingStore } from '../../server/academyHttp.mjs';

const MAX_THEORY_ATTEMPTS_PER_DAY = 5;

async function statusFor(store, user, sport) {
  const [all, logs, completedLessons] = await Promise.all([readAssessments(store, user.sub), readJournal(store, user.sub), completedLessonsOf(user)]);
  const perLevel = Object.fromEntries(LEVELS.map((level) => [level, levelInput(all, sport, level, { completedLessons, sessionsLogged: logs.length })]));
  return { current: currentLevel(perLevel), levels: LEVELS.map((level) => evaluateLevel(perLevel[level])) };
}

// GET  ?sport=&level=            → examen (sin respuestas) y estado del nivel
// GET  ?view=status&sport=       → estado de los tres niveles
// POST { action: 'submit-theory', sport, level, answers: { Txx: opcion } }
// POST { action: 'check-practical', sport, level, itemIds: [...] }   (solo rúbricas hechas en solitario o con compañero)
// DELETE                         → borra los resultados guardados
export default async function handler(req) {
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return json({ error: 'method-not-allowed' }, 405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const store = await trainingStore();
  if (req.method === 'DELETE') { try { await store.delete(assessmentsKey(auth.user.sub)); } catch { /* nada guardado */ } return json({ deleted: true }); }

  const params = req.method === 'GET' ? new URL(req.url).searchParams : null;
  const body = req.method === 'POST' ? await readBody(req) : {};
  if (req.method === 'POST' && (!body || typeof body !== 'object')) return json({ error: 'invalid-json' }, 400);
  const sport = params ? params.get('sport') : body.sport; const level = params ? params.get('level') : body.level;
  if (!SPORTS.includes(sport)) return json({ error: 'invalid-sport' }, 400);

  if (req.method === 'GET') {
    if (params.get('view') === 'status' || !level) return json(await statusFor(store, auth.user, sport));
    if (!LEVELS.includes(level)) return json({ error: 'invalid-level' }, 400);
    const status = await statusFor(store, auth.user, sport);
    return json({ exam: buildExam(sport, level, { seed: auth.user.sub }), status: status.levels[LEVELS.indexOf(level)] });
  }

  if (!LEVELS.includes(level)) return json({ error: 'invalid-level' }, 400);
  if (body.action === 'submit-theory') {
    const quota = await takeQuota(store, auth.user.sub, `exam-${sport}-${level}`, MAX_THEORY_ATTEMPTS_PER_DAY);
    if (!quota.ok) return json({ error: 'daily-limit', limit: quota.limit }, 429);
    const grade = gradeTheory(sport, level, body.answers && typeof body.answers === 'object' ? body.answers : {});
    if (!grade) return json({ error: 'no-exam' }, 404);
    await recordTheory(store, auth.user.sub, sport, level, grade);
    const status = await statusFor(store, auth.user, sport);
    return json({ grade, status: status.levels[LEVELS.indexOf(level)] });
  }
  if (body.action === 'check-practical') {
    const valid = new Set(PRACTICAL_ITEMS.filter((i) => i.level === level && i.sports.includes(sport) && i.mode !== 'supervision').map((i) => i.id));
    const ids = (Array.isArray(body.itemIds) ? body.itemIds : []).map(String).filter((id) => valid.has(id));
    await recordPractical(store, auth.user.sub, sport, level, ids);
    const status = await statusFor(store, auth.user, sport);
    return json({ checked: ids, status: status.levels[LEVELS.indexOf(level)], note: 'Las competencias con supervisión las confirma un entrenador; no se pueden marcar desde aquí.' });
  }
  return json({ error: 'unknown-action' }, 400);
}

export const config = { path:'/api/academy/assessment' };
