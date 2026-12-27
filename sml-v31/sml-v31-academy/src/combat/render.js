// Lo que se dibuja alrededor del muñeco, en canvas 2D: debajo, el suelo, la base de apoyo, las fases y el objetivo; encima, la trayectoria, las marcas y los rótulos.
// `e` es lo que da la escena después de cada imagen (src/Muneco/escena.js): el instante, la postura y cómo pasar de metros a píxeles.
import { MOVES, impactos, objetivo, trail } from './moves.js';

// Desde dónde se mira, en grados. Lado: 0 de frente, -90 su derecha, 180 por detrás.
export const CAMERAS = {
  tres: { label: '3/4', lado: -37, alto: 11 },
  frontal: { label: 'Frontal', lado: 0, alto: 5 },
  perfil: { label: 'Perfil', lado: -90, alto: 5 },
  espalda: { label: 'Espalda', lado: 180, alto: 7 },
  arriba: { label: 'Arriba', lado: -17, alto: 86 },
};
const COLORS = { accent: '#ff4d5e', grid: 'rgba(120,135,155,.16)', label: '#e9edf2', peso: '#ffd666' };
const LETRA = 'Inter, system-ui, sans-serif';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const letra = (w) => (w < 420 ? 10 : 11);
const linea = (ctx, a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
const punto = (ctx, p, r) => { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); };

function drawGround(ctx, pr) {
  ctx.strokeStyle = COLORS.grid; ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) { const v = i * 0.5; linea(ctx, pr([v, 0, -2]), pr([v, 0, 2])); linea(ctx, pr([-2, 0, v]), pr([2, 0, v])); }
}

// Dirección al rival.
function drawRival(ctx, pr, px) {
  const a = pr([0, 0, 0.66]), b = pr([0, 0, 1.02]);
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.6; linea(ctx, a, b);
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  ctx.beginPath(); ctx.moveTo(b.x + ux * 8, b.y + uy * 8); ctx.lineTo(b.x - ux * 4 - uy * 5, b.y - uy * 4 + ux * 5); ctx.lineTo(b.x - ux * 4 + uy * 5, b.y - uy * 4 - ux * 5); ctx.closePath(); ctx.fill();
  ctx.font = `700 ${px - 1}px ${LETRA}`; ctx.fillText('RIVAL', b.x + 10, b.y + 3);
}

// Una fase, en trazos.
function drawStick(ctx, pr, pose, alpha) {
  ctx.globalAlpha = alpha; ctx.strokeStyle = '#c9d1db'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const seg = (a, b) => linea(ctx, pr(a), pr(b));
  seg(pose.hip.L, pose.hip.R); seg(pose.shoulder.L, pose.shoulder.R); seg(pose.pelvis, pose.chest);
  for (const s of ['L', 'R']) {
    const a = pose.arms[s], l = pose.legs[s];
    seg(a.shoulder, a.elbow); seg(a.elbow, a.glove); seg(l.hip, l.knee); seg(l.knee, l.ankle); seg(l.ankle, l.toe);
  }
  const h = pr(pose.head); punto(ctx, h, 0.1 * h.s); ctx.stroke();
  ctx.globalAlpha = 1;
}

