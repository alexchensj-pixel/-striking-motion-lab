// Cliente de la API de grupos. Única fuente de los horarios y de la demanda: aquí no hay grupos escritos a mano, contadores locales ni datos de muestra.
// Producción: Netlify Function (netlify/functions/grupos.mjs), que los lee del calendario del entrenador. Desarrollo: middleware en memoria de vite.config.js.
import { DIAS, HORAS, ZONAS } from './Grupos.js';

const URL = '/api/grupos';

// Cada clase con su grupo entero, que en la respuesta va aparte para no repetirlo.
export function gruposDesdeApi(d) {
  if (![d?.combinaciones, d?.grupos, d?.clases].every(Array.isArray)) throw new Error('demanda');
  const grupos = new Map(d.grupos.map((g) => [g.id, g]));
  return { combinaciones: d.combinaciones, clases: d.clases.map((c) => ({ ...c, grupo: grupos.get(c.grupo) })).filter((c) => c.grupo), mias: Array.isArray(d.mias) ? d.mias : [] };
}

// `llaves`: las de las plazas que esta persona tiene guardadas. `mias` trae las que siguen siendo suyas, con su clase tal como está ahora.
export async function cargarDemanda(llaves = []) {
  const r = await fetch(llaves.length ? `${URL}?plazas=${encodeURIComponent(llaves.join(','))}` : URL, { headers: { accept: 'application/json' }, cache: 'no-store' });
  if (!r.ok) throw new Error('demanda');
  return gruposDesdeApi(await r.json());
}

// La clase para guardarla en el calendario del móvil, con el enlace para cambiarla.
export const enlaceCalendario = (clase, llave) => `${URL}?clase=${encodeURIComponent(clase)}${llave ? `&plaza=${encodeURIComponent(llave)}` : ''}`;

// La llave de una clase es «grupo|día que le toca». Ese día puede no ser el de su fecha, si el entrenador la ha movido.
export const partesDe = (id) => { const [grupo, empieza] = id.split('|'); return { grupo, empieza }; };
// Quien ya tiene plaza cambia de día (`clase`) o la deja libre (sin `clase`).
export const cambiarPlaza = (llave, clase) => enviarSolicitud({ plaza: llave, ...(clase ? partesDe(clase.id) : {}) });

// Quien busca grupo lo comparte con su gente: el enlace abre el buscador en ese barrio, ese día y esa hora. Vale también solo con el barrio.
export const enlaceGrupo = (...partes) => `${window.location.origin}/?grupo=${encodeURIComponent(partes.join('|'))}`;
export function grupoDelEnlace() {
  const enlace = new URLSearchParams(window.location.search).get('grupo');
  if (enlace === null) return null;
  window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  const [zona, dia, hora] = enlace.split('|');
  if (!ZONAS.some((z) => z.id === zona)) return null;
  return DIAS.some(([id]) => id === dia) && HORAS.includes(hora) ? { zona, dia, hora } : { zona };
}

// Desde la página de un barrio, al calendario con el barrio ya puesto: «/?barrio=metropolitano#calendario».
export function barrioDelEnlace() {
  const enlace = new URLSearchParams(window.location.search).get('barrio');
  if (enlace === null) return '';
  window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  return ZONAS.find((z) => z.id === enlace)?.nombre ?? '';
}

// Devuelve { ok:true, mejor, plaza } o { ok:false, codigo, error } (mensaje ya legible).
export async function enviarSolicitud(datos) {
  try {
    const r = await fetch(URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) });
    const d = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, mejor: d.mejor, plaza: d.plaza } : { ok: false, codigo: d.codigo, error: d.error || 'No se pudo registrar la solicitud.' };
  } catch {
    return { ok: false, error: 'No se ha podido conectar. Inténtalo de nuevo.' };
  }
}
