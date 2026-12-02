import { createHash, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
const MAX_BYTES = 150 * 1024 * 1024;
const STORE_NAME = 'mi-sml-movement-analysis-videos';
const ALLOWED_TYPES = new Set(['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v']);
const DISCIPLINES = new Set(['boxeo', 'muay-thai', 'k1']);
let verify = null;
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });
const tokenFrom = (header) => /^Bearer\s+([A-Za-z0-9._~+/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
const contextName = () => String(process.env.CONTEXT || 'production').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 40) || 'production';
const ownerKey = (sub) => createHash('sha256').update(sub).digest('hex').slice(0, 32);
const store = () => getStore({ name: STORE_NAME, region: 'eu-central-1' });
const cleanName = (name) => String(name || 'training-video').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401, { 'WWW-Authenticate': 'Bearer' }) };
  try { verify ||= crearVerificador(); const user = await verify(token); if (!user?.sub) return { error: json({ error: 'unauthenticated' }, 401) }; return { user }; }
  catch (error) { if (error?.kind === 'expired' || error?.kind === 'invalid') return { error: json({ error: 'unauthenticated' }, 401) }; return { error: json({ error: 'internal' }, 500) }; }
}
const prefixFor = (sub) => `${contextName()}/${ownerKey(sub)}/`;
const keyFor = (sub, id, ext) => `${prefixFor(sub)}${id}.${ext}`;
export default async (req) => {
  const pathname = new URL(req.url).pathname;
  if (!pathname.startsWith('/api/mi-sml/movement-analysis')) return json({ error: 'not-found' }, 404);
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return json({ error: 'method-not-allowed' }, 405, { Allow: 'GET, POST, DELETE' });
  const auth = await identity(req); if (auth.error) return auth.error;
  const sub = auth.user.sub; const uploads = store();
  try {
    if (req.method === 'POST' && pathname === '/api/mi-sml/movement-analysis') {
      const length = Number(req.headers.get('content-length') || 0);
      if (length > MAX_BYTES + 1024 * 1024) return json({ error: 'file-too-large', maxBytes: MAX_BYTES }, 413);
      let form; try { form = await req.formData(); } catch { return json({ error: 'invalid-multipart' }, 400); }
      const file = form.get('video'); const discipline = String(form.get('discipline') || '').trim(); const consent = form.get('consent') === 'true';
      if (!(file instanceof File) || file.size < 1) return json({ error: 'video-required' }, 400);
      if (file.size > MAX_BYTES) return json({ error: 'file-too-large', maxBytes: MAX_BYTES }, 413);
      if (!ALLOWED_TYPES.has(file.type)) return json({ error: 'unsupported-video-type' }, 415);
      if (!DISCIPLINES.has(discipline)) return json({ error: 'invalid-discipline' }, 400);
      if (!consent) return json({ error: 'consent-required' }, 400);
      const id = randomUUID(); const ext = file.type === 'video/quicktime' ? 'mov' : file.type === 'video/webm' ? 'webm' : 'mp4';
      const metadata = { id, ownerSub: sub, discipline, fileName: cleanName(file.name), mimeType: file.type, size: file.size, createdAt: new Date().toISOString(), status: 'uploaded', analysisStatus: 'engine-not-connected', modelVersion: null, confidence: null };
      await uploads.set(keyFor(sub, id, ext), file, { metadata });
      return json({ data: 'video-uploaded', video: { id, discipline, fileName: metadata.fileName, size: metadata.size, createdAt: metadata.createdAt, status: metadata.status, analysisStatus: metadata.analysisStatus } }, 201);
    }
    if (req.method === 'GET' && pathname === '/api/mi-sml/movement-analysis') {
      const { blobs } = await uploads.list({ prefix: prefixFor(sub) }); const videos = [];
      for (const blob of blobs) { const meta = await uploads.getMetadata(blob.key); const value = meta?.metadata || {}; if (value.ownerSub !== sub || !value.id) continue; videos.push({ id: value.id, discipline: value.discipline, fileName: value.fileName, size: value.size, createdAt: value.createdAt, status: value.status, analysisStatus: value.analysisStatus, modelVersion: value.modelVersion || null, confidence: value.confidence ?? null }); }
      videos.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))); return json({ data: 'videos', videos });
    }
    const videoMatch = /^\/api\/mi-sml\/movement-analysis\/([a-f0-9-]{36})\/video$/.exec(pathname);
    if (req.method === 'GET' && videoMatch) {
      const id = videoMatch[1]; const { blobs } = await uploads.list({ prefix: prefixFor(sub) }); const match = blobs.find((b) => b.key.includes(`/${id}.`));
      if (!match) return json({ error: 'not-found' }, 404);
      const entry = await uploads.getWithMetadata(match.key, { type: 'blob' });
      if (!entry || entry.metadata?.ownerSub !== sub) return json({ error: 'not-found' }, 404);
      const mime = ALLOWED_TYPES.has(entry.metadata.mimeType) ? entry.metadata.mimeType : 'application/octet-stream';
      return new Response(entry.data, { status: 200, headers: { 'Content-Type': mime, 'Content-Length': String(entry.metadata.size || entry.data.size || 0), 'Content-Disposition': `inline; filename="${cleanName(entry.metadata.fileName)}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'none' } });
    }
    const deleteMatch = /^\/api\/mi-sml\/movement-analysis\/([a-f0-9-]{36})$/.exec(pathname);
    if (req.method === 'DELETE' && deleteMatch) {
      const id = deleteMatch[1]; const { blobs } = await uploads.list({ prefix: prefixFor(sub) }); const match = blobs.find((b) => b.key.includes(`/${id}.`));
      if (!match) return json({ error: 'not-found' }, 404); const meta = await uploads.getMetadata(match.key);
      if (meta?.metadata?.ownerSub !== sub) return json({ error: 'not-found' }, 404);
      await uploads.delete(match.key); return json({ data: 'video-deleted', id });
    }
    return json({ error: 'not-found' }, 404);
  } catch (error) { console.error('movement-analysis: storage failure', error?.name || 'unknown'); return json({ error: 'storage-unavailable' }, 503); }
};
