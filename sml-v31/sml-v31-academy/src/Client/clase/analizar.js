// Del vídeo del alumno a sus puntos, imagen a imagen. Se abre y se mira en su propio móvil: ni el vídeo ni las imágenes salen de ahí.
import { gente, seguidor, tronco, PT } from './seguir.js';

export const POR_SEGUNDO = 10; // imágenes que se miran por cada segundo de vídeo
const COMPLETA = 384, CERCA = 256; // lado de la imagen que se mira: entera, o solo el alumno y quien tiene al lado
const aviso = (codigo) => Object.assign(new Error(codigo), { codigo });

// Un evento del vídeo, o un error si no llega a tiempo.
const cuando = (video, nombre, plazo) => new Promise((ok, mal) => {
  const fin = (f, x) => { clearTimeout(reloj); video.removeEventListener(nombre, bien); video.removeEventListener('error', falla); f(x); };
  const bien = () => fin(ok), falla = () => fin(mal, aviso('no-se-abre')); const reloj = setTimeout(() => fin(mal, aviso('tarda')), plazo);
  video.addEventListener(nombre, bien); video.addEventListener('error', falla);
});

// Hay móviles que no cargan la primera imagen hasta que el vídeo se pone en marcha, y con el ahorro de batería solo dejan hacerlo si se toca la pantalla.
export async function abre(video, url) {
  Object.assign(video, { muted: true, playsInline: true, preload: 'auto', src: url }); const datos = cuando(video, 'loadedmetadata', 20000); video.load(); await datos;
  if (!video.videoWidth) throw aviso('no-se-abre'); // solo tiene sonido, o este navegador no sabe leerlo
  if (video.readyState < 2) await despierta(video);
}
export async function despierta(video) {
  try { await video.play(); video.pause(); } catch (e) { if (e?.name === 'NotAllowedError') throw aviso('toca'); if (e?.name !== 'AbortError') throw aviso('no-se-abre'); }
  if (video.readyState < 2) await cuando(video, 'loadeddata', 8000);
}

// Lleva el vídeo a un momento y espera a que esa imagen esté puesta.
let sinAviso = 0; // veces seguidas que el navegador no ha avisado de la imagen nueva: a la tercera, ya no se le espera
export function ir(video, t) {
  const hasta = Math.max(0, Math.min(t, (video.duration || t) - 0.03));
  if (Math.abs(video.currentTime - hasta) < 0.001 && video.readyState >= 2 && !video.seeking) return Promise.resolve(true);
  return new Promise((ok) => {
    const avisa = 'requestVideoFrameCallback' in video && sinAviso < 3; let puesta = !avisa, llegada = false, id = 0, corto = 0;
    const fin = (bien) => { clearTimeout(largo); clearTimeout(corto); video.removeEventListener('seeked', alLlegar); if (id) video.cancelVideoFrameCallback?.(id); ok(bien); };
    const largo = setTimeout(() => fin(false), 4000);
    const alLlegar = () => { llegada = true; if (puesta) fin(true); else corto = setTimeout(() => { sinAviso += 1; fin(true); }, 70); };
    if (avisa) id = video.requestVideoFrameCallback(() => { id = 0; sinAviso = 0; puesta = true; if (llegada) fin(true); });
    video.addEventListener('seeked', alLlegar); video.currentTime = hasta;
  });
}

// El que mira: un trabajador aparte. `alBajar` recibe de 0 a 1 mientras se descarga (solo la primera vez).
export function ojo(alBajar) {
  const w = new Worker(new URL('./trabajador.js', import.meta.url), { type: 'module' }); let turno = 0; const esperan = new Map(); let listo, roto;
  const preparado = new Promise((ok, mal) => { listo = ok; roto = mal; }); preparado.catch(() => {});
  const cae = (que) => { const e = aviso(/descarga|fetch|network|load failed/i.test(que) ? 'sin-red' : 'no-puede'); roto(e); esperan.forEach(({ mal }) => mal(e)); esperan.clear(); };
  w.onmessage = ({ data }) => {
    if (data.tipo === 'baja') alBajar?.(data.k);
    else if (data.tipo === 'listo') listo();
    else if (data.tipo === 'visto') { esperan.get(data.id)?.ok(data); esperan.delete(data.id); }
    else if (data.id) { esperan.get(data.id)?.mal(aviso('no-puede')); esperan.delete(data.id); } else cae(data.que);
  };
  w.onerror = (e) => cae(String(e?.message || '')); w.postMessage({ tipo: 'prepara' });
  return {
    preparado,
    mira: (imagen) => new Promise((ok, mal) => { const id = ++turno; esperan.set(id, { ok, mal }); w.postMessage({ tipo: 'mira', id, ancho: imagen.width, alto: imagen.height, datos: imagen.data.buffer }, [imagen.data.buffer]); }),
    cierra() { w.terminate(); },
  };
}

