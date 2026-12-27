// API de grupos (Netlify Functions + Netlify Blobs). Ruta pública: /api/grupos (ver netlify.toml).
//   GET                → demanda AGREGADA y clases sin plazas (sin datos personales).
//   GET  ?plazas=…     → lo mismo y, de esas llaves, las que siguen teniendo plaza (`mias`).
//   GET  ?clase=…      → esa clase en formato de calendario (.ics). Con &plaza=…, lleva el enlace para cambiarla.
//   POST               → registra una solicitud y la pasa al CRM de SML (server/gruposCrm.js).
//   POST { plaza }     → quien tiene esa plaza cambia de día ({ grupo, empieza }) o la deja libre.
//   GET  ?vista=admin  → solicitudes con contacto. Requiere cabecera x-sml-admin = SML_ADMIN_TOKEN.
//   PUT  (admin)       → { clave, confirmado: true|false } marca/desmarca «grupo confirmado por SML».
import { agregar, atenderSolicitud, calendario, misPlazas, ZONAS, DIAS, HORAS, FRECUENCIAS } from '../../server/demand.js';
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
  const leerConf = () => lista('confirmados');
  const token = process.env.SML_ADMIN_TOKEN;
  const esAdmin = !!token && req.headers.get('x-sml-admin') === token;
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
        const ics = calendario(url.searchParams.get('clase'), { llave: url.searchParams.get('plaza'), origen: url.origin });
        return ics ? new Response(ics, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="grupo-sml.ics"', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : json(404, { error: 'Esa clase no existe.' });
      }
      if (url.searchParams.get('vista') === 'admin') {
        if (!esAdmin) return json(401, { error: 'No autorizado.' });
        return json(200, { solicitudes: await almacen.leer(), confirmados: await leerConf(), pendientes: (await lista('pendientes')).length });
      }
      const [registros, confirmados, fijas, pendientes] = await Promise.all([almacen.leer(), leerConf(), almacen.fijas(), lista('pendientes')]);
      if (pendientes.length) await reintentar(pendientes);
      const llaves = url.searchParams.get('plazas')?.split(',').slice(0, 20);
      return json(200, { ...agregar(registros, { confirmados, fijas }), ...(llaves ? { mias: misPlazas(registros, llaves) } : {}) });
    }
    if (req.method === 'POST') {
      const parsed = await readBody(req);
      if (parsed.error) return json(parsed.error, { error: parsed.error === 413 ? 'Solicitud demasiado grande.' : 'Solicitud no válida.' });
      const r = await atenderSolicitud(parsed.value, almacen);
      if (r.solicitud && (await alCrm([r.solicitud])).length) await guardar('pendientes', [...await lista('pendientes'), r.solicitud]);
      return json(r.status, r.cuerpo);
    }
    if (req.method === 'PUT') {
      if (!esAdmin) return json(401, { error: 'No autorizado.' });
      const parsed = await readBody(req);
      if (parsed.error) return json(parsed.error, { error: parsed.error === 413 ? 'Solicitud demasiado grande.' : 'Solicitud no válida.' });
      const { clave, confirmado } = parsed.value || {};
      const [zona, dia, hora, frecuenciaRaw, ...extra] = String(clave ?? '').split('|');
      const frecuencia = Number(frecuenciaRaw);
      if (extra.length || !ZONAS.includes(zona) || !DIAS.includes(dia) || !HORAS.includes(hora) || !FRECUENCIAS.includes(frecuencia) || typeof confirmado !== 'boolean') {
        return json(400, { error: 'Datos de confirmación no válidos.' });
      }
      const set = new Set(await leerConf());
      confirmado ? set.add([zona, dia, hora, frecuencia].join('|')) : set.delete([zona, dia, hora, frecuencia].join('|'));
      await guardar('confirmados', [...set]);
      return json(200, { ok: true });
    }
    return json(405, { error: 'Método no permitido.' });
  } catch (err) {
    console.error('grupos:', err?.name || 'error', String(err?.message || '').slice(0, 160));
    return json(500, { error: 'No se pudo procesar la solicitud.' });
  }
};
