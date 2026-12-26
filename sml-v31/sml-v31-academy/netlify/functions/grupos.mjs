// API de demanda grupal (Netlify Functions + Netlify Blobs). Ruta pública: /api/grupos (ver netlify.toml).
//   GET                → demanda AGREGADA (sin datos personales).
//   POST               → registra una solicitud.
//   GET  ?vista=admin  → solicitudes con contacto. Requiere cabecera x-sml-admin = SML_ADMIN_TOKEN.
//   PUT  (admin)       → { clave, confirmado: true|false } marca/desmarca «grupo confirmado por SML».
import { getStore } from '@netlify/blobs';
import { agregar, registrar, ZONAS, DIAS, HORAS, FRECUENCIAS } from '../../server/demand.js';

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
  const store = getStore('sml-grupos');
  const almacen = {
    leer: async () => (await store.get('solicitudes', { type: 'json' })) ?? [],
    escribir: (r) => store.setJSON('solicitudes', r),
  };
  const leerConf = async () => (await store.get('confirmados', { type: 'json' })) ?? [];
  const token = process.env.SML_ADMIN_TOKEN;
  const esAdmin = !!token && req.headers.get('x-sml-admin') === token;
  const url = new URL(req.url);

  try {
    if (req.method === 'GET') {
      if (url.searchParams.get('vista') === 'admin') {
        if (!esAdmin) return json(401, { error: 'No autorizado.' });
        return json(200, { solicitudes: await almacen.leer(), confirmados: await leerConf() });
      }
      return json(200, agregar(await almacen.leer(), await leerConf()));
    }
    if (req.method === 'POST') {
      const parsed = await readBody(req);
      if (parsed.error) return json(parsed.error, { error: parsed.error === 413 ? 'Solicitud demasiado grande.' : 'Solicitud no válida.' });
      const r = await registrar(parsed.value, almacen);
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
      await store.setJSON('confirmados', [...set]);
      return json(200, { ok: true });
    }
    return json(405, { error: 'Método no permitido.' });
  } catch (err) {
    console.error(err);
    return json(500, { error: 'No se pudo procesar la solicitud.' });
  }
};
