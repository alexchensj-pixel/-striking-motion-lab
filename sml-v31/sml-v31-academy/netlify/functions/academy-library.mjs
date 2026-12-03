import { EXERCISES, getExercise, librarySections, searchExercises } from '../../server/trainingLibrary.mjs';
import { KNOWLEDGE, getKnowledge } from '../../server/academyKnowledge.mjs';
import { CURRICULUM, getRoadmap } from '../../server/academyCurriculum.mjs';
import { retrieve } from '../../server/academyRetrieval.mjs';
import { CATEGORY_NAMES, GOAL_NAMES, LEVEL_NAMES, MATERIAL_NAMES, SPORT_NAMES, SPORTS } from '../../server/trainingTaxonomy.mjs';
import { identity, json } from '../../server/academyHttp.mjs';

const summary = (e) => ({ id: e.id, title: e.title, category: e.category, phase: e.phase, sports: e.sports, materials: e.materials, level: e.level, goals: e.goals, kind: e.kind, durationSec: e.durationSec, restSec: e.restSec, rounds: e.rounds, rpe: e.rpe, partner: e.partner, supervision: e.supervision, video: e.video, objective: e.objective });
const list = (params, key) => params.getAll(key).flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);

// GET /api/academy/library?view=catalog|exercise|knowledge|curriculum
export default async function handler(req) {
  if (req.method !== 'GET') return json({ error: 'method-not-allowed' }, 405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const params = new URL(req.url).searchParams; const view = params.get('view') || 'catalog';

  if (view === 'exercise') {
    const exercise = getExercise(params.get('id')); return exercise ? json({ exercise }) : json({ error: 'not-found' }, 404);
  }
  if (view === 'knowledge') {
    const id = params.get('id');
    if (id) { const entry = getKnowledge(id); return entry ? json({ knowledge: entry }) : json({ error: 'not-found' }, 404); }
    const q = (params.get('q') || '').slice(0, 200);
    const hits = q ? retrieve(q, { sport: SPORTS.includes(params.get('sport')) ? params.get('sport') : null, level: params.get('level'), limit: 8 }).map((h) => ({ kind: h.kind, id: h.id, title: h.title, summary: h.summary })) : [];
    return json({ query: q, results: hits, topics: [...new Set(KNOWLEDGE.map((k) => k.topic))] });
  }
  if (view === 'curriculum') {
    const sport = params.get('sport');
    return json({ sports: SPORTS.map((s) => ({ id: s, name: SPORT_NAMES[s] })), roadmap: sport && SPORTS.includes(sport) ? getRoadmap(sport) : CURRICULUM.map(({ id, sport: s, level, title, lessons, planned, exercises }) => ({ id, sport: s, level, title, lessons: lessons.length, planned: planned.length, exercises: exercises.length })) });
  }
  const filters = { sport: list(params, 'sport'), material: list(params, 'material'), goal: list(params, 'goal'), category: list(params, 'category'), kind: list(params, 'kind'), level: params.get('level') || undefined, partner: params.get('partner') ?? undefined, q: (params.get('q') || '').slice(0, 100) };
  const exercises = searchExercises(filters).map(summary);
  return json({
    total: EXERCISES.length, count: exercises.length, exercises, sections: librarySections(filters.sport[0]),
    facets: { sports: SPORT_NAMES, levels: LEVEL_NAMES, materials: MATERIAL_NAMES, goals: GOAL_NAMES, categories: CATEGORY_NAMES },
  });
}

export const config = { path:'/api/academy/library' };
