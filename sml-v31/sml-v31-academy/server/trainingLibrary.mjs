// MI SML Academy · biblioteca de entrenamiento (fichas validadas + reglas de seguridad por nivel).
// La IA no inventa ejercicios: solo puede referirse a los ids de esta biblioteca.
import { SOLO } from './trainingData/solo.mjs';
import { PARTNER } from './trainingData/partner.mjs';
import { CATEGORIES, CATEGORY_NAMES, GOALS, KINDS, LEVELS, MATERIALS, PHASES, SPORTS, SUPERVISION, levelIndex } from './trainingTaxonomy.mjs';

export const EXERCISES = Object.freeze([...SOLO, ...PARTNER]);
const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

// Reglas de seguridad por nivel: aplican el generador y el validador de propuestas de la IA.
export const LEVEL_RULES = Object.freeze({
  inicial: Object.freeze({ maxRpe: 6, maxEquipmentRounds: 6, minRestSec: 45, maxMinutes: 60 }),
  intermedio: Object.freeze({ maxRpe: 7, maxEquipmentRounds: 9, minRestSec: 45, maxMinutes: 75 }),
  avanzado: Object.freeze({ maxRpe: 8, maxEquipmentRounds: 12, minRestSec: 45, maxMinutes: 90 }),
});

export const getExercise = (id) => BY_ID.get(String(id || '')) || null;

const asList = (value) => (Array.isArray(value) ? value : value == null || value === '' ? [] : [value]).map(String);

// Filtros: sport, level (hasta ese nivel), material (cualquiera de los indicados), goal, category, kind, partner (true/false), q (texto).
export function searchExercises(filters = {}) {
  const sports = asList(filters.sport), materials = asList(filters.material), goals = asList(filters.goal);
  const categories = asList(filters.category), kinds = asList(filters.kind);
  const maxLevel = LEVELS.includes(filters.level) ? levelIndex(filters.level) : null;
  const q = String(filters.q || '').trim().toLowerCase();
  return EXERCISES.filter((e) => (
    (!sports.length || sports.some((s) => e.sports.includes(s)))
    && (maxLevel === null || levelIndex(e.level) <= maxLevel)
    && (!materials.length || e.materials.some((m) => materials.includes(m)))
    && (!goals.length || goals.some((g) => e.goals.includes(g)))
    && (!categories.length || categories.includes(e.category))
    && (!kinds.length || kinds.includes(e.kind))
    && (filters.partner === undefined || filters.partner === '' || Boolean(e.partner) === (filters.partner === true || filters.partner === 'true'))
    && (!q || `${e.title} ${e.objective} ${e.technique}`.toLowerCase().includes(q))
  ));
}

export function librarySections(sport) {
  const list = sport ? searchExercises({ sport }) : EXERCISES;
  return CATEGORIES.map((id) => ({ id, name: CATEGORY_NAMES[id], count: list.filter((e) => e.category === id).length }));
}

// Comprobaciones de integridad de la biblioteca. Devuelve una lista de problemas (vacía si todo es correcto).
export function validateLibrary({ lessonTitles = null } = {}) {
  const problems = []; const seen = new Set();
  const inList = (v, list) => list.includes(v);
  for (const e of EXERCISES) {
    const at = e.id || '(sin id)';
    if (!/^[A-Z]{3}-\d{2}$/.test(e.id || '')) problems.push(`${at}: id con formato inválido`);
    if (seen.has(e.id)) problems.push(`${at}: id duplicado`); seen.add(e.id);
    if (!inList(e.category, CATEGORIES)) problems.push(`${at}: categoría inválida`);
    if (!inList(e.phase, PHASES)) problems.push(`${at}: fase inválida`);
    if (!inList(e.level, LEVELS)) problems.push(`${at}: nivel inválido`);
    if (!inList(e.kind, KINDS)) problems.push(`${at}: formato inválido`);
    if (!inList(e.supervision, SUPERVISION)) problems.push(`${at}: supervisión inválida`);
    if (!e.sports?.length || !e.sports.every((s) => SPORTS.includes(s))) problems.push(`${at}: deportes inválidos`);
    if (!e.materials?.length || !e.materials.every((m) => MATERIALS.includes(m))) problems.push(`${at}: material inválido`);
    if (!e.goals?.length || !e.goals.every((g) => GOALS.includes(g))) problems.push(`${at}: objetivos inválidos`);
    if (!e.title || !e.objective || !e.technique || !e.feel || !e.easier || !e.harder) problems.push(`${at}: faltan campos de la ficha`);
    if (!(e.errors?.length >= 2) || !(e.progressWhen?.length >= 1) || !(e.blocks?.length >= 1)) problems.push(`${at}: faltan errores, criterios o bloques`);
    const sum = (e.blocks || []).reduce((s, x) => s + x.sec, 0);
    if (sum !== e.durationSec) problems.push(`${at}: los bloques suman ${sum}s y la duración es ${e.durationSec}s`);
    if (!Array.isArray(e.rounds) || e.rounds[0] < 1 || e.rounds[0] > e.rounds[1]) problems.push(`${at}: rango de rounds inválido`);
    if (e.rpe < 1 || e.rpe > LEVEL_RULES[e.level]?.maxRpe) problems.push(`${at}: esfuerzo (RPE) fuera del límite de su nivel`);
    if (e.restSec > 0 && e.restSec < LEVEL_RULES.inicial.minRestSec && e.phase === 'round') problems.push(`${at}: descanso demasiado corto`);
    if (e.partner && !e.materials.some((m) => ['manoplas', 'paos', 'companero'].includes(m))) problems.push(`${at}: requiere compañero pero no declara material de compañero`);
    for (const id of e.prerequisites?.exercises || []) {
      const p = BY_ID.get(id);
      if (!p) problems.push(`${at}: requisito inexistente ${id}`);
      else if (levelIndex(p.level) > levelIndex(e.level)) problems.push(`${at}: requisito ${id} de nivel superior`);
    }
    if (lessonTitles) for (const t of e.prerequisites?.lessons || []) if (!lessonTitles.has(t)) problems.push(`${at}: lección inexistente «${t}»`);
  }
  return problems;
}
