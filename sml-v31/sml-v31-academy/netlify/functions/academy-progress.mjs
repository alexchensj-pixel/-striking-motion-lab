import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import { tokenDe } from '../../server/miSml.js';
import { almacenCurso } from '../../server/curso.js';

const json = (status, body, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store, private',
    'x-content-type-options': 'nosniff',
    vary: 'Authorization',
    ...extra,
  },
});

let verify = null;

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json(405, { error: 'method-not-allowed' }, { allow: 'GET, POST' });
  }
  if (!authConfigurado()) return json(503, { error: 'access-not-configured' });

  const token = tokenDe(req.headers.get('authorization'));
  if (!token) return json(401, { error: 'unauthenticated' }, { 'www-authenticate': 'Bearer' });

  let identity;
  try {
    verify ||= crearVerificador();
    identity = await verify(token);
    if (!identity || !identity.sub) return json(401, { error: 'invalid-session' }, { 'www-authenticate': 'Bearer' });
  } catch (error) {
    if (error && (error.kind === 'expired' || error.kind === 'invalid')) {
      return json(401, { error: 'invalid-session' }, { 'www-authenticate': 'Bearer' });
    }
    console.error('academy-progress: auth verification failed', error && (error.kind || error.name) || 'unknown');
    return json(500, { error: 'internal' });
  }

  try {
    const curso = almacenCurso(getStore('mi-sml-entreno'));
    if (req.method === 'GET') {
      const result = await curso.leer(identity);
      return json(200, { data: 'connected', ...result });
    }

    const raw = await req.text();
    if (raw.length > 50000) return json(413, { error: 'payload-too-large' });
    let body;
    try { body = JSON.parse(raw); } catch { return json(400, { error: 'invalid-json' }); }
    const result = await curso.guardar(identity, body && body.progress);
    return json(200, { data: 'saved', savedAt: result.savedAt });
  } catch (error) {
    const code = error && error.code;
    if (code === 'INVALID_PROGRESS') return json(400, { error: 'invalid-progress' });
    if (code === 'ACADEMY_ACCESS_DENIED') return json(403, { error: 'access-not-granted' });
    if (code === 'ACADEMY_ID_CONFLICT' || code === 'ACADEMY_ID_NOT_UNIQUE' || code === 'ACADEMY_EMAIL_NOT_UNIQUE') {
      return json(409, { error: 'account-link-conflict' });
    }
    if (code === 'AIRTABLE_NOT_CONFIGURED') return json(503, { error: 'storage-not-configured' });
    console.error('academy-progress: request failed', code || error && error.name || 'unknown');
    return json(500, { error: 'internal' });
  }
};
