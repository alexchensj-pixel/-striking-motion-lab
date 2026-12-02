import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';

const STORE_NAME = 'mi-sml-movement-analysis-videos';
const contextName = () => String(process.env.CONTEXT || 'production').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 40) || 'production';
const ownerKey = (sub) => createHash('sha256').update(sub).digest('hex').slice(0, 32);
const store = () => getStore({ name: STORE_NAME, region: 'eu-central-1' });
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const tokenFrom = (header) => /^Bearer\s+([A-Za-z0-9._~+/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
let verify;
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401, { 'WWW-Authenticate': 'Bearer' }) };
  try {
    verify ||= crearVerificador();
    const user = await verify(token);
    if (!user?.sub) return { error: json({ error: 'unauthenticated' }, 401) };
    return { user };
  } catch {
    return { error: json({ error: 'unauthenticated' }, 401) };
  }
}
export default async (req, context) => {
  if (req.method !== 'GET') return json({ error: 'method-not-allowed' }, 405, { Allow: 'GET' });
  const auth = await identity(req);
  if (auth.error) return auth.error;
  const id = String(context.params?.id || '');
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json({ error: 'not-found' }, 404);
  const uploads = store();
  const { blobs } = await uploads.list({ prefix: contextName() + '/' + ownerKey(auth.user.sub) + '/' });
  const match = blobs.find((blob) => blob.key.includes('/' + id + '.'));
  if (!match) return json({ error: 'not-found' }, 404);
  const metadata = await uploads.getMetadata(match.key);
  if (metadata?.ownerSub !== auth.user.sub || metadata?.id !== id) return json({ error: 'not-found' }, 404);
  return json({
    id,
    analysisStatus: metadata.analysisStatus || 'uploaded',
    analysisError: metadata.analysisError || null,
    analysis: metadata.analysis || null,
    modelVersion: metadata.modelVersion || null,
    reviewStatus: metadata.analysis?.reviewStatus || null,
  });
};
export const config = { path: '/api/mi-sml/movement-analysis/:id/report' };