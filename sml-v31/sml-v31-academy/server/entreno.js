// LO QUE EL ALUMNO HACE POR SU CUENTA EN MI SML: qué salió en sus vídeos y qué ha entrenado después.
// Solo números y nombres: ni vídeos, ni imágenes, ni los puntos de su cuerpo. Eso no sale nunca de su móvil.
import { ademas, cuantas, FALLOS, NOMBRES, ORDEN } from '../src/Client/clase/fallos.js';
import { escrito, TODOS } from '../src/Client/entrenador/combos.js';

export const RUTA_ENTRENO = '/api/mi-sml/entreno';
export const VACIO = { clases: [], combos: {}, va: null, sesiones: 0, ultima: null }; // `va`: el último combo nuevo que ha trabajado
const CLASES = 20; // el primer vídeo, para ver cuánto ha cambiado, y los últimos; los de en medio se olvidan solos
const entero = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);
const esFecha = (v, ahora) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,3})?Z$/.test(v) && Date.parse(v) <= Date.parse(ahora) + 864e5;

function clase(c, ahora) {
  if (!c || typeof c !== 'object' || !esFecha(c.fecha, ahora) || !Array.isArray(c.ven) || !(c.primero === null || NOMBRES.includes(c.primero))) return null;
  const dura = entero(c.dura, 1, 3600), visto = entero(c.visto, 0, 100), ven = ORDEN.filter((p) => c.ven.includes(p)); if (dura === null || visto === null || ven.length !== c.ven.length) return null;
  const veces = Object.entries(c.veces && typeof c.veces === 'object' ? c.veces : {}); if (veces.some(([f, n]) => !NOMBRES.includes(f) || entero(n, 1, 999) === null)) return null;
  return { fecha: c.fecha, dura, visto, ven, primero: c.primero, veces: Object.fromEntries(veces), ...(c.aMano === true && { aMano: true }), ...(entero(c.reglas, 1, 99) && { reglas: c.reglas }), ...(entero(c.semana, 0, 5) !== null && { semana: c.semana }) }; // `semana`: solo en quien aprende a distancia; 0, el vídeo de antes de empezar
}

// Un cambio: { clase } guarda lo que ha salido en un vídeo (con la misma fecha, lo corrige); { combos, nuevo, sesion } apunta lo que ha entrenado. Si no es válido, null.
export function cambia(antes, cambio, ahora = new Date().toISOString()) {
  const e = { ...VACIO, ...antes }; if (!cambio || typeof cambio !== 'object') return null;
  if (cambio.clase) {
    const c = clase(cambio.clase, ahora); if (!c) return null;
    const todas = [c, ...e.clases.filter((x) => x.fecha !== c.fecha)].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return { ...e, clases: todas.filter((_, i) => i < CLASES - 1 || i === todas.length - 1) };
  }
  if (!Array.isArray(cambio.combos) || !cambio.combos.length || cambio.combos.length > 30 || cambio.combos.some((id) => !TODOS.some((c) => c.id === id)) || (cambio.nuevo && !cambio.combos.includes(cambio.nuevo))) return null;
  const combos = { ...e.combos }; new Set(cambio.combos).forEach((id) => { combos[id] = { veces: (combos[id]?.veces || 0) + 1, fecha: ahora }; });
  return { ...e, combos, va: cambio.nuevo || e.va, sesiones: e.sesiones + (cambio.sesion === true ? 1 : 0), ultima: ahora };
}

// Dónde se guarda: un archivo por persona, con su identificador de Auth0. `store`: Netlify Blobs.
export function almacenEntreno(store) {
  const clave = (sub) => `students/${encodeURIComponent(sub)}/entreno.json`;
  const lee = async (sub) => { // lectura al momento: con la normal, dos cambios seguidos se pisarían
    const de = (o) => store.get(clave(sub), { type: 'json', ...o });
    return { ...VACIO, ...await de({ consistency: 'strong' }).catch((e) => { if (e?.name !== 'BlobsConsistencyError') throw e; return de(); }) };
  };
  return {
    lee,
    async cambia(sub, cambio) { const nuevo = cambia(await lee(sub), cambio); if (nuevo) await store.setJSON(clave(sub), nuevo); return nuevo; },
    async borra(sub) { await store.delete(clave(sub)); return { ...VACIO }; },
  };
}

// Lo mismo, escrito para el entrenador IA. Vacío si todavía no hay nada.
const veces = (n) => `${n} ${n === 1 ? 'vez' : 'veces'}`;
function porEscrito(c) {
  const otros = ademas(c), mal = [c.primero, ...otros.map(([f]) => f)].filter(Boolean).map((f) => FALLOS[f].parte);
  const bien = c.ven.filter((p) => !mal.includes(p)), noVen = ORDEN.filter((p) => !c.ven.includes(p));
  return `- Vídeo del ${c.fecha.slice(0, 10)} (${c.dura} segundos${c.aMano ? ', repasado por el propio alumno' : ''}). ${c.primero ? `Lo primero que corregir: ${FALLOS[c.primero].suyo} (${veces(cuantas(c.veces, c.primero) || 1)}).` : 'No se le repite ningún fallo.'}${otros.length ? ` También: ${otros.map(([f, n]) => `${FALLOS[f].suyo} (${veces(n)})`).join('; ')}.` : ''}${bien.length ? ` Sin fallos repetidos en: ${bien.join(', ')}.` : ''}${noVen.length ? ` No se veían bien y no se han mirado: ${noVen.join(', ')}.` : ''}`;
}
export function enTexto(e) {
  const clases = (e?.clases || []).slice(0, 3).map(porEscrito);
  const hechos = Object.entries(e?.combos || {}).sort((a, b) => b[1].fecha.localeCompare(a[1].fecha)).slice(0, 6).flatMap(([id, x]) => { const c = TODOS.find((q) => q.id === id); return c ? [`${escrito(c)} (${veces(x.veces)})`] : []; });
  return [...clases, ...(hechos.length ? [`- Combos que ha entrenado con el entrenador de manoplas de la web: ${hechos.join('; ')}. Sesiones completas: ${e.sesiones || 0}.`] : [])].join('\n');
}
