// API de grupos (Netlify Functions + Netlify Blobs). Ruta pública: /api/grupos (ver netlify.toml).
//   GET                → grupos abiertos con sus próximas clases (del calendario del entrenador) y demanda AGREGADA. Sin datos personales.
//   GET  ?plazas=…     → lo mismo y, de esas llaves, las que siguen teniendo plaza (`mias`), con su clase tal como está ahora.
//   GET  ?clase=…      → esa clase en formato de calendario (.ics). Con &plaza=…, lleva el enlace para cambiarla.
//   POST               → registra una solicitud y la pasa al CRM de SML (server/gruposCrm.js).
//   POST { plaza }     → quien tiene esa plaza cambia de día ({ grupo, empieza }) o la deja libre.
import { agregar, atenderSolicitud, calendario, misPlazas } from '../../server/demand.js';
import { almacenGrupos } from '../../server/gruposAlmacen.js';
import { guardarEnCrm } from '../../server/gruposCrm.js';

const json = (status, data, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const MAX_BODY_BYTES = 16 * 1024;
const readBody = async (req) => {
  const declared = Number(req.headers.get('content-length') || 0);
  if (declared > MAX_BODY_BYTES) return { error: 413 };
  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return { error: 413 };
  try { return { value: JSON.parse(raw) }; } catch { return { error: 400 }; }
};

export default async (req) => {
  const almacen = almacenGrupos();
  const { lista, guardar } = almacen;
  const url = new URL(req.url);

  // Al CRM. Si no responde, la solicitud espera en «pendientes» y se vuelve a intentar con la siguiente visita al mapa.
  const alCrm = async (solicitudes) => {
    const fallan = [];
    for (const s of solicitudes) {
      try { await guardarEnCrm(s); } catch (error) { fallan.push(s); console.error('grupos: una solicitud no ha llegado al CRM', error?.code || error?.name || 'desconocido'); }
    }
    return fallan;
  };
  const reintentar = async ([primera, ...resto]) => { if (!(await alCrm([primera])).length) await guardar('pendientes', resto); };

  try {
    if (req.method === 'GET') {
      if (url.searchParams.has('clase')) {
        const ics = calendario(url.searchParams.get('clase'), { clases: await almacen.clases(), llave: url.searchParams.get('plaza'), origen: url.origin });
        return ics ? new Response(ics, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="grupo-sml.ics"', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : json(404, { error: 'Esa clase no existe.' });
      }
      const [registros, clases, fijas, pendientes] = await Promise.all([almacen.leer(), almacen.clases(), almacen.fijas(), lista('pendientes')]);
      if (pendientes.length) await reintentar(pendientes);
      const llaves = url.searchParams.get('plazas')?.split(',').slice(0, 20);
      return json(200, { ...agregar(registros, { clases, fijas }), ...(llaves ? { mias: misPlazas(registros, llaves, clases) } : {}) });
    }
    if (req.method === 'POST') {
      const parsed = await readBody(req);
      if (parsed.error) return json(parsed.error, { error: parsed.error === 413 ? 'Solicitud demasiado grande.' : 'Solicitud no válida.' });
      const r = await atenderSolicitud(parsed.value, almacen);
      if (r.solicitud && (await alCrm([r.solicitud])).length) await guardar('pendientes', [...await lista('pendientes'), r.solicitud]);
      return json(r.status, r.cuerpo);
    }
    return json(405, { error: 'Método no permitido.' });
  } catch (err) {
    console.error('grupos:', err?.name || 'error', String(err?.message || '').slice(0, 160));
    return json(500, { error: 'No se pudo procesar la solicitud.' });
  }
};
