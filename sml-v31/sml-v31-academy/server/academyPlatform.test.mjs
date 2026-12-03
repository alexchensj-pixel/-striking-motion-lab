// Pruebas de la plataforma de aprendizaje y entrenamiento de MI SML Academy (sin red, sin Auth0, sin Airtable).
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES } from './academyContent.mjs';
import { EXERCISES, LEVEL_RULES, getExercise, searchExercises, validateLibrary } from './trainingLibrary.mjs';
import { KNOWLEDGE, validateKnowledge } from './academyKnowledge.mjs';
import { CURRICULUM, validateCurriculum } from './academyCurriculum.mjs';
import { THEORY_QUESTIONS, buildExam, gradeTheory, validateAssessments } from './academyAssessments.mjs';
import { evaluateLevel } from './academyLevels.mjs';
import { adaptFromLogs, aiCatalog, assessLimitations, buildContext, generateSession, isEligible, rulesSession, validatePlan } from './sessionGenerator.mjs';
import { knowledgeContext, retrieve } from './academyRetrieval.mjs';
import { LEVELS, MATERIALS, SPORTS, GOALS, PHASES } from './trainingTaxonomy.mjs';
import { appendLog, levelInput, quotaKey, readJournal, recordPractical, recordTheory, sanitizeLog, summarizeLogs, takeQuota, refundQuota } from './trainingJournal.mjs';

const lessonTitles = new Set(MODULES.flatMap((m) => m.lessons.map((l) => l.title)));
const exerciseIds = new Set(EXERCISES.map((e) => e.id));
const memoryStore = () => { const data = new Map(); return { data, get: async (k) => data.get(k) ?? null, set: async (k, v) => { data.set(k, v); }, delete: async (k) => { data.delete(k); } }; };

// ───────── Contenido ─────────
test('la biblioteca es íntegra y cubre todas las secciones', () => {
  assert.deepEqual(validateLibrary({ lessonTitles }), []);
  assert.ok(EXERCISES.length >= 30);
  for (const c of ['sombra', 'saco', 'manoplas', 'paos', 'companero', 'fisica']) assert.ok(EXERCISES.filter((e) => e.category === c).length >= 4, c);
  assert.ok(getExercise('SAC-01').blocks.reduce((s, b) => s + b.sec, 0) === 180);
});

test('la base de conocimiento es íntegra y cubre todos los temas', () => {
  assert.deepEqual(validateKnowledge({ lessonTitles, exerciseIds }), []);
  for (const topic of ['teoria', 'tecnica', 'biomecanica', 'tactica', 'fisica', 'ciencia', 'seguridad', 'psicologia']) assert.ok(KNOWLEDGE.some((k) => k.topic === topic), topic);
});

test('el currículo es coherente y marca lo que aún no existe', () => {
  assert.deepEqual(validateCurriculum({ lessonTitles }), []);
  assert.equal(CURRICULUM.length, SPORTS.length * LEVELS.length);
  for (const sport of SPORTS) assert.ok(CURRICULUM.find((c) => c.sport === sport && c.level === 'avanzado').planned.length > 0);
});

test('el contenido nuevo no cambia las lecciones existentes', () => {
  assert.ok(MODULES.length >= 4);
  assert.ok(lessonTitles.has('Jab (puño adelantado)') && lessonTitles.has('Defender y contraatacar'));
});

// ───────── Evaluaciones y niveles ─────────
test('las evaluaciones son íntegras y el examen no filtra respuestas', () => {
  assert.deepEqual(validateAssessments({ knowledgeIds: new Set(KNOWLEDGE.map((k) => k.id)), exerciseIds }), []);
  const exam = buildExam('boxeo', 'inicial', { seed: 'a' });
  const keys = new Set(); const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { keys.add(k); walk(x); } };
  walk(exam);
  for (const forbidden of ['explanation', 'answer', 'correct', 'correctOption', 'knowledge']) assert.ok(!keys.has(forbidden), forbidden);
  assert.ok(exam.questions.length >= 6 && exam.practical.length >= 3);
  for (const question of exam.questions) assert.equal(new Set(question.options.map((o) => o.id)).size, question.options.length);
});

