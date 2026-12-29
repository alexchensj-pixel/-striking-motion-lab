// Lo que se dibuja encima del vídeo: el alumno de cerca, sus líneas y la marca de lo que hay que mirar. Nunca se cambia la imagen: solo se pinta encima.
import { FALLOS } from './fallos.js';
import { PT, tronco } from './seguir.js';

const LINEAS = [[5, 6], [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [5, 7], [7, 9], [6, 8], [8, 10]];
export const COLOR = { tu: '#f36a32', mal: '#ff4b3e', bien: '#5fd487' };

// Pasa un trozo del vídeo al lienzo. `zona`: [x, y, ancho, alto] en puntos del vídeo. Devuelve cómo pasar de un punto del cuerpo a un punto del lienzo.
export function pinta(lienzo, video, [x, y, ancho]) {
  const g = lienzo.getContext('2d'), e = lienzo.width / ancho, H = video.videoHeight; g.imageSmoothingQuality = 'high'; g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, lienzo.width, lienzo.height);
  try { g.drawImage(video, -x * e, -y * e, video.videoWidth * e, H * e); } catch { /* la imagen todavía no está */ }
  return { g, z: (q) => [(q[0] * H - x) * e, (q[1] * H - y) * e] };
}
// Ajusta el lienzo a su sitio en la pantalla.
export function ajusta(lienzo) {
  const k = Math.min(2, window.devicePixelRatio || 1), a = Math.round(lienzo.clientWidth * k), b = Math.round(lienzo.clientHeight * k);
  if (a && b && (lienzo.width !== a || lienzo.height !== b)) { lienzo.width = a; lienzo.height = b; } return lienzo.height / Math.max(1, lienzo.width);
}
// El alumno de cerca, con sitio para los brazos y los pies. `previo`: el encuadre de antes, para que la cámara no dé tirones.
export function encuadre(p, H, forma, previo, cuerpos = 5) {
  const k = tronco(p), alto = Math.max(k.T * H * cuerpos, previo ? 0 : 1), nuevo = [k.centro[0] * H, (k.centro[1] + k.T * 0.42) * H, alto]; const q = previo ? previo.map((v, i) => v + (nuevo[i] - v) * (i === 2 ? 0.05 : 0.18)) : nuevo;
  const ancho = q[2] / forma; return { q, zona: [q[0] - ancho / 2, q[1] - q[2] / 2, ancho] };
}

const linea = (g, puntos, color, r) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [ancho, c] of [[r * 1.9, 'rgba(0,0,0,.45)'], [r, color]]) { g.strokeStyle = c; g.lineWidth = ancho; g.beginPath(); puntos.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } };
const guion = (g, a, b, r) => { g.setLineDash([r * 1.4, r * 1.8]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = r * 0.55; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); };
const aro = (g, q, radio, color, r) => { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = r * 1.7; g.beginPath(); g.arc(...q, radio, 0, 7); g.stroke(); g.strokeStyle = color; g.lineWidth = r; g.stroke(); };