// La base de apoyo: lo que encierran los pies que tocan el suelo.
const planta = (l) => { const d = sub(l.toe, l.heel); return [l.heel, l.toe.map((v, i) => v + d[i] * 0.35)].map(([x, , z]) => [x, 0, z]); };
const pisa = (l) => Math.min(l.toe[1], l.heel[1]) < 0.045;
function rodea(q) { // el contorno de los puntos
  const p = [...q].sort((a, b) => a[0] - b[0] || a[2] - b[2]); const giro = (o, a, b) => (a[0] - o[0]) * (b[2] - o[2]) - (a[2] - o[2]) * (b[0] - o[0]);
  const media = (l) => l.reduce((h, x) => { while (h.length > 1 && giro(h.at(-2), h.at(-1), x) <= 0) h.pop(); h.push(x); return h; }, []).slice(0, -1);
  return [...media(p), ...media([...p].reverse())];
}
function drawBase(ctx, pr, pose) {
  const pies = ['L', 'R'].map((s) => pose.legs[s]).filter(pisa); if (!pies.length) return;
  const q = pies.flatMap(planta);
  if (pies.length === 1) { ctx.strokeStyle = 'rgba(255,214,102,.8)'; ctx.lineWidth = 3; linea(ctx, pr(q[0]), pr(q[1])); return; }
  ctx.beginPath(); rodea(q).map(pr).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
  ctx.fillStyle = 'rgba(255,214,102,.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,102,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
}
function drawPeso(ctx, pr, pose, px) {
  const c = pr([pose.com[0], 0, pose.com[2]]), arriba = pr(pose.com);
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,214,102,.75)'; ctx.lineWidth = 1.4; linea(ctx, c, arriba); ctx.setLineDash([]);
  punto(ctx, arriba, 4); ctx.stroke();
  ctx.fillStyle = COLORS.peso; punto(ctx, c, 4); ctx.fill(); ctx.font = `600 ${px}px ${LETRA}`; ctx.fillText('Peso', c.x + 7, c.y + 4);
}

function drawTarget(ctx, pr, o) {
  const hw = o.w / 2, hh = o.h / 2;
  const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => pr([o.center[0] + o.side[0] * a * hw, o.center[1] + b * hh, o.center[2] + o.side[2] * a * hw]));
  ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
  ctx.fillStyle = 'rgba(255,150,40,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,170,70,.9)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
}

export function debajo(ctx, e, opts) {
  const { w, h, mov, l, postura, proyecta: pr } = e; const px = letra(w);
  const bg = ctx.createRadialGradient(w / 2, h * 0.62, 10, w / 2, h * 0.62, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#171b22'); bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  drawGround(ctx, pr); drawRival(ctx, pr, px);
  if (opts.balance) drawBase(ctx, pr, postura);
  if (opts.ghosts) MOVES[mov.id].phases.forEach((ph) => { if (Math.abs(ph.ver - e.t) > 0.04) drawStick(ctx, pr, mov.pose(l, ph.ver), 0.42); });
  const o = objetivo(mov); if (o) drawTarget(ctx, pr, o);
  if (mov.rival) { ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); mov.rival.linea.map(pr).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]); }
}

// ¿Tapa el cuerpo ese punto? Cada parte es un cilindro: se mira si alguno se cruza entre el ojo y el punto.
function separa(p1, q1, p2, q2) { // la distancia entre dos segmentos
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2) || 1e-9, f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2);
  const n = a * e - b * b; const c01 = (v) => Math.min(1, Math.max(0, v));
  let s = n > 1e-9 ? c01((b * f - c * e) / n) : 0; const t = c01((b * s + f) / e); s = c01((b * t - c) / a);
  return Math.hypot(...[0, 1, 2].map((i) => p1[i] + d1[i] * s - p2[i] - d2[i] * t));
}
const cilindros = (p) => [[p.pelvis, p.chest, 0.15], [p.neck, p.head, 0.09], ...['L', 'R'].flatMap((s) => { const a = p.arms[s], l = p.legs[s]; return [[a.shoulder, a.elbow, 0.055], [a.elbow, a.wrist, 0.045], [a.wrist, a.glove, 0.07], [l.hip, l.knee, 0.08], [l.knee, l.ankle, 0.05]]; })];

function drawTrail(ctx, e, pts, partes, hasta) {
  const P = pts.map(e.proyecta); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,77,94,.34)'; ctx.lineWidth = 2; ctx.setLineDash([2, 5]);
  ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
  // lo ya recorrido; más tenue donde pasa por detrás del cuerpo
  const n = Math.min(P.length - 1, Math.floor(hasta * (P.length - 1)));
  const tapa = pts.slice(0, n + 1).map((p) => { const d = sub(p, e.ojo), k = 1 - 0.13 / Math.hypot(...d); const q = e.ojo.map((v, i) => v + d[i] * k); return partes.some(([a, b, r]) => separa(e.ojo, q, a, b) < r); });
  ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 3;
  for (let i = 0; i < n;) { let j = i + 1; while (j < n && tapa[j] === tapa[i]) j += 1; ctx.globalAlpha = tapa[i] ? 0.3 : 1; ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); for (let k = i + 1; k <= j; k++) ctx.lineTo(P[k].x, P[k].y); ctx.stroke(); i = j; }
  ctx.globalAlpha = 1;
}

