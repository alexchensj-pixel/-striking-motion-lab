import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { presign, prefixFor } from './lib/r2.js';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';

const STORE_NAME = 'mi-sml-movement-analysis-videos';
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
const findVideo = async (uploads, sub, id) => {
  const key = prefixFor(sub) + id + '.json';
  const meta = await uploads.getMetadata(key);
  if (meta?.metadata?.ownerSub !== sub) return null;
  const raw = await uploads.get(key, { type: 'text' });
  if (!raw) return null;
  try { const metadata = JSON.parse(raw); return metadata.ownerSub === sub && metadata.id === id ? { key, metadata } : null; } catch { return null; }
};
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const apiKey = () => globalThis.Netlify?.env?.get?.('GEMINI_API_KEY') || process.env.GEMINI_API_KEY || '';
const modelName = () => globalThis.Netlify?.env?.get?.('JAB_AI_MODEL') || process.env.JAB_AI_MODEL || 'gemini-2.5-flash';

async function uploadToGemini(bytes, mimeType, fileName, key) {
  const start = await fetch('https://generativelanguage.googleapis.com/upload/v1beta/files?key=' + encodeURIComponent(key), {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(bytes.byteLength),
      'X-Goog-Upload-Header-Content-Type': mimeType,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ file: { display_name: fileName.slice(0, 500) } }),
  });
  if (!start.ok) throw new Error('gemini-upload-start-' + start.status);
  const uploadUrl = start.headers.get('x-goog-upload-url');
  if (!uploadUrl) throw new Error('gemini-upload-url-missing');
  const uploaded = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Command': 'upload, finalize',
      'X-Goog-Upload-Offset': '0',
      'Content-Length': String(bytes.byteLength),
      'Content-Type': mimeType,
    },
    body: bytes,
  });
  const payload = await uploaded.json().catch(() => ({}));
  if (!uploaded.ok) throw new Error('gemini-upload-failed-' + uploaded.status);
  const file = payload.file || payload;
  if (!file.name || !file.uri) throw new Error('gemini-file-response-invalid');
  return file;
}

const promptFor = (discipline) => [
  'Actúa como analista técnico de deportes de combate y asistente de un entrenador humano.',
  'Analiza únicamente lo que sea visible en este vídeo de ' + discipline + '.',
  'No inventes acciones, tiempos, ángulos, impactos, fuerza, velocidad, lesiones ni datos que el vídeo no permita observar.',
  'No diagnostiques lesiones ni hagas recomendaciones médicas. No atribuyas intención o estado físico.',
  'Si la cámara, el encuadre, la oclusión o la calidad impiden evaluar algo, dilo explícitamente.',
  'Evalúa con prudencia guardia, postura, equilibrio, desplazamiento, distancia, mecánica visible de golpes, retorno a guardia y defensa si aparecen.',
  'Incluye marcas de tiempo aproximadas en segundos solo cuando puedas localizarlas con claridad.',
  'Devuelve exclusivamente JSON válido en español con esta estructura:',
  '{"summary":"resumen breve","strengths":[{"observation":"...","timestampSec":0}],"observations":[{"area":"guardia|postura|equilibrio|desplazamiento|distancia|golpeo|defensa|ritmo","observation":"hecho visible","timestampSec":0,"confidence":"alta|media|baja"}],"corrections":[{"priority":"alta|media|baja","issue":"...","cue":"instrucción concreta y breve","timestampSec":0}],"drills":[{"name":"...","purpose":"...","dose":"..."}],"limitations":["..."]}.',
  'Si no hay evidencia suficiente para un apartado, devuelve un array vacío. No incluyas puntuaciones numéricas ni clasificaciones del alumno.'
].join('\n');

async function analyzeVideo(video, mimeType, key, discipline) {
  const bytes = new Uint8Array(await video.arrayBuffer());
  const file = await uploadToGemini(bytes, mimeType, video.name || 'training-video', key);
  try {
    const fileName = file.name;
    let activeFile = file;
    const deadline = Date.now() + 8 * 60 * 1000;
    while (activeFile.state !== 'ACTIVE' && Date.now() < deadline) {
      if (activeFile.state === 'FAILED') throw new Error('gemini-video-processing-failed');
      await pause(4000);
      const status = await fetch('https://generativelanguage.googleapis.com/v1beta/' + fileName + '?key=' + encodeURIComponent(key));
      const statusBody = await status.json().catch(() => ({}));
      if (!status.ok) throw new Error('gemini-file-status-' + status.status);
      activeFile = statusBody.file || statusBody;
    }
    if (activeFile.state !== 'ACTIVE') throw new Error('gemini-video-processing-timeout');
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelName()) + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ file_data: { mime_type: mimeType, file_uri: activeFile.uri } }, { text: promptFor(discipline) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error('gemini-analysis-' + response.status);
    const raw = result.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!raw) throw new Error('gemini-empty-analysis');
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    const parsed = JSON.parse(cleaned);
    return { ...parsed, generatedAt: new Date().toISOString(), modelVersion: modelName(), reviewStatus: 'pending-coach-review' };
  } finally {
    if (file.name) {
      fetch('https://generativelanguage.googleapis.com/v1beta/' + file.name + '?key=' + encodeURIComponent(key), { method: 'DELETE' }).catch(() => {});
    }
  }
}

export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'method-not-allowed' }, 405, { Allow: 'POST' });
  const auth = await identity(req);
  if (auth.error) return auth.error;
  const sub = auth.user.sub;
  const id = String(context.params?.id || '');
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json({ error: 'not-found' }, 404);
  const uploads = store();
  const found = await findVideo(uploads, sub, id);
  if (!found) return json({ error: 'not-found' }, 404);
  const metadata = found.metadata || {};
  if (metadata.status !== 'uploaded') return json({ error: 'upload-not-complete' }, 409);
  if (metadata.analysisStatus === 'processing') return json({ data: 'analysis-already-running', id }, 202);
  const key = apiKey();
  if (!key) {
    await uploads.set(found.key, JSON.stringify({ ...metadata, analysisStatus: 'engine-not-configured', analysisError: null }), { metadata: { ownerSub: sub, id } });
    return json({ error: 'engine-not-configured', requiredEnv: 'GEMINI_API_KEY' }, 503);
  }
  await uploads.set(found.key, JSON.stringify({ ...metadata, analysisStatus: 'processing', analysisError: null, analysisStartedAt: new Date().toISOString() }), { metadata: { ownerSub: sub, id } });
  try {
    const source = await fetch(presign('GET', metadata.key, 900));
    if (!source.ok) throw new Error('r2-download-' + source.status);
    const video = new File([await source.arrayBuffer()], metadata.fileName || 'training-video', { type: metadata.mimeType || 'video/mp4' });
    const analysis = await analyzeVideo(video, metadata.mimeType || 'video/mp4', key, metadata.discipline);
    await uploads.set(found.key, JSON.stringify({
      ...metadata,
      analysisStatus: 'completed',
      analysisError: null,
      modelVersion: analysis.modelVersion,
      analysis,
      analysisCompletedAt: new Date().toISOString(),
    }), { metadata: { ownerSub: sub, id } });
  } catch (error) {
    const message = String(error?.message || 'analysis-failed').slice(0, 180);
    await uploads.set(found.key, JSON.stringify({ ...metadata, analysisStatus: 'failed', analysisError: message }), { metadata: { ownerSub: sub, id } });
    console.error('JAB AI analysis failed:', message);
  }
  return json({ data: 'analysis-finished' }, 202);
};

export const config = {
  path: '/api/mi-sml/movement-analysis/:id/analyze',
  background: true,
};
