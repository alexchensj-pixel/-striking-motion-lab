// VISITAS · cuánta gente llega a cada paso de la reserva, para el panel del entrenador.
// No se sabe quién es nadie: ni cookies, ni IP, ni nada guardado en su dispositivo. El número de la visita solo existe mientras tiene la página abierta.
// De cada visita queda una clave suelta con todo en el nombre: día / número / de dónde viene / móvil u ordenador / pasos.
// Así contar es leer la lista sin abrir nada, y dos visitas a la vez nunca se pisan.
import { relojMadrid } from '../src/Data/Grupos.js';

// Los que van seguidos, en orden. Llegar a uno cuenta también en los de antes: quien va del botón de la portada al calendario ya ha pasado por los precios.
export const CAMINO = ['precios', 'calendario', 'hora', 'reserva'];
// Los sueltos: terminar en Calendly, un fallo al reservar, apuntarse a un grupo, buscar grupo en su barrio, buscar hora por sus días, entrar en la página de San Blas-Canillejas.
export const SUELTOS = ['calendly', 'fallo', 'plaza', 'barrio', 'otrahora', 'sanblas'];
const PASOS = [...CAMINO, ...SUELTOS];
const PERIODOS = [7, 28];
const DIA = 864e5;
const ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|externalhit|monitor|python|curl|wget|axios/i;
// El primero que coincide manda: «gemini.google.com» es una IA, no el buscador.
const FUENTES = [['ia', /chatgpt|openai|gemini|perplexity|claude|copilot/], ['instagram', /instagram/], ['tiktok', /tiktok|musical_ly/], ['facebook', /facebook|\bfb(an|av)\b/], ['whatsapp', /whatsapp|\bwa\.me\b/], ['google', /google/]];

// Lo de la vista previa no se mezcla con lo de la web de verdad.
export const almacenVisitas = (contexto) => (contexto === 'production' ? 'sml-visitas' : 'sml-visitas-prueba');

// Lo que manda la página al cerrarse o al cambiar de aplicación → su clave, o null si no vale (un robot, o algo que no viene de la web).
export function claveVisita(body, { agente = '', ahora = Date.now() } = {}) {
  if (!/^[a-z0-9]{8,24}$/.test(body?.id ?? '') || !Array.isArray(body.pasos) || !agente || ROBOT.test(agente)) return null;
  const de = String(body.de ?? '').toLowerCase().slice(0, 80);
  const nombrada = (texto) => FUENTES.find(([, r]) => r.test(texto))?.[0];
  const fuente = de === 'propia' ? de : nombrada(de) ?? nombrada(agente.toLowerCase().replace(/google/g, '')) ?? (de === 'interna' ? de : de ? 'otra' : 'directo'); // las aplicaciones que abren la web por dentro se conocen por el navegador
  return [relojMadrid(ahora).slice(0, 10), body.id, fuente, /mobi|android|iphone|ipad/i.test(agente) ? 'movil' : 'ordenador', PASOS.filter((p) => body.pasos.includes(p)).join('-')].join('/');
}
// Si alguien vuelve a la pestaña y avanza, manda otra clave con el mismo número: al contar se juntan.
export async function guardarVisita(store, body, opciones) {
  const clave = claveVisita(body, opciones);
  if (clave) await store.set(clave, '1');
  return Boolean(clave);
}

function resumir(claves, desde) {
  const visitas = new Map();
  for (const [, id, fuente, aparato, pasos = ''] of claves.filter(([dia]) => dia >= desde)) {
    const v = visitas.get(id) ?? { fuente, aparato, pasos: new Set() };
    pasos.split('-').forEach((p) => v.pasos.add(p));
    visitas.set(id, v);
  }
  const todas = [...visitas.values()];
  const entradas = todas.filter((v) => v.fuente !== 'propia'); // quien pasa de una página de la web a otra ya se contó en la primera
  const con = (...pasos) => todas.filter((v) => pasos.some((p) => v.pasos.has(p))).length;
  const fuentes = entradas.reduce((m, v) => m.set(v.fuente, (m.get(v.fuente) ?? 0) + 1), new Map());
  return {
    visitas: entradas.length,
    movil: entradas.filter((v) => v.aparato === 'movil').length,
    // Terminar en Calendly va después de elegir hora; si reservó o no, solo lo sabe Calendly.
    camino: Object.fromEntries(CAMINO.map((p, i) => [p, con(...CAMINO.slice(i), ...(p === 'reserva' ? [] : ['calendly', 'fallo']))])),
    sueltos: Object.fromEntries(SUELTOS.map((p) => [p, con(p)])),
    fuentes: [...fuentes].sort((a, b) => b[1] - a[1]),
  };
}

// { empieza: primer día contado, 7: {…}, 28: {…} }. `empieza` solo va si se cuenta desde hace menos de cuatro semanas.
export async function verVisitas(store, ahora = Date.now()) {
  const dia = (hace) => relojMadrid(ahora - hace * DIA).slice(0, 10);
  const primero = dia(Math.max(...PERIODOS) - 1);
  const meses = [...new Set([primero, dia(0)].map((d) => d.slice(0, 7)))];
  const claves = (await Promise.all(meses.map((m) => store.list({ prefix: m })))).flatMap((r) => r.blobs.map((b) => b.key.split('/')));
  const antes = claves.map(([d]) => d).sort()[0];
  return { ...(antes > primero ? { empieza: antes } : {}), ...Object.fromEntries(PERIODOS.map((n) => [n, resumir(claves, dia(n - 1))])) };
}