// Los rótulos de las partes clave, hacia fuera del cuerpo y sin pisarse.
function drawLabels(ctx, e, px, puestos) {
  const m = MOVES[e.mov.id]; const { proyecta: pr, w, h } = e; const ref = e.mov.pose(e.l, m.phases[2].ver), eje = pr(ref.pelvis).x;
  ctx.font = `600 ${px}px ${LETRA}`;
  m.labels.forEach((lb) => {
    const P = pr(lb.at(e.postura)); const fuera = pr(lb.at(ref)).x - eje; const side = Math.abs(fuera) < 14 ? lb.side : Math.sign(fuera);
    const tw = ctx.measureText(lb.text).width; const lejos = Math.max(26, lb.r * P.s + 12);
    let tx = side > 0 ? P.x + lejos + 3 : P.x - lejos - 3 - tw; tx = Math.min(w - tw - 8, Math.max(8, tx));
    let ly = Math.min(h - 10, Math.max(44, P.y - 14));
    for (let v = 0; v < 6; v++) { const choca = puestos.find((c) => tx - 5 < c.x + c.w && tx + tw + 5 > c.x && ly - 13 < c.y + c.h && ly + 6 > c.y); if (!choca) break; ly = choca.y + choca.h + 14; }
    puestos.push({ x: tx - 3, y: ly - 11, w: tw + 6, h: 15 });
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; linea(ctx, P, { x: side > 0 ? tx - 3 : tx + tw + 3, y: ly - 3 });
    punto(ctx, P, 2.5); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.fillStyle = 'rgba(8,9,12,.78)'; ctx.fillRect(tx - 3, ly - 11, tw + 6, 15);
    ctx.fillStyle = COLORS.label; ctx.fillText(lb.text, tx, ly);
  });
}

export function encima(ctx, e, opts) {
  const { w, h, mov, l, t, postura, proyecta: pr } = e; const m = MOVES[mov.id]; const px = letra(w); const puestos = [];
  ctx.clearRect(0, 0, w, h);
  if (!l) { e.aros.forEach((a) => { ctx.strokeStyle = '#ff2f45'; ctx.lineWidth = 3; punto(ctx, a, a.r); ctx.stroke(); }); if (opts.balance) drawPeso(ctx, pr, postura, px); return; } // el fallo: solo dónde está
  if (opts.trail) {
    const partes = cilindros(postura); trail(mov, l).forEach((pts) => drawTrail(ctx, e, pts, partes, t));
    ctx.font = `700 ${px - 1}px ${LETRA}`; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    impactos(mov, l).forEach(({ punto: q }, i) => {
      const p = pr(q); punto(ctx, p, 7); ctx.stroke();
      const texto = m.numerados ? String(i + 1) : m.impactLabel || 'IMPACTO'; const tw = ctx.measureText(texto).width; const x = Math.min(w - tw - 8, p.x + 11), y = p.y + 19;
      ctx.fillStyle = 'rgba(8,9,12,.55)'; ctx.fillRect(x - 3, y - 10, tw + 6, 14); ctx.fillStyle = '#fff'; ctx.fillText(texto, x, y); puestos.push({ x: x - 3, y: y - 10, w: tw + 6, h: 14 });
    });
    m.effectors.forEach((de) => { const p = pr(de(postura)); ctx.strokeStyle = 'rgba(255,77,94,.9)'; ctx.lineWidth = 2; punto(ctx, p, 9); ctx.stroke(); }); // lo que golpea, ahora
  }
  if (opts.balance) drawPeso(ctx, pr, postura, px);
  drawLabels(ctx, e, px, puestos);
}
