// Utilidades compartidas por las funciones de la plataforma (autenticación Auth0, respuesta JSON, almacén EU).
import { configurado as authConfigurado, crearVerificador } from './miSmlAuth.js';
import { leerProgresoAcademy } from './academyProgress.js';

export const env = (key) => globalThis.Netlify?.env?.get?.(key) || process.env[key] || '';
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export const tokenFrom = (header) => /^Bearer\s+([A-Za-z0-9._~+\/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
export const text = (v, max = 500) => (typeof v === 'string' ? v.replace(/[\x00-\x1f]/g, ' ').trim().slice(0, max) : '');

let verify;
export async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401) };
  try { verify ||= crearVerificador(); const user = await verify(token); return user?.sub ? { user } : { error: json({ error: 'unauthenticated' }, 401) }; }
  catch { return { error: json({ error: 'unauthenticated' }, 401) }; }
}

// Estado nuevo de la plataforma: Netlify Blobs en la UE, clave por `sub` de Auth0.
export async function trainingStore() {
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: 'mi-sml-training', region: 'eu-central-1' });
}

export async function readBody(req) { try { return await req.json(); } catch { return null; } }

// Lecciones completadas según Progreso Academy; si no hay acceso o falla, devuelve lista vacía (nunca bloquea).
export async function completedLessonsOf(user) {
  try {
    const { progress } = await leerProgresoAcademy(user);
    return [...new Set(Object.values(progress || {}).flatMap((d) => d.completed || []))];
  } catch { return []; }
}
