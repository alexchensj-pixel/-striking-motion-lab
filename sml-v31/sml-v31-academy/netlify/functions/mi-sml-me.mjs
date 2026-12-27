import { atender, cabeceras } from '../../server/miSml.js';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import * as airtable from '../../server/miSmlAirtable.js';
import { generarBorradorRutina } from '../../server/miSmlRutinas.js';
import { almacenGrupos } from '../../server/gruposAlmacen.js';
import { paraEntrenador, quitar } from '../../server/demand.js';
let verify = null;
const responder = (r) => new Response(JSON.stringify(r.body), { status: r.status, headers: cabeceras(r.headers) });
export default async (req) => {
  try {
    if (!authConfigurado()) return responder({ status: 500, body: { error: 'internal' } });
    verify ||= crearVerificador();
    const pathname = new URL(req.url).pathname;
    let body;
    if (req.method === 'POST' && (pathname === '/api/mi-sml/admin/groups/remove' || pathname === '/api/mi-sml/admin/routines/generate' || pathname === '/api/mi-sml/admin/routines/publish' || pathname === '/api/mi-sml/admin/sessions/report' || pathname === '/api/mi-sml/admin/movement-analysis' || pathname === '/api/mi-sml/admin/movement-analysis/publish')) {
      try { body = await req.json(); } catch { return responder({ status: 400, body: { error: 'invalid-input' } }); }
    }
    return responder(await atender(
      { method: req.method, pathname, authorization: req.headers.get('authorization'), body },
      { verify, adminSub: process.env.ADMIN_AUTH0_SUB, fuente: {
        obtener: airtable.obtener, listarClientes: airtable.listarClientes, obtenerPorContactoId: airtable.obtenerPorContactoId,
        generarRutina: (input) => generarBorradorRutina(input, { persist: airtable.crearBorradorRutina }),
        publicarRutina: (input) => airtable.publicarRutina(input),
        crearInformeSesion: (input) => airtable.crearInformeSesion(input),
        crearAnalisisMovimiento: (input) => airtable.crearAnalisisMovimiento(input),
        publicarAnalisisMovimiento: (input) => airtable.publicarAnalisisMovimiento(input),
        listarGrupos: async () => paraEntrenador(await almacenGrupos().leer()),
        quitarDeGrupo: async (envio) => { const almacen = almacenGrupos(); const quedan = quitar(await almacen.leer(), envio); if (!quedan) return null; await almacen.escribir(quedan); return paraEntrenador(quedan); },
      } },
    ));
  } catch (err) {
    console.error('mi-sml: error interno', err?.name || 'desconocido');
    return responder({ status: 500, body: { error: 'internal' } });
  }
};

