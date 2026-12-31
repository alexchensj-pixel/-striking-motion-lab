// MI SML · núcleo privado. La identidad siempre sale del token Auth0 validado.
import { RUTA_ENTRENO } from './entreno.js';
export const RUTA_ME = '/api/mi-sml/me';
export const RUTA_ADMIN_CLIENTES = '/api/mi-sml/admin/clients';
export const RUTA_ADMIN_GENERAR_RUTINA = '/api/mi-sml/admin/routines/generate';
export const RUTA_ADMIN_PUBLICAR_RUTINA = '/api/mi-sml/admin/routines/publish';
export const RUTA_ADMIN_INFORME_SESION = '/api/mi-sml/admin/sessions/report';
export const RUTA_ADMIN_ANALISIS = '/api/mi-sml/admin/movement-analysis';
export const RUTA_ADMIN_PUBLICAR_ANALISIS = '/api/mi-sml/admin/movement-analysis/publish';
export const RUTA_ADMIN_GRUPOS = '/api/mi-sml/admin/groups';
export const RUTA_MANUALES = '/api/mi-sml/manuales';
export const sinFuenteDeDatos = { async obtener() { return { estado: 'not-connected' }; } };

export function tokenDe(authorization) {
  const m = /^Bearer\s+([A-Za-z0-9._~+/-]+=*)$/.exec(String(authorization ?? '').trim());
  return m ? m[1] : null;
}

const cuerpo = (status, body, extra = {}) => ({ status, body, headers: extra });
const NO_AUTH = { 'www-authenticate': 'Bearer' };