test('la corrección se hace en servidor y es exacta', () => {
  const exam = buildExam('k1', 'intermedio', { seed: 'u' });
  const correct = {};
  for (const x of THEORY_QUESTIONS.filter((t) => t.level === 'intermedio' && t.sports.includes('k1'))) correct[x.id] = exam.questions.find((q) => q.id === x.id).options.find((o) => o.text === x.options[0]).id;
  assert.equal(gradeTheory('k1', 'intermedio', correct).score, 1);
  assert.equal(gradeTheory('k1', 'intermedio', {}).score, 0);
  assert.equal(gradeTheory('k1', 'intermedio', { T13: 'cualquiera' }).correct, 0);
  assert.equal(gradeTheory('k1', 'intermedio', correct).passed, true);
});

test('las opciones se mezclan según la semilla', () => {
  const a = buildExam('boxeo', 'inicial', { seed: 'uno' }).questions.map((q) => q.options.map((o) => o.id).join());
  const b = buildExam('boxeo', 'inicial', { seed: 'dos' }).questions.map((q) => q.options.map((o) => o.id).join());
  assert.notDeepEqual(a, b);
});

test('evaluateLevel aplica criterios objetivos y distingue supervisión', () => {
  const sport = 'muay-thai';
  const base = (level) => evaluateLevel({ sport, level, completedLessons: [], theory: null, practical: { checked: [] }, sessionsLogged: 0 });
  assert.equal(base('inicial').status, 'en-curso');
  const cur = CURRICULUM.find((c) => c.id === 'muay-thai-inicial');
  const exam = buildExam(sport, 'inicial');
  const full = evaluateLevel({ sport, level: 'inicial', completedLessons: cur.lessons, theory: { score: 0.8 }, practical: { checked: exam.practical.map((p) => p.id) }, sessionsLogged: 6 });
  assert.equal(full.status, 'superado');
  assert.equal(evaluateLevel({ sport, level: 'inicial', completedLessons: cur.lessons, theory: { score: 0.5 }, practical: { checked: exam.practical.map((p) => p.id) }, sessionsLogged: 6 }).status, 'en-curso');
  const adv = CURRICULUM.find((c) => c.id === 'muay-thai-avanzado'); const examAdv = buildExam(sport, 'avanzado');
  const advResult = evaluateLevel({ sport, level: 'avanzado', completedLessons: adv.lessons, theory: { score: 1 }, practical: { checked: examAdv.practical.map((p) => p.id) }, sessionsLogged: 12 });
  assert.equal(advResult.status, 'superado-provisional');
  assert.ok(advResult.practical.pendingSupervision.length > 0);
});

