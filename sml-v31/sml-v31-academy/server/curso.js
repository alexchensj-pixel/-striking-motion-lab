// EL PROGRESO DEL CURSO, con ficha o sin ella. Con ficha de alumno activo se guarda en su ficha (academyProgress.js); sin ella, con su cuenta.
// Si quien aprende a distancia empieza a venir a clase, lo que llevaba hecho se une a su ficha y no pierde nada.
import { guardarProgresoAcademy, leerProgresoAcademy, normalizarProgreso, progressScope } from './academyProgress.js';

const clave = (sub) => `students/${encodeURIComponent(sub)}/curso.json`;
const sinFicha = (e) => { if (e?.code !== 'ACADEMY_ACCESS_DENIED') throw e; return null; };
const mejor = (a, b) => (!a ? b : !b ? a : { count: Math.max(a.count, b.count), minutes: Math.max(a.minutes || 0, b.minutes || 0), lastAt: [a.lastAt, b.lastAt].filter(Boolean).sort().at(-1) || null });

// Une dos progresos sin perder nada de ninguno. En el nivel que se pone el alumno manda el de `a`.
export function une(a, b) {
  const x = normalizarProgreso(a || {}), y = normalizarProgreso(b || {});
  return normalizarProgreso(Object.fromEntries(Object.keys(x).map((d) => [d, {
    completed: [...x[d].completed, ...y[d].completed], visited: [...x[d].visited, ...y[d].visited],
    practiced: Object.fromEntries([...new Set([...Object.keys(x[d].practiced), ...Object.keys(y[d].practiced)])].map((t) => [t, mejor(x[d].practiced[t], y[d].practiced[t])])),
    checks: { ...y[d].checks, ...x[d].checks }, profile: x[d].profile || y[d].profile,
  }])));
}

// `store`: Netlify Blobs. `ficha`: las funciones de academyProgress.js, para las pruebas.
export function almacenCurso(store, ficha = { leer: leerProgresoAcademy, guardar: guardarProgresoAcademy }) {
  const suyo = async (sub) => { const de = (o) => store.get(clave(sub), { type: 'json', ...o }); return (await de({ consistency: 'strong' }).catch((e) => { if (e?.name !== 'BlobsConsistencyError') throw e; return de(); }))?.progress || null; };
  return {
    async leer(identidad) {
      const sub = String(identidad?.sub || '').trim(); if (!sub) throw Object.assign(new Error('sin identidad'), { code: 'ACADEMY_ACCESS_DENIED' });
      const conFicha = await ficha.leer(identidad).catch(sinFicha), aparte = await suyo(sub).catch((e) => { if (!conFicha) throw e; return null; });
      return conFicha ? { ...conFicha, progress: aparte ? une(conFicha.progress, aparte) : conFicha.progress } : { progress: une(aparte, null), scope: progressScope(sub), distancia: true };
    },
    async guardar(identidad, progreso) {
      const sub = String(identidad?.sub || '').trim(); if (!sub) throw Object.assign(new Error('sin identidad'), { code: 'ACADEMY_ACCESS_DENIED' });
      const conFicha = await ficha.guardar(identidad, progreso).catch(sinFicha); if (conFicha) return conFicha;
      const nuevo = normalizarProgreso(progreso), savedAt = new Date().toISOString(); await store.setJSON(clave(sub), { savedAt, progress: nuevo }); return { savedAt, progress: nuevo };
    },
  };
}