export async function atender({ method, pathname, authorization, body }, { verify, fuente = sinFuenteDeDatos, log = console.error, adminSub = '' }) {
  const generarRutinaPost = method === 'POST' && pathname === RUTA_ADMIN_GENERAR_RUTINA;
  const publicarRutinaPost = method === 'POST' && pathname === RUTA_ADMIN_PUBLICAR_RUTINA;
  const informeSesionPost = method === 'POST' && pathname === RUTA_ADMIN_INFORME_SESION;
  const analisisPost = method === 'POST' && pathname === RUTA_ADMIN_ANALISIS;
  const publicarAnalisisPost = method === 'POST' && pathname === RUTA_ADMIN_PUBLICAR_ANALISIS;
  const gruposPost = method === 'POST' && pathname === RUTA_ADMIN_GRUPOS;
  const entreno = pathname === RUTA_ENTRENO && ['POST', 'DELETE'].includes(method);
  if (method !== 'GET' && !entreno && !gruposPost && !generarRutinaPost && !publicarRutinaPost && !informeSesionPost && !analisisPost && !publicarAnalisisPost) return cuerpo(405, { error: 'method-not-allowed' }, { allow: [RUTA_ADMIN_GENERAR_RUTINA, RUTA_ADMIN_PUBLICAR_RUTINA, RUTA_ADMIN_INFORME_SESION, RUTA_ADMIN_ANALISIS, RUTA_ADMIN_PUBLICAR_ANALISIS].includes(pathname) ? 'POST' : 'GET' });
  const token = tokenDe(authorization);
  if (!token) return cuerpo(401, { error: 'unauthenticated' }, NO_AUTH);

  let identidad;
  try {
    const v = await verify(token);
    if (!v || typeof v.sub !== 'string' || !v.sub) return cuerpo(401, { error: 'invalid-session' }, NO_AUTH);
    identidad = { sub: v.sub, email: typeof v.email === 'string' ? v.email.trim().toLowerCase() : '', email_verified: v.email_verified === true };
  } catch (e) {
    if (e?.kind === 'expired') return cuerpo(401, { error: 'session-expired' }, NO_AUTH);
    if (e?.kind === 'invalid') return cuerpo(401, { error: 'invalid-session' }, NO_AUTH);
    log('mi-sml: no se pudo validar la sesión', e?.kind || e?.code || e?.name || 'desconocido');
    return cuerpo(500, { error: 'internal' });
  }

  const isAdmin = Boolean(String(adminSub || '').trim()) && identidad.sub === String(adminSub).trim();
  try {
    if (publicarRutinaPost) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      if (!body || typeof body !== 'object' || Array.isArray(body)) return cuerpo(400, { error: 'invalid-input' });
      if (typeof fuente.publicarRutina !== 'function') return cuerpo(503, { error: 'routine-publish-unavailable' });
      const r = await fuente.publicarRutina(body);
      if (r?.estado === 'invalid-input') return cuerpo(400, { error: 'invalid-input' });
      if (r?.estado === 'not-found') return cuerpo(404, { error: 'not-found' });
      if (r?.estado === 'published' && r.rutina) return cuerpo(200, { session: 'valid', data: 'routine-published', routine: r.rutina });
      return cuerpo(500, { error: 'internal' });
    }

    if (analisisPost || publicarAnalisisPost) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      if (!body || typeof body !== 'object' || Array.isArray(body)) return cuerpo(400, { error: 'invalid-input' });
      const action = analisisPost ? fuente.crearAnalisisMovimiento : fuente.publicarAnalisisMovimiento;
      if (typeof action !== 'function') return cuerpo(503, { error: 'movement-analysis-unavailable' });
      const r = await action(body);
      if (r?.estado === 'invalid-input') return cuerpo(400, { error: 'invalid-input' });
      if (r?.estado === 'not-found') return cuerpo(404, { error: 'not-found' });
      if (r?.estado === 'created' && r.analisis) return cuerpo(201, { session: 'valid', data: 'movement-analysis-created', analysis: r.analisis });
      if (r?.estado === 'published' && r.analisis) return cuerpo(200, { session: 'valid', data: 'movement-analysis-published', analysis: r.analisis });
      return cuerpo(500, { error: 'internal' });
    }

    if (informeSesionPost) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      if (!body || typeof body !== 'object' || Array.isArray(body)) return cuerpo(400, { error: 'invalid-input' });
      if (typeof fuente.crearInformeSesion !== 'function') return cuerpo(503, { error: 'session-report-unavailable' });
      const r = await fuente.crearInformeSesion(body);
      if (r?.estado === 'invalid-input') return cuerpo(400, { error: 'invalid-input' });
      if (r?.estado === 'not-found') return cuerpo(404, { error: 'contact-not-found' });
      if (r?.estado === 'created' && r.informe) return cuerpo(201, { session: 'valid', data: 'session-report-created', report: r.informe });
      return cuerpo(500, { error: 'internal' });
    }

    if (generarRutinaPost) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      if (!body || typeof body !== 'object' || Array.isArray(body)) return cuerpo(400, { error: 'invalid-input' });
      if (typeof fuente.generarRutina !== 'function') return cuerpo(503, { error: 'routine-generator-unavailable' });
      const r = await fuente.generarRutina(body);
      if (r?.estado === 'invalid-input') return cuerpo(400, { error: 'invalid-input', fields: r.fields || [] });
      if (r?.estado === 'not-found') return cuerpo(404, { error: 'contact-not-found' });
      if (r?.estado === 'not-configured') return cuerpo(503, { error: 'routine-generator-unavailable' });
      if (r?.estado === 'created' && r.rutina) return cuerpo(201, { session: 'valid', data: 'routine-draft-created', routine: r.rutina });
      return cuerpo(500, { error: 'internal' });
    }

    if (pathname === RUTA_ME) {
      const r = await fuente.obtener(identidad);
      // Sin ficha: aprende a distancia. Solo ve lo suyo, que va con su cuenta. `confirmado`: si su correo está sin confirmar, puede ser un alumno al que todavía no se le ha podido unir su ficha.
      if (r?.estado === 'forbidden' && typeof fuente.aDistancia === 'function') return cuerpo(200, { session: 'valid', data: 'distancia', entreno: await fuente.aDistancia(identidad), confirmado: Boolean(identidad.email) && identidad.email_verified });
      if (r?.estado === 'forbidden') return cuerpo(403, { error: 'forbidden' });
      if (r?.estado === 'connected' && r.client) return cuerpo(200, { session: 'valid', data: 'connected', client: r.client });
      return cuerpo(200, { session: 'valid', data: 'not-connected' });
    }

    // La clave que abre los manuales en PDF: solo el entrenador, quien tiene un bono de clases y quien ha comprado Mi SML. Una cuenta gratis o una solicitud de información, no.
    if (pathname === RUTA_MANUALES) {
      if (!isAdmin && (await fuente.obtener(identidad))?.client?.manuales !== true) return cuerpo(403, { error: 'forbidden' });
      return fuente.claveManuales ? cuerpo(200, { session: 'valid', data: 'manuals', key: fuente.claveManuales }) : cuerpo(503, { error: 'manuals-unavailable' });
    }

    // Lo que hace el alumno por su cuenta. Siempre lo suyo: el identificador sale de su sesión, nunca de lo que manda.
    if (entreno) {
      if (method === 'POST' && (!body || typeof body !== 'object' || Array.isArray(body))) return cuerpo(400, { error: 'invalid-input' });
      if (typeof fuente.cambiarEntreno !== 'function') return cuerpo(503, { error: 'training-unavailable' });
      const r = await (method === 'DELETE' ? fuente.borrarEntreno(identidad.sub) : fuente.cambiarEntreno(identidad.sub, body));
      return r ? cuerpo(200, { session: 'valid', data: 'training', entreno: r }) : cuerpo(400, { error: 'invalid-input' });
    }

    if (pathname === RUTA_ADMIN_CLIENTES) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      const r = await fuente.listarClientes();
      return cuerpo(200, { session: 'valid', data: 'admin', clients: r.clients || [] });
    }

    if (pathname === RUTA_ADMIN_GRUPOS) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      if (gruposPost && (!body || typeof body !== 'object' || Array.isArray(body))) return cuerpo(400, { error: 'invalid-input' });
      const r = await (gruposPost ? fuente.cambiarGrupos(body) : fuente.verGrupos());
      return r ? cuerpo(200, { session: 'valid', data: 'groups', groups: r }) : cuerpo(404, { error: 'not-found' });
    }

    const m = /^\/api\/mi-sml\/admin\/clients\/([^/]+)$/.exec(pathname || '');
    if (m) {
      if (!isAdmin) return cuerpo(403, { error: 'forbidden' });
      const r = await fuente.obtenerPorContactoId(m[1]);
      if (r?.estado === 'not-found') return cuerpo(404, { error: 'not-found' });
      if (r?.estado === 'connected' && r.client) return cuerpo(200, { session: 'valid', data: 'connected', client: r.client });
      return cuerpo(404, { error: 'not-found' });
    }

    if (pathname && pathname.startsWith('/api/mi-sml/')) return cuerpo(404, { error: 'not-found' });
    return cuerpo(404, { error: 'not-found' });
  } catch (e) {
    log('mi-sml: fallo en la fuente de datos', e?.code || e?.name || 'desconocido');
    return cuerpo(500, { error: 'internal' });
  }
}

export const cabeceras = (extra = {}) => ({
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  vary: 'Authorization',
  ...extra,
});