// Un trozo del vídeo, a la medida que pide el modelo. Lo que queda fuera del vídeo va en negro.
const lienzo = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d', { willReadFrequently: true }) }; };
function recorta(video, L, zona, ancho, alto) {
  if (L.c.width !== ancho || L.c.height !== alto) { L.c.width = ancho; L.c.height = alto; }
  const W = video.videoWidth, H = video.videoHeight, k = ancho / zona.ancho; const x0 = Math.max(0, zona.x), y0 = Math.max(0, zona.y), x1 = Math.min(W, zona.x + zona.ancho), y1 = Math.min(H, zona.y + zona.alto);
  L.g.fillStyle = '#000'; L.g.fillRect(0, 0, ancho, alto); if (x1 > x0 && y1 > y0) L.g.drawImage(video, x0, y0, x1 - x0, y1 - y0, (x0 - zona.x) * k, (y0 - zona.y) * k, (x1 - x0) * k, (y1 - y0) * k);
  return L.g.getImageData(0, 0, ancho, alto);
}
const entera = (W, H) => { const e = COMPLETA / Math.max(W, H), ancho = Math.ceil(W * e / 32) * 32, alto = Math.ceil(H * e / 32) * 32; return { zona: { x: 0, y: 0, ancho: ancho / e, alto: alto / e }, ancho, alto }; };
const alrededor = (q, W, H) => { const L = q.T * H * 5.2; if (L > Math.max(W, H) * 0.95) return null; return { zona: { x: q.centro[0] * H - L / 2, y: (q.centro[1] + q.T * 0.45) * H - L / 2, ancho: L, alto: L }, ancho: CERCA, alto: CERCA }; };

// De qué color va: la camiseta y el pantalón, sin más. Sirve para no confundirle con otro cuando se cruzan.
function tono(p, { zona, ancho, alto }, rgba, H) {
  const px = (b) => [(b[0] * H - zona.x) / zona.ancho * ancho, (b[1] * H - zona.y) / zona.alto * alto]; const [hi, hd, ci, cd, ri, rd] = [PT.hombroI, PT.hombroD, PT.caderaI, PT.caderaD, PT.rodillaI, PT.rodillaD].map((j) => px(p[j]));
  const media = (puntos) => { const s = [0, 0, 0]; let n = 0; for (const [x, y] of puntos) { const i = Math.round(x), j = Math.round(y); if (i < 0 || j < 0 || i >= ancho || j >= alto) continue; const k = (j * ancho + i) * 4; s[0] += rgba[k]; s[1] += rgba[k + 1]; s[2] += rgba[k + 2]; n++; } return n ? s.map((v) => v / n / 255) : null; };
  const entre = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; const torso = [], muslo = [];
  for (let v = 0.2; v < 0.85; v += 0.12) for (let u = 0.2; u < 0.85; u += 0.12) torso.push(entre(entre(hi, hd, u), entre(ci, cd, u), v));
  for (let v = 0.15; v < 0.6; v += 0.09) muslo.push(entre(ci, ri, v), entre(cd, rd, v));
  const a = media(torso), b = media(muslo); return a && b ? [...a, ...b.map((x) => x * 0.6)] : a ? [...a, 0, 0, 0] : null;
}

const TELA = { L: null };
async function quienes(video, mirador, vista, min) {
  TELA.L ||= lienzo(); const im = recorta(video, TELA.L, vista.zona, vista.ancho, vista.alto); const copia = im.data.slice();
  const r = await mirador.mira(im); const todos = gente(r.datos, vista.zona, video.videoWidth, video.videoHeight, min); todos.forEach((x) => { x.tono = tono(x.p, vista, copia, video.videoHeight); }); return { todos, ms: r.ms };
}
// Quién sale en la imagen que está puesta ahora mismo.
// `toque`: si se ha tocado a alguien que en la imagen entera no se ve bien (sale lejos), se mira solo ese trozo, más de cerca.
export function quienSale(video, mirador, toque) {
  const W = video.videoWidth, H = video.videoHeight, L = Math.max(W, H) * 0.45; return quienes(video, mirador, toque ? { zona: { x: toque[0] * H - L / 2, y: toque[1] * H - L / 2, ancho: L, alto: L }, ancho: COMPLETA, alto: COMPLETA } : entera(W, H), 0.15);
}