export function esqueleto(g, p, z, r, color = COLOR.tu) {
  for (const [a, b] of LINEAS) if (Math.min(p[a][2], p[b][2]) > (b > 6 && b < 11 ? 0.24 : 0.12)) linea(g, [z(p[a]), z(p[b])], color, r);
  g.fillStyle = '#fff'; for (const n of [5, 6, 11, 12, 13, 14, 15, 16]) if (p[n][2] > 0.12) { g.beginPath(); g.arc(...z(p[n]), r * 0.95, 0, 7); g.fill(); }
}
// La marca de un momento: la espalda, la mano que se ha caído y adónde va (a su oreja), hacia dónde mira, la pierna o los dos pies.
export function marca(g, { fallo, mano }, p, z, r) {
  const k = tronco(p), { parte } = FALLOS[fallo];
  if (fallo === 'mirar') { const o = [(p[PT.orejaI][0] + p[PT.orejaD][0]) / 2, (p[PT.orejaI][1] + p[PT.orejaD][1]) / 2], v = [p[PT.nariz][0] - o[0], p[PT.nariz][1] - o[1]], e = k.T * 1.1 / Math.max(0.001, Math.hypot(...v)); guion(g, z(o), z([o[0] + Math.sign(v[0] || 1) * k.T * 1.1, o[1]]), r); linea(g, [z(o), z([o[0] + v[0] * e, o[1] + v[1] * e])], COLOR.mal, r); return; }
  if (fallo === 'estirar') { const L = p[PT.pieI][1] < p[PT.pieD][1] ? 'I' : 'D', q = ['cadera', 'rodilla', 'pie'].map((x) => z(p[PT[x + L]])); linea(g, q, COLOR.mal, r * 1.4); aro(g, q[1], r * 3.2, COLOR.mal, r); return; }
  if (parte === 'cuerpo') { const c = z(k.c), h = z(k.h), b = [c[0] + (h[0] - c[0]) * 1.4, c[1] + (h[1] - c[1]) * 1.4]; guion(g, c, [c[0], c[1] - Math.hypot(b[0] - c[0], b[1] - c[1])], r); linea(g, [c, b], COLOR.mal, r * 1.4); }
  if (parte === 'manos') for (const j of mano ? [mano === 'I' ? PT.manoI : PT.manoD] : [PT.manoI, PT.manoD]) { if (p[j][2] < 0.2) continue; const q = z(p[j]), suya = p[j === PT.manoI ? PT.orejaI : PT.orejaD], oreja = suya[2] < 0.1 ? p[j === PT.manoI ? PT.orejaD : PT.orejaI] : suya; guion(g, q, z(oreja), r); aro(g, q, r * 4.2, COLOR.mal, r); }
  if (parte === 'pies') { const a = z(p[PT.pieI]), b = z(p[PT.pieD]); linea(g, [a, b], COLOR.mal, r); aro(g, a, r * 3.2, COLOR.mal, r); aro(g, b, r * 3.2, COLOR.mal, r); }
}
// Una foto pequeña de un momento, con su marca.
export function foto(video, p, q, lado = 200) {
  const l = document.createElement('canvas'); l.width = l.height = lado; if (!p) return ''; const { zona } = encuadre(p, video.videoHeight, 1, null, 3.9), { g, z } = pinta(l, video, zona); marca(g, q, p, z, lado / 60); return l.toDataURL('image/jpeg', 0.8);
}
// Su retrato, de la cabeza a la cadera, para que se reconozca.
export function retrato(video, p, lado = 220) {
  const l = document.createElement('canvas'); l.width = l.height = lado; const k = tronco(p), H = video.videoHeight, a = k.T * H * 2.3; pinta(l, video, [k.centro[0] * H - a / 2, (k.centro[1] - k.T * 0.22) * H - a / 2, a]); return l.toDataURL('image/jpeg', 0.8);
}
// El recuadro de cada persona, para tocar el suyo. En altos de imagen.
export function caja(p) { const q = p.filter((x) => x[2] > 0.12), T = tronco(p).T, xs = q.map((x) => x[0]), ys = q.map((x) => x[1]); return [Math.min(...xs) - T * 0.3, Math.min(...ys) - T * 0.45, Math.max(...xs) + T * 0.3, Math.max(...ys) + T * 0.25]; }
export function recuadro(g, p, z, r, elegida) {
  const [x0, y0, x1, y1] = caja(p), a = z([x0, y0]), b = z([x1, y1]); for (const [w, c] of [[r * 2, 'rgba(0,0,0,.5)'], [r, elegida ? COLOR.tu : '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); if (g.roundRect) g.roundRect(a[0], a[1], b[0] - a[0], b[1] - a[1], r * 3); else g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.stroke(); }
}
// Sus puntos en cualquier momento, aunque caiga entre dos imágenes.
export function enElMomento(puntos, t) {
  let i = puntos.findIndex((x) => x.t > t); if (i < 0) i = puntos.length - 1; const b = puntos[i], a = puntos[Math.max(0, i - 1)]; if (!a?.p || !b?.p) return a?.p || b?.p || null;
  const k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0; return a.p.map((q, j) => q.map((v, m) => v + (b.p[j][m] - v) * k));
}
export const minuto = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
