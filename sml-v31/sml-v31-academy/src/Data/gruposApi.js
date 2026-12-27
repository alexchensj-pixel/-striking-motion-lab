// Cliente de la API de demanda grupal. Única fuente de datos del buscador: no hay contadores locales ni datos de muestra.
// Producción: Netlify Function (netlify/functions/grupos.mjs). Desarrollo: middleware en memoria de vite.config.js.
const URL = '/api/grupos';

// `llaves`: las de las plazas que esta persona tiene guardadas. `mias` trae las que siguen siendo suyas.
export async function cargarDemanda(llaves = []) {
  const r = await fetch(llaves.length ? `${URL}?plazas=${encodeURIComponent(llaves.join(','))}` : URL, { headers: { accept: 'application/json' }, cache: 'no-store' });
  if (!r.ok) throw new Error('demanda');
  const d = await r.json();
  if (!Array.isArray(d?.combinaciones)) throw new Error('demanda');
  return { combinaciones: d.combinaciones, llenas: Array.isArray(d.llenas) ? d.llenas : [], mias: Array.isArray(d.mias) ? d.mias : [] };
}

// La clase para guardarla en el calendario del móvil, con el enlace para cambiarla.
export const enlaceCalendario = (clase, llave) => `${URL}?clase=${encodeURIComponent(clase)}${llave ? `&plaza=${encodeURIComponent(llave)}` : ''}`;

// Quien ya tiene plaza cambia de día (`clase`) o la deja libre (sin `clase`).
export const cambiarPlaza = (llave, clase) => enviarSolicitud({ plaza: llave, ...(clase ? { grupo: clase.grupo.id, empieza: clase.fecha } : {}) });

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