// ───────── Generador de sesiones ─────────
const MATERIAL_SETS = [[], ['saco'], ['manoplas'], ['paos'], ['saco', 'companero'], ['saco', 'manoplas', 'paos', 'companero']];
test('toda sesión generada respeta tiempo, material, compañero, supervisión y límites de nivel', async () => {
  let combos = 0;
  for (const sport of SPORTS) for (const level of LEVELS) for (const minutes of [20, 30, 45, 60, 90]) for (const materials of MATERIAL_SETS) for (const goal of GOALS) {
    const input = { sport, level, minutes, materials, goal, hasPartner: materials.includes('companero') };
    const ctx = buildContext(input); const result = await generateSession(input);
    assert.equal(result.status, 'ok', JSON.stringify(input)); const s = result.session; combos += 1;
    assert.ok(s.totalSec <= ctx.minutes * 60, `tiempo ${JSON.stringify(input)}`);
    assert.ok(s.totalSec >= ctx.minutes * 60 * 0.5, `muy corta ${JSON.stringify(input)} ${s.totalMinutes}`);
    assert.equal(s.blocks[0].phase, 'calentamiento'); assert.equal(s.blocks.at(-1).phase, 'vuelta-calma');
    const order = s.blocks.map((b) => PHASES.indexOf(b.phase)); assert.deepEqual(order, [...order].sort((a, b) => a - b));
    for (const b of s.blocks) {
      const ex = getExercise(b.exerciseId); assert.ok(ex.sports.includes(sport)); assert.ok(LEVELS.indexOf(ex.level) <= LEVELS.indexOf(level));
      assert.ok(ex.materials.every((m) => ctx.materials.has(m)), `${ex.id} material`);
      if (ex.partner) assert.ok(ctx.hasPartner, `${ex.id} requiere compañero`);
      assert.notEqual(ex.supervision, 'obligatoria');
      assert.ok(b.rpe <= LEVEL_RULES[level].maxRpe); assert.ok(b.rounds >= 1 && b.rounds <= ex.rounds[1]);
    }
    assert.ok(s.blocks.filter((b) => b.phase === 'round').reduce((n, b) => n + b.rounds, 0) <= LEVEL_RULES[level].maxEquipmentRounds);
  }
  assert.equal(combos, SPORTS.length * LEVELS.length * 5 * MATERIAL_SETS.length * GOALS.length);
});

test('el generador es determinista para la misma entrada', async () => {
  const input = { sport: 'muay-thai', level: 'intermedio', minutes: 45, materials: ['saco', 'paos', 'companero'], hasPartner: true, goal: 'potencia', seed: 'x' };
  assert.deepEqual(await generateSession(input), await generateSession(input));
});

test('el sparring solo aparece con supervisión declarada, nivel avanzado y requisitos cumplidos', async () => {
  const base = { sport: 'boxeo', level: 'avanzado', minutes: 60, materials: ['companero'], hasPartner: true, goal: 'tecnica' };
  const ids = async (extra) => (await generateSession({ ...base, ...extra })).session.blocks.map((b) => b.exerciseId);
  assert.ok(!(await ids({})).includes('COM-04'));
  assert.ok(!(await ids({ supervised: true })).includes('COM-04'));
  assert.ok((await ids({ supervised: true, doneExercises: ['COM-02', 'COM-03'] })).includes('COM-04'));
  assert.ok(!(await ids({ supervised: true, doneExercises: ['COM-02', 'COM-03'], limitations: 'molestia en la rodilla' })).includes('COM-04'));
});

test('los síntomas graves bloquean la sesión y las limitaciones la suavizan', async () => {
  for (const text of ['dolor en el pecho', 'me mareo al entrenar', 'golpe en la cabeza ayer', 'falta de aire']) assert.equal((await generateSession({ sport: 'boxeo', level: 'inicial', minutes: 30, limitations: text })).status, 'blocked', text);
  for (const text of ['Ninguna indicada', 'sin lesiones', 'no tengo dolor', '']) assert.equal(assessLimitations(text).level, 'none', text);
  const light = (await generateSession({ sport: 'muay-thai', level: 'intermedio', minutes: 45, materials: ['saco', 'companero'], hasPartner: true, goal: 'potencia', limitations: 'dolor en la rodilla' })).session;
  assert.equal(light.needsReview, true);
  for (const b of light.blocks) { assert.ok(b.rpe <= 5); assert.equal(b.needsPartner, false); }
  assert.ok(light.notes.some((n) => /profesional sanitario/.test(n)));
});

test('el diario adapta la carga de la siguiente sesión', async () => {
  assert.equal(adaptFromLogs([]).factor, 1);
  assert.equal(adaptFromLogs([{ rpe: 9, completed: 0.5 }]).factor, 0.8);
  assert.equal(adaptFromLogs([{ rpe: 4, completed: 1 }, { rpe: 5, completed: 1 }]).factor, 1.1);
  assert.equal(adaptFromLogs([{ rpe: 5, pain: true }]).factor, 0.7);
  const input = { sport: 'boxeo', level: 'intermedio', minutes: 60, materials: ['saco'], goal: 'resistencia' };
  const normal = (await generateSession(input)).session; const hard = (await generateSession({ ...input, logs: [{ rpe: 9, completed: 0.5 }] })).session;
  assert.ok(hard.totalSec < normal.totalSec);
});

