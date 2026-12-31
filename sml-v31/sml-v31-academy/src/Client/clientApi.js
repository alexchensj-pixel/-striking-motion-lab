// MI SML · CAPA DE DATOS Y SESIÓN DEL CLIENTE
//
// CLIENTE → AUTH0 → API PRIVADA MI SML → AIRTABLE
//
// Este archivo gestiona la autenticación y las peticiones a la API privada.
// No accede directamente a Airtable ni guarda tokens en localStorage o sessionStorage.
//
// VARIABLES DE ENTORNO:
// VITE_AUTH0_DOMAIN
// VITE_AUTH0_CLIENT_ID
// VITE_AUTH0_AUDIENCE
//
// La API debe usar el mismo dominio y audience en el servidor.
const env = import.meta.env || {};
const DOMAIN = (env.VITE_AUTH0_DOMAIN || '').trim();
const CLIENT_ID = (env.VITE_AUTH0_CLIENT_ID || '').trim();
const AUDIENCE = (env.VITE_AUTH0_AUDIENCE || '').trim();
export const API_BASE = '/api/mi-sml';
const RUTA = '/mi-sml';
const LOGGED_OUT_KEY = 'sml-mi-sml-logged-out';
const hasExplicitLogout = () => {
  try {
    return window.sessionStorage.getItem(LOGGED_OUT_KEY) === '1';
  } catch {
    return false;
  }
};
const clearExplicitLogout = () => {
  try {
    window.sessionStorage.removeItem(LOGGED_OUT_KEY);
  } catch {
    // El almacenamiento puede no estar disponible.
  }
};
export const isAuthConfigured = () => Boolean(DOMAIN && CLIENT_ID);
export class ClientApiError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'ClientApiError';
    this.code = code;
  }
}
// ------------------------------------------------------------
// AUTH0
// ------------------------------------------------------------
let ready = null;
const volvemosDeAuth0 = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has('state') && (q.has('code') || q.has('error'));
};
const limpiarUrl = () => {
  try {
    window.history.replaceState({}, '', RUTA);
  } catch {
    // La limpieza de URL no debe ocultar el resultado de Auth0.
  }
};
function iniciar() {
  if (!isAuthConfigured()) {
    return Promise.reject(
      new ClientApiError('auth-not-configured')
    );
  }
  if (!ready) {
    ready = (async () => {
      // Usamos Auth0Client directamente para evitar la comprobación
      // silenciosa automática que realiza createAuth0Client().
      // Primero procesamos el callback, si lo hay.
      const { Auth0Client } = await import('@auth0/auth0-spa-js');
      const client = new Auth0Client({
        domain: DOMAIN,
        clientId: CLIENT_ID,
        cacheLocation: 'memory',
        authorizationParams: {
          redirect_uri: `${window.location.origin}${RUTA}`,
          ...(AUDIENCE ? { audience: AUDIENCE } : {}),
        },
      });
      if (volvemosDeAuth0()) {
        let destino = RUTA;
        try {
          const callback = await client.handleRedirectCallback();
          const returnTo = callback?.appState?.returnTo;
          if (
            typeof returnTo === 'string' &&
            returnTo.startsWith('/') &&
            !returnTo.startsWith('//')
          ) {
            destino = returnTo;
          }
        } finally {
          limpiarUrl();
        }
        // No recargamos la página si Auth0 ya nos ha devuelto
        // a la ruta correcta. Así evitamos perder la caché en memoria.
        if (destino !== window.location.pathname) {
          window.location.replace(destino);
        }
      }
      return client;
    })().catch((error) => {
      ready = null;
      if (error instanceof ClientApiError) {
        throw error;
      }
      throw new ClientApiError('auth-failed');
    });
  }
  return ready;
}
// ------------------------------------------------------------
// ESTADO DE SESIÓN
// ------------------------------------------------------------
export async function getSession() {
  if (!isAuthConfigured() || hasExplicitLogout()) {
    return { authenticated: false };
  }
  const client = await iniciar();
  return {
    authenticated: await client.isAuthenticated(),
  };
}
// ------------------------------------------------------------
// INICIAR SESIÓN
// ------------------------------------------------------------
// `nueva`: para quien todavía no tiene cuenta; se abre directamente la pantalla de crearla.
export async function signIn(returnTo = RUTA, { nueva = false } = {}) {
  clearExplicitLogout();
  const client = await iniciar();
  const destino =
    typeof returnTo === 'string' &&
    returnTo.startsWith('/') &&
    !returnTo.startsWith('//')
      ? returnTo
      : RUTA;
  try {
    await client.loginWithRedirect({
      ...(nueva && { authorizationParams: { screen_hint: 'signup' } }),
      appState: {
        returnTo: destino,
      },
    });
  } catch {
    throw new ClientApiError('auth-failed');
  }
}
// ------------------------------------------------------------
// CERRAR SESIÓN
// ------------------------------------------------------------
export async function closeSession() {
  if (!isAuthConfigured()) {
    throw new ClientApiError('auth-not-configured');
  }
  const client = await iniciar();
  try {
    window.sessionStorage.setItem(LOGGED_OUT_KEY, '1');
  } catch {
    // Auth0 seguirá intentando cerrar la sesión.
  }
  try {
    await client.logout({
      logoutParams: {
        returnTo: `${window.location.origin}${RUTA}`,
      },
    });
  } catch {
    clearExplicitLogout();
    throw new ClientApiError('auth-failed');
  }
}
export const signOut = closeSession;
// ------------------------------------------------------------
// VIGILANCIA DE SESIÓN
// ------------------------------------------------------------
export function watchSession(onEnded) {
  if (!isAuthConfigured()) {
    return () => {};
  }
  let parado = false;
  const comprobar = async () => {
    if (parado || document.visibilityState !== 'visible') {
      return;
    }
    try {
      const client = await iniciar();
      await client.getTokenSilently();
    } catch (error) {
      if (
        !parado &&
        [
          'login_required',
          'consent_required',
          'missing_refresh_token',
        ].includes(error?.error)
      ) {
        onEnded();
      }
    }
  };
  document.addEventListener('visibilitychange', comprobar);
  const id = window.setInterval(
    comprobar,
    5 * 60 * 1000
  );
  return () => {
    parado = true;
    document.removeEventListener(
      'visibilitychange',
      comprobar
    );
    window.clearInterval(id);
  };
}
// ------------------------------------------------------------
// TOKEN DE ACCESO A LA API
// ------------------------------------------------------------
export async function getAccessToken() {
  if (!AUDIENCE) {
    throw new ClientApiError('api-not-configured');
  }
  const client = await iniciar();
  try {
    return await client.getTokenSilently();
  } catch {
    throw new ClientApiError('unauthenticated');
  }
}
// El correo de la cuenta con la que ha entrado: ahí le llega la confirmación de la clase que reserva. '' si la cuenta no lo da.
export async function getMyEmail() {
  const client = await iniciar();
  return (await client.getUser())?.email || '';
}
// ------------------------------------------------------------
// DATOS DEL CLIENTE AUTENTICADO
// ------------------------------------------------------------
// 5xx: ha fallado el servidor, no la conexión de quien entra, y así se le dice.
const falloDe = (res) => res.status >= 500 ? 'server-error' : 'request-failed';
export async function getCurrentClient() {
  const session = await getSession();
  if (!session.authenticated) {
    throw new ClientApiError('unauthenticated');
  }
  const token = await getAccessToken();
  let res;
  try {
    res = await fetch(`${API_BASE}/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      credentials: 'omit',
    });
  } catch {
    throw new ClientApiError('request-failed');
  }
  if (res.status === 401) {
    throw new ClientApiError('unauthenticated');
  }
  if (res.status === 403) {
    throw new ClientApiError('forbidden');
  }
  if (!res.ok) {
    throw new ClientApiError(falloDe(res));
  }
  let body = null;
  try {
    body = await res.json();
  } catch {
    // La API debe devolver JSON.
  }
  if (body?.session !== 'valid') {
    throw new ClientApiError('request-failed');
  }
  if (body.data === 'connected' && body.client) {
    return body.client;
  }
  // Tiene cuenta y no tiene ficha: aprende a distancia.
  if (body.data === 'distancia') return { distancia: true, entreno: body.entreno || null, confirmado: body.confirmado === true };
  throw new ClientApiError('not-connected');
}
// ------------------------------------------------------------
// FUNCIONES DE ADMINISTRACIÓN
// ------------------------------------------------------------
export async function getAdminClients() {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/admin/clients`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
    credentials: 'omit',
  });
  if (res.status === 403) {
    throw new ClientApiError('forbidden');
  }
  if (!res.ok) {
    throw new ClientApiError(falloDe(res));
  }
  const body = await res.json();
  if (body?.data !== 'admin') {
    throw new ClientApiError('request-failed');
  }
  return body.clients || [];
}
export async function getAdminClient(contactoId) {
  if (!contactoId) {
    throw new ClientApiError('request-failed');
  }
  const token = await getAccessToken();
  const res = await fetch(
    `${API_BASE}/admin/clients/${encodeURIComponent(contactoId)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      credentials: 'omit',
    }
  );
  if (res.status === 403) {
    throw new ClientApiError('forbidden');
  }
  if (res.status === 404) {
    throw new ClientApiError('not-found');
  }
  if (!res.ok) {
    throw new ClientApiError('request-failed');
  }
  const body = await res.json();
  if (body?.data !== 'connected' || !body.client) {
    throw new ClientApiError('request-failed');
  }
  return body.client;
}

// Apuntados a los grupos desde la web. Sin cambio, solo los lee; con { quitar } o { grupo, fijas }, lo cambia y devuelve la lista ya al día.
export async function adminGroups(cambio) {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/admin/groups`, { ...(cambio && { method: 'POST', body: JSON.stringify(cambio) }), headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' }, cache: 'no-store', credentials: 'omit' });
  const body = res.ok ? await res.json().catch(() => null) : null;
  if (body?.data !== 'groups' || !body.groups) throw new ClientApiError(res.status === 403 ? 'forbidden' : 'request-failed');
  return body.groups;
}

// Lo que el alumno hace por su cuenta: { clase } lo que ha salido en su vídeo, { combos, sesion } lo que ha entrenado. Sin nada, lo borra todo. Devuelve cómo queda.
export async function saveTraining(cambio) {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/entreno`, { method: cambio ? 'POST' : 'DELETE', ...(cambio && { body: JSON.stringify(cambio) }), headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' }, cache: 'no-store', credentials: 'omit' });
  const body = res.ok ? await res.json().catch(() => null) : null;
  if (body?.data !== 'training' || !body.entreno) throw new ClientApiError(res.status === 401 ? 'unauthenticated' : 'request-failed');
  return body.entreno;
}

// La clave que abre los manuales en PDF. Solo la recibe quien tiene bono o ha comprado Mi SML.
export async function getManualsKey() {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/manuales`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, cache: 'no-store', credentials: 'omit' });
  const body = res.ok ? await res.json().catch(() => null) : null;
  if (!body?.key) throw new ClientApiError(res.status === 401 ? 'unauthenticated' : res.status === 403 ? 'forbidden' : 'request-failed');
  return body.key;
}

