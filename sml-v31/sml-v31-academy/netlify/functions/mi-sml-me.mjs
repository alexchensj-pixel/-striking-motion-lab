import { getStore } from '@netlify/blobs';
import { atender, cabeceras } from '../../server/miSml.js';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import * as airtable from '../../server/miSmlAirtable.js';
import { generarBorradorRutina } from '../../server/miSmlRutinas.js';
import { almacenEntreno, RUTA_ENTRENO } from '../../server/entreno.js';
import { almacenGrupos } from '../../server/gruposAlmacen.js';
import { cambiarGrupos, verGrupos } from '../../server/gruposPanel.js';
import { almacenVisitas, verVisitas } from '../../server/visitas.js';
let verify = null;
const entreno = () => almacenEntreno(getStore('mi-sml-entreno'));
// Lo que ha hecho por su cuenta va con su ficha. Si no se puede leer, la ficha sale igual.
const loSuyo = async (sub) => { try { return sub ? await entreno().lee(sub) : null; } catch (e) { console.error('mi-sml: no se ha podido leer lo que ha entrenado', e?.name || 'desconocido'); return null; } };
// Con los grupos van las visitas de la web. Si no se pueden contar, los grupos salen igual.
const visitas = async (contexto) => { try { return await verVisitas(getStore(almacenVisitas(contexto))); } catch (e) { console.error('mi-sml: no se han podido contar las visitas', e?.name || 'desconocido'); return null; } };
const con = (r, hecho) => (r?.client ? { ...r, client: { ...r.client, entreno: hecho } } : r);
const responder = (r) => new Response(JSON.stringify(r.body), { status: r.status, headers: cabeceras(r.headers) });
export default async (req, context) => {
  try {
    if (!authConfigurado()) return responder({ status: 500, body: { error: 'internal' } });
    verify ||= crearVerificador();
    const pathname = new URL(req.url).pathname;
    let body;
    if (req.method === 'POST' && (pathname === RUTA_ENTRENO || pathname === '/api/mi-sml/admin/groups' || pathname === '/api/mi-sml/admin/routines/generate' || pathname === '/api/mi-sml/admin/routines/publish' || pathname === '/api/mi-sml/admin/sessions/report' || pathname === '/api/mi-sml/admin/movement-analysis' || pathname === '/api/mi-sml/admin/movement-analysis/publish')) {
      try { body = await req.json(); } catch { return responder({ status: 400, body: { error: 'invalid-input' } }); }
    }
    return responder(await atender(
      { method: req.method, pathname, authorization: req.headers.get('authorization'), body },
      { verify, adminSub: process.env.ADMIN_AUTH0_SUB, fuente: {
        obtener: async (id) => con(...await Promise.all([airtable.obtener(id), loSuyo(id.sub)])),
        claveManuales: process.env.SML_MANUALES_CLAVE || '',
        aDistancia: (id) => loSuyo(id.sub),
        listarClientes: airtable.listarClientes,
        obtenerPorContactoId: async (id) => { const r = await airtable.obtenerPorContactoId(id); return con(r, await loSuyo(r?.sub)); },
        cambiarEntreno: (sub, cambio) => entreno().cambia(sub, cambio), borrarEntreno: (sub) => entreno().borra(sub),
        generarRutina: (input) => generarBorradorRutina(input, { persist: airtable.crearBorradorRutina }),
        publicarRutina: (input) => airtable.publicarRutina(input),
        crearInformeSesion: (input) => airtable.crearInformeSesion(input),
        crearAnalisisMovimiento: (input) => airtable.crearAnalisisMovimiento(input),
        publicarAnalisisMovimiento: (input) => airtable.publicarAnalisisMovimiento(input),
        verGrupos: async () => { const [g, web] = await Promise.all([verGrupos(almacenGrupos()), visitas(context?.deploy?.context)]); return { ...g, web }; },
        cambiarGrupos: (cambio) => cambiarGrupos(cambio, almacenGrupos()),
      } },
    ));
  } catch (err) {
    console.error('mi-sml: error interno', err?.name || 'desconocido');
    return responder({ status: 500, body: { error: 'internal' } });
  }
};