test('validatePlan rechaza propuestas inventadas o inseguras y acepta las válidas', () => {
  const ctx = buildContext({ sport: 'boxeo', level: 'inicial', minutes: 30, materials: ['saco'], goal: 'tecnica' });
  const good = rulesSession(ctx);
  const proposal = { blocks: good.blocks.map((b) => ({ exerciseId: b.exerciseId, rounds: b.rounds })) };
  assert.equal(validatePlan(proposal, ctx).ok, true);
  assert.equal(validatePlan({ blocks: [...proposal.blocks, { exerciseId: 'XXX-99', rounds: 1 }] }, ctx).ok, false);
  assert.equal(validatePlan({ blocks: proposal.blocks.map((b) => ({ ...b, rounds: 99 })) }, ctx).ok, false);
  assert.equal(validatePlan({ blocks: proposal.blocks.filter((b) => getExercise(b.exerciseId).phase !== 'calentamiento') }, ctx).ok, false);
  assert.equal(validatePlan({ blocks: [{ exerciseId: 'COM-04', rounds: 2 }] }, ctx).ok, false);
  assert.equal(validatePlan({ blocks: [{ exerciseId: 'MAN-01', rounds: 2 }] }, ctx).ok, false);
  assert.equal(validatePlan({}, ctx).ok, false);
  assert.equal(validatePlan({ blocks: proposal.blocks.map((b) => ({ ...b })).concat(proposal.blocks.filter((b) => b.exerciseId === 'SAC-01')) }, ctx).ok, false);
});

test('la IA solo ve ejercicios elegibles y su propuesta se valida o se descarta', async () => {
  const ctx = buildContext({ sport: 'boxeo', level: 'inicial', minutes: 30, materials: ['saco'] });
  assert.ok(aiCatalog(ctx).every((e) => isEligible(getExercise(e.id), ctx)));
  const input = { sport: 'boxeo', level: 'inicial', minutes: 30, materials: ['saco'], goal: 'tecnica' };
  const rules = (await generateSession(input)).session;
  const valid = JSON.stringify({ title: 'Sesión de saco', coachNote: 'Calidad antes que velocidad.', blocks: rules.blocks.map((b) => ({ exerciseId: b.exerciseId, rounds: b.rounds })) });
  const ok = (await generateSession(input, { propose: async () => valid })).session;
  assert.equal(ok.source, 'ai'); assert.equal(ok.coachNote, 'Calidad antes que velocidad.');
  for (const bad of ['no es json', '{"blocks":[{"exerciseId":"INVENTADO","rounds":3}]}', JSON.stringify({ blocks: [{ exerciseId: 'COM-04', rounds: 9 }] })]) {
    const fallback = (await generateSession(input, { propose: async () => bad })).session; assert.equal(fallback.source, 'rules'); assert.ok(fallback.aiRejected?.length);
  }
  const thrown = (await generateSession(input, { propose: async () => { throw new Error('caída'); } })).session; assert.equal(thrown.source, 'rules');
});

