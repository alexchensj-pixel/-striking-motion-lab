// POST /api/visitas → una visita más, con los pasos que ha dado. La manda la propia página al cerrarse (src/Data/visita.js) y no espera respuesta.
import { getStore } from '@netlify/blobs';
import { almacenVisitas, guardarVisita } from '../../server/visitas.js';

const nada = (status) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });

export default async (req, context) => {
  if (req.method !== 'POST') return nada(405);
  if ((req.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return nada(403); // solo desde esta web
  const texto = await req.text();
  if (texto.length > 600) return nada(413);
  let body;
  try { body = JSON.parse(texto); } catch { return nada(400); }
  try { await guardarVisita(getStore(almacenVisitas(context?.deploy?.context)), body, { agente: req.headers.get('user-agent') ?? '' }); }
  catch (error) { console.error('visitas: no se ha podido guardar', error?.name || 'desconocido'); }
  return nada(204);
};