export async function getStudentCoach() {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/coach`, { headers:{ Authorization:`Bearer ${token}`, Accept:'application/json' }, cache:'no-store', credentials:'omit' });
  if (!res.ok) throw new ClientApiError(res.status === 401 ? 'unauthenticated' : 'request-failed');
  return res.json();
}
export async function deleteStudentCoach() {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/coach`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}`, Accept:'application/json' }, cache:'no-store', credentials:'omit' });
  if (!res.ok) throw new ClientApiError(res.status === 401 ? 'unauthenticated' : 'request-failed');
}
export async function sendStudentCoachMessage(payload, { onChunk, timeoutMs = 60000 } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = window.setTimeout(() => { timedOut = true; controller.abort(); reject(new ClientApiError('coach-timeout')); }, timeoutMs);
  });
  try {
    const token = await Promise.race([getAccessToken(), timeout]);
    const res = await Promise.race([fetch(`${API_BASE}/coach`, {
      method:'POST', headers:{ Authorization:`Bearer ${token}`, Accept:'text/event-stream, application/json', 'Content-Type':'application/json' },
      body:JSON.stringify(payload), cache:'no-store', credentials:'omit', signal:controller.signal
    }), timeout]);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ClientApiError(res.status === 401 ? 'unauthenticated' : body.error || 'coach-generation-failed');
    }
    if (!res.body || !res.headers.get('content-type')?.includes('text/event-stream')) return res.json();
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalResult = null;
    while (true) {
      const { value, done } = await Promise.race([reader.read(), timeout]);
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) >= 0) {
        const event = buffer.slice(0, boundary).trim(); buffer = buffer.slice(boundary + 2);
        const data = event.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trim()).join('\n');
        if (!data) continue;
        let packet; try { packet = JSON.parse(data); } catch { continue; }
        if (packet.delta) onChunk?.(packet.delta);
        if (packet.done) finalResult = packet.result;
        if (packet.error) throw new ClientApiError(packet.error);
      }
      if (done) break;
    }
    if (!finalResult) throw new ClientApiError('coach-stream-incomplete');
    return finalResult;
  } catch (error) {
    if (timedOut || error?.name === 'AbortError') throw new ClientApiError('coach-timeout');
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    controller.abort();
  }
}