// ───────── Recuperación para el coach ─────────
test('la recuperación encuentra el conocimiento adecuado y no inventa cuando no hay nada', () => {
  const top = (q, o) => retrieve(q, o).map((h) => h.id);
  assert.ok(top('¿Por qué mi cross no tiene potencia?', { sport: 'boxeo', level: 'inicial' }).includes('bio-cadena-cinetica'));
  assert.ok(top('¿Qué diferencia hay entre bloquear y desviar?', { sport: 'muay-thai', level: 'intermedio' }).includes('tac-bloqueo-parada'));
  assert.ok(top('¿Por qué pierdo el equilibrio al lanzar una patada?', { sport: 'muay-thai', level: 'inicial' }).includes('bio-equilibrio-patadas'));
  assert.ok(top('me duele el pecho al entrenar', { sport: 'boxeo' }).includes('seg-parar'));
  assert.deepEqual(top('receta de tarta de manzana', { sport: 'boxeo' }), []);
  assert.ok(!top('patada baja', { sport: 'boxeo' }).some((id) => ['teo-muay-thai', 'teo-k1', 'bio-equilibrio-patadas'].includes(id)));
  assert.match(knowledgeContext('receta de tarta de manzana', { sport: 'boxeo' }).text, /no hay entradas relevantes/);
  assert.match(knowledgeContext('¿Por qué mi cross no tiene potencia?', { sport: 'boxeo' }).text, /\[bio-cadena-cinetica\]/);
});

// ───────── Diario, evaluaciones guardadas y límites ─────────
test('el diario valida, limita y resume los registros', async () => {
  assert.equal(sanitizeLog({}).error, 'rpe-required');
  const clean = sanitizeLog({ rpe: 42, completed: 7, exerciseIds: ['SAC-01', 'NO-EXISTE', 'SAC-01'], note: 'a\x07b' }).log;
  assert.equal(clean.rpe, 10); assert.equal(clean.completed, 1); assert.deepEqual(clean.exerciseIds, ['SAC-01']); assert.ok(!/\x07/.test(clean.note));
  const store = memoryStore();
  for (let i = 0; i < 205; i += 1) await appendLog(store, 'auth0|x', { rpe: 5, exerciseIds: ['SOM-01'] });
  assert.equal((await readJournal(store, 'auth0|x')).length, 200);
  assert.equal(summarizeLogs(await readJournal(store, 'auth0|x')).count, 200);
  assert.equal((await readJournal(store, 'auth0|otro')).length, 0);
});

test('los límites diarios cuentan, bloquean y devuelven el intento fallido', async () => {
  const store = memoryStore();
  assert.equal((await takeQuota(store, 'u', 'ia', 2)).ok, true);
  const second = await takeQuota(store, 'u', 'ia', 2); assert.equal(second.ok, true);
  assert.equal((await takeQuota(store, 'u', 'ia', 2)).ok, false);
  await refundQuota(store, 'u', 'ia', second.used);
  assert.equal((await takeQuota(store, 'u', 'ia', 2)).ok, true);
  assert.ok(quotaKey('a b', 'ia', '2026-12-03').includes('a%20b'));
});

test('las evaluaciones guardadas conservan la mejor nota y alimentan el nivel', async () => {
  const store = memoryStore();
  await recordTheory(store, 'u', 'boxeo', 'inicial', { score: 0.6, passed: false });
  await recordTheory(store, 'u', 'boxeo', 'inicial', { score: 0.9, passed: true });
  await recordTheory(store, 'u', 'boxeo', 'inicial', { score: 0.7, passed: false });
  const entry = await recordPractical(store, 'u', 'boxeo', 'inicial', ['P01', 'P01', 'P02']);
  assert.equal(entry.theory.best, 0.9); assert.equal(entry.theory.attempts, 3); assert.equal(entry.theory.passed, true); assert.deepEqual(entry.practical.checked, ['P01', 'P02']);
  const input = levelInput({ 'boxeo-inicial': entry }, 'boxeo', 'inicial', { completedLessons: [], sessionsLogged: 3 });
  assert.equal(input.theory.score, 0.9); assert.deepEqual(input.practical.confirmed, []);
});

test('toda sesión usa solo ids de la biblioteca (búsqueda y filtros)', () => {
  assert.ok(searchExercises({ sport: 'boxeo', material: 'saco', level: 'inicial' }).every((e) => e.sports.includes('boxeo') && e.materials.includes('saco')));
  assert.ok(searchExercises({ partner: true }).every((e) => e.partner));
  assert.ok(searchExercises({ q: 'cross' }).length > 0);
  assert.ok(MATERIALS.includes('companero'));
});