// Sigue al alumno desde el momento en que se ha tocado: primero hacia delante y luego hacia atrás, para mirar el trozo entero.
// `alVer` recibe cada imagen: { t, p, hecho }. `para.ya`: parar y quedarse con lo visto.
export async function sigue({ video, mirador, todos, toque, en, desde, hasta, porSegundo = POR_SEGUNDO, alVer, para = {} }) {
  const W = video.videoWidth, H = video.videoHeight, luego = [], antes = [], cuantas = (seg) => Math.max(0, Math.floor(seg * porSegundo + 1e-6)), total = Math.max(1, cuantas(hasta - en) + cuantas(en - desde));
  let vistas = 0, fallidas = 0, gasto = 0, primero = null;
  for (const [sentido, n, guarda] of [[1, cuantas(hasta - en), luego], [-1, cuantas(en - desde), antes]]) {
    const s = seguidor(); if (!s.elige(todos, 0, toque)) throw aviso('nadie'); primero = s.yo.p;
    for (let i = 1; i <= n && !para.ya; i++) {
      while (document.hidden && !para.ya) await new Promise((ok) => setTimeout(ok, 300)); // con la pantalla apagada o en otra pestaña el vídeo no avanza: se espera
      const u = i / porSegundo, t = en + sentido * u; vistas += 1; if (!(await ir(video, t))) { fallidas += 1; if (fallidas > 5) throw aviso('no-avanza'); continue; } fallidas = 0;
      const vista = (u - s.yo.t < 0.45 && alrededor(s.yo, W, H)) || entera(W, H); const r = await quienes(video, mirador, vista, 0.12); gasto += r.ms;
      const p = s.paso(r.todos, u); guarda.push({ t, p }); alVer?.({ t, p, hecho: vistas / total, puntos: () => [...antes].reverse().concat({ t: en, p: primero }, luego) });
    }
  }
  const puntos = [...antes.reverse(), { t: en, p: primero }, ...luego];
  return { W, H, porSegundo, desde: puntos[0].t, hasta: puntos[puntos.length - 1].t, puntos, ms: Math.round(gasto / Math.max(1, vistas)) };
}

// Antes de decirle un fallo se mira dos veces: esos instantes, otra vez y más de cerca. Devuelve sus puntos en cada uno (o null si no se le ve).
// `momentos`: los que hay que comprobar, por orden. `plazo`: segundos como mucho, para que nadie espere de más. `alVer` recibe cada imagen: { q, t, p }.
export async function deCerca({ video, mirador, datos, momentos, para = {}, plazo = 20, alVer }) {
  const W = video.videoWidth, H = video.videoHeight, vistos = new Map(), inicio = performance.now();
  for (const q of momentos) for (const { t, p } of datos.puntos) {
    if (!p || vistos.has(t) || Math.abs(t - q.t) > 0.26 || t < q.de - 0.06 || t > q.a + 0.06) continue; if (para.fuera || performance.now() - inicio > plazo * 1000) return vistos;
    const k = tronco(p), L = k.T * H * 3.8, zona = { x: k.centro[0] * H - L / 2, y: (k.centro[1] + k.T * 0.4) * H - L / 2, ancho: L, alto: L }; let otra = null;
    if (await ir(video, t)) { const { todos } = await quienes(video, mirador, { zona, ancho: CERCA, alto: CERCA }, 0.08); const lejos = (x) => Math.hypot(x.centro[0] - k.centro[0], x.centro[1] - k.centro[1]) / k.T; otra = todos.filter((x) => lejos(x) < 0.45 && x.T / k.T > 0.55 && x.T / k.T < 1.6).sort((a, b) => lejos(a) - lejos(b))[0]?.p || null; }
    vistos.set(t, otra); alVer?.({ q, t, p: otra || p });
  }
  return vistos;
}
