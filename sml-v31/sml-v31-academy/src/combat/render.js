// Dibujado en perspectiva sobre canvas 2D (sin dependencias).
import { add, sub, mul, dot, cross, norm, len } from './rig.js';
import { MOVES, poseAt, trail, scene, incomingGlove } from './moves.js';

export const CAMERAS = {
  tres: { label: '3/4', yaw: -0.65, pitch: 0.2 },
  frontal: { label: 'Frontal', yaw: 0, pitch: 0.08 },
  perfil: { label: 'Perfil', yaw: -Math.PI / 2, pitch: 0.08 },
  espalda: { label: 'Espalda', yaw: Math.PI, pitch: 0.12 },
  arriba: { label: 'Arriba', yaw: -0.3, pitch: 1.5 },
};

const COLORS = {
  accent: '#38ff63', ink: '#050506', label: '#e9edf2',
  skin: { hi: '#eef1f5', mid: '#a9b0ba', lo: '#4b525c' },
  red: { hi: '#ff6a62', mid: '#d3141c', lo: '#5a0509' },
};
const LIGHT = [-0.52, -0.85];

export function makeProjector(cam, w, h) {
  const target = [0, 0.95, 0.15];
  const cy = Math.cos(cam.pitch), sy = Math.sin(cam.pitch);
  const eye = [target[0] + cam.dist * Math.sin(cam.yaw) * cy, target[1] + cam.dist * sy, target[2] + cam.dist * Math.cos(cam.yaw) * cy];
  const f = norm(sub(target, eye));
  const r = [Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)];
  const u = cross(r, f);
  const pxPerM = cam.pitch > 1.2 ? Math.min(h * 0.4, w / 2.8) : Math.min(h * 0.45, w / 2.5);
  const focal = pxPerM * cam.dist;
  const cx = w / 2, cyy = h * (cam.pitch > 1.2 ? 0.5 : 0.52);
  const project = (p) => {
    const v = sub(p, eye);
    const d = dot(v, f);
    const s = focal / Math.max(0.2, d);
    return { x: cx + dot(v, r) * s, y: cyy - dot(v, u) * s, d, s };
  };
  return { project, eye, f };
}

function tubeFill(ctx, cx, cy, nx, ny, r, tone) {
  const sgn = nx * LIGHT[0] + ny * LIGHT[1] >= 0 ? 1 : -1;
  const g = ctx.createLinearGradient(cx + nx * sgn * r, cy + ny * sgn * r, cx - nx * sgn * r, cy - ny * sgn * r);
  g.addColorStop(0, tone.mid); g.addColorStop(0.3, tone.hi); g.addColorStop(0.62, tone.mid); g.addColorStop(1, tone.lo);
  return g;
}

function capsule(list, pr, a, b, ra, rb, tone, bias = 0) {
  const A = pr(a), B = pr(b);
  list.push({ d: (A.d + B.d) / 2 - bias, draw(ctx) {
    const ar = ra * A.s, br = rb * B.s;
    const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    ctx.fillStyle = tubeFill(ctx, (A.x + B.x) / 2, (A.y + B.y) / 2, nx, ny, (ar + br) / 2, tone);
    ctx.beginPath();
    ctx.moveTo(A.x + nx * ar, A.y + ny * ar); ctx.lineTo(B.x + nx * br, B.y + ny * br);
    ctx.lineTo(B.x - nx * br, B.y - ny * br); ctx.lineTo(A.x - nx * ar, A.y - ny * ar); ctx.closePath();
    ctx.fill();
    for (const [P, rr] of [[A, ar], [B, br]]) { ctx.beginPath(); ctx.arc(P.x, P.y, rr, 0, Math.PI * 2); ctx.fill(); }
  } });
}

function ball(list, pr, p, r, tone, gloss = 0.5) {
  const P = pr(p);
  list.push({ d: P.d, draw(ctx) {
    const R = r * P.s;
    const g = ctx.createRadialGradient(P.x + LIGHT[0] * R * 0.45, P.y + LIGHT[1] * R * 0.45, R * 0.05, P.x, P.y, R * 1.02);
    g.addColorStop(0, tone.hi); g.addColorStop(0.5, tone.mid); g.addColorStop(1, tone.lo);
    ctx.beginPath(); ctx.arc(P.x, P.y, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    if (gloss > 0) {
      ctx.beginPath(); ctx.ellipse(P.x + LIGHT[0] * R * 0.38, P.y + LIGHT[1] * R * 0.4, R * 0.2, R * 0.12, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${gloss})`; ctx.fill();
    }
  } });
}

function polygon(list, pr, pts, fill, stroke, alpha = 1) {
  const P = pts.map(pr);
  list.push({ d: P.reduce((s, q) => s + q.d, 0) / P.length, draw(ctx) {
    ctx.globalAlpha = alpha;
    ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
    ctx.fillStyle = typeof fill === 'function' ? fill(ctx, P) : fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.globalAlpha = 1;
  } });
}

const lerp3 = (a, b, k) => add(a, mul(sub(b, a), k));

function drawBody(list, pr, pose) {
  const { shoulder: S, hip: H, arms, legs, head, neck, chest, pelvis } = pose;
  const up = norm(sub(chest, pelvis));
  const fwd = norm(cross(sub(S.L, S.R), up));
  const waist = lerp3(pelvis, chest, 0.3);
  const gradAcross = (P) => (ctx) => {
    const g = ctx.createLinearGradient(P[0].x, P[0].y, P[1].x, P[1].y);
    g.addColorStop(0, '#767e89'); g.addColorStop(0.35, '#b9c0c9'); g.addColorStop(1, '#565d67');
    return g;
  };
  // Tronco: placa de pecho y abdomen con degradado, pectorales y hombros esféricos.
  polygon(list, pr, [S.L, S.R, lerp3(H.R, S.R, 0.1), lerp3(H.L, S.L, 0.1)], (ctx, P) => gradAcross(P)(ctx), null);
  capsule(list, pr, lerp3(S.L, H.L, 0.12), lerp3(S.R, H.R, 0.12), 0.125, 0.125, COLORS.skin);
  capsule(list, pr, lerp3(S.L, H.L, 0.55), lerp3(S.R, H.R, 0.55), 0.11, 0.11, COLORS.skin);
  for (const s of ['L', 'R']) {
    ball(list, pr, add(lerp3(S[s], H[s], 0.2), mul(fwd, 0.055)), 0.105, COLORS.skin, 0.18);
    ball(list, pr, S[s], 0.088, COLORS.skin, 0.2);
  }
  capsule(list, pr, neck, add(neck, [0, 0.06, 0]), 0.055, 0.05, COLORS.skin);
  ball(list, pr, head, 0.125, COLORS.skin, 0.3);
  // Pantalón rojo satinado.
  capsule(list, pr, H.L, H.R, 0.155, 0.155, COLORS.red, 0.12);
  capsule(list, pr, add(waist, mul(fwd, 0)), lerp3(H.L, H.R, 0.5), 0.15, 0.16, COLORS.red, 0.12);
  for (const s of ['L', 'R']) {
    const a = arms[s], l = legs[s];
    capsule(list, pr, a.shoulder, a.elbow, 0.064, 0.054, COLORS.skin);
    capsule(list, pr, a.elbow, a.wrist, 0.054, 0.044, COLORS.skin);
    capsule(list, pr, lerp3(a.elbow, a.wrist, 0.6), a.wrist, 0.05, 0.048, COLORS.red, 0.12);
    ball(list, pr, a.glove, 0.1, COLORS.red, 0.6);
    capsule(list, pr, l.hip, l.knee, 0.105, 0.076, COLORS.skin);
    capsule(list, pr, l.hip, lerp3(l.hip, l.knee, 0.66), 0.152, 0.138, COLORS.red, 0.12);
    capsule(list, pr, l.knee, l.ankle, 0.077, 0.055, COLORS.skin);
    capsule(list, pr, l.heel, l.toe, 0.05, 0.042, COLORS.skin);
    capsule(list, pr, l.ankle, l.heel, 0.05, 0.05, COLORS.skin);
  }
}

function drawStick(ctx, pr, pose, alpha) {
  ctx.globalAlpha = alpha; ctx.strokeStyle = '#c9d1db'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  const seg = (a, b) => { const A = pr(a), B = pr(b); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); };
  seg(pose.hip.L, pose.hip.R); seg(pose.shoulder.L, pose.shoulder.R); seg(pose.pelvis, pose.chest);
  for (const s of ['L', 'R']) {
    seg(pose.arms[s].shoulder, pose.arms[s].elbow); seg(pose.arms[s].elbow, pose.arms[s].wrist);
    seg(pose.legs[s].hip, pose.legs[s].knee); seg(pose.legs[s].knee, pose.legs[s].ankle); seg(pose.legs[s].ankle, pose.legs[s].toe);
  }
  const H = pr(pose.head); ctx.beginPath(); ctx.arc(H.x, H.y, 0.1 * H.s, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawGround(ctx, pr, w, h) {
  // Foco de estudio: suelo oscuro con halo suave bajo el luchador.
  const ring = (r, n = 48) => Array.from({ length: n }, (_, i) => pr([Math.cos(i / n * Math.PI * 2) * r, 0, 0.1 + Math.sin(i / n * Math.PI * 2) * r]));
  const O = pr([0, 0, 0.1]);
  const pts = ring(2.2);
  const rx = Math.max(...pts.map((p) => Math.abs(p.x - O.x))), ry = Math.max(...pts.map((p) => Math.abs(p.y - O.y)));
  ctx.save();
  ctx.translate(O.x, O.y); ctx.scale(1, Math.max(0.05, ry / Math.max(1, rx)));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, 'rgba(120,128,140,.38)'); g.addColorStop(0.45, 'rgba(70,76,86,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function groundMarks(ctx, pr, pose, opts, pxFont) {
  // Sombra y base de apoyo.
  const sh = pr([pose.pelvis[0], 0, pose.pelvis[2]]);
  { const R = 0.42 * sh.s, g = ctx.createRadialGradient(sh.x, sh.y, 0, sh.x, sh.y, R); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(sh.x, sh.y); ctx.scale(1, 0.32); ctx.translate(-sh.x, -sh.y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sh.x, sh.y, R, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  if (!opts.balance) return;
  const g = (p) => pr([p[0], 0, p[2]]);
  const pts = [];
  for (const s of ['L', 'R']) { const l = pose.legs[s]; if (l.planted || l.ankle[1] < 0.2) pts.push(g(l.toe), g(l.heel)); }
  if (pts.length >= 3) {
    ctx.beginPath(); [pts[0], pts[1], pts[3] || pts[1], pts[2]].forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
    ctx.fillStyle = 'rgba(255,214,102,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,102,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  } else if (pts.length === 2) {
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y);
    ctx.strokeStyle = 'rgba(255,214,102,.8)'; ctx.lineWidth = 3; ctx.stroke();
  }
  const c = g(pose.com), top = pr([pose.com[0], pose.com[1] + 1.0, pose.com[2]]);
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,214,102,.5)'; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(top.x, top.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ffd666'; ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd666'; ctx.font = `600 ${pxFont}px Inter, system-ui, sans-serif`; ctx.fillText('Peso', c.x + 7, c.y + 4);
}

function drawTarget(ctx, pr, sc, id, t) {
  if (sc.kind === 'incoming') {
    const [a, b] = sc.line.map(pr);
    ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    const g = incomingGlove(id, t);
    if (g) {
      const rear = pr([g[0], g[1], g[2] + 0.9]); const G = pr(g);
      ctx.strokeStyle = 'rgba(220,225,232,.7)'; ctx.lineWidth = 0.09 * G.s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(rear.x, rear.y); ctx.lineTo(G.x, G.y); ctx.stroke();
      ctx.fillStyle = '#7b8088'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(G.x, G.y, 0.09 * G.s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    return;
  }
  if (!sc.center) return;
  const c = sc.center, hw = sc.w / 2, hh = sc.h / 2;
  const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(add(c, mul(sc.side, a * hw)), [0, b * hh, 0]));
  const P = q.map(pr);
  ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
  ctx.fillStyle = 'rgba(255,150,40,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,170,70,.9)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
}

export function draw(ctx, w, h, state) {
  const { id, t, cam, opts } = state;
  const move = MOVES[id];
  const { project: pr } = makeProjector(cam, w, h);
  const small = w < 420;
  const pxFont = small ? 10 : 11;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = COLORS.ink; ctx.fillRect(0, 0, w, h);
  drawGround(ctx, pr, w, h);

  // Dirección al rival.
  {
    const a = pr([0, 0, 1.25]), b = pr([0, 0, 1.75]);
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    ctx.beginPath(); ctx.moveTo(b.x + ux * 8, b.y + uy * 8); ctx.lineTo(b.x - ux * 4 - uy * 5, b.y - uy * 4 + ux * 5); ctx.lineTo(b.x - ux * 4 + uy * 5, b.y - uy * 4 - ux * 5); ctx.closePath(); ctx.fill();
    ctx.font = `700 ${pxFont - 1}px Inter, system-ui, sans-serif`; ctx.fillText('RIVAL', b.x + 10, b.y + 3);
  }

  const pose = poseAt(id, t);
  groundMarks(ctx, pr, pose, opts, pxFont);

  if (opts.ghosts) {
    move.phases.forEach((ph) => { const a = (ph.t0 + ph.t1) / 2; if (Math.abs(a - t) > 0.06) drawStick(ctx, pr, poseAt(id, a), 0.2); });
  }

  const sc = scene(id);
  drawTarget(ctx, pr, sc, id, t);

  if (opts.trail && move.effector) {
    const N = 72;
    const pts = trail(id, N).map(pr);
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    const R = Math.max(Math.min(w, h) * 0.13, ext / 2 + 14);
    // Mirilla de referencia.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.shadowColor = 'rgba(255,255,255,.5)'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - R * 1.4, cy); ctx.lineTo(cx + R * 1.4, cy); ctx.moveTo(cx, cy - R * 1.4); ctx.lineTo(cx, cy + R * 1.4); ctx.stroke();
    ctx.restore();
    // Trazo verde: recorrido completo tenue y tramo recorrido brillante.
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(56,255,99,.22)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    const upto = Math.max(1, Math.floor(t * N));
    ctx.save(); ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 4.5; ctx.shadowColor = COLORS.accent; ctx.shadowBlur = 14;
    ctx.beginPath(); for (let i = 0; i <= upto; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y)); ctx.stroke();
    const tip = pts[upto];
    ctx.fillStyle = '#eafff0'; ctx.beginPath(); ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (move.impact != null) {
      const ip = pr(move.effector(poseAt(id, move.impact)));
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ip.x, ip.y, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${pxFont - 1}px Inter, system-ui, sans-serif`; ctx.fillText(move.impactLabel || 'IMPACTO', ip.x + 10, ip.y + 17);
    }
  }

  const list = [];
  drawBody(list, pr, pose);
  list.sort((a, b) => b.d - a.d);
  ctx.lineJoin = 'round';
  for (const item of list) item.draw(ctx);

  // Resalta el efector que golpea.
  if (move.effector && move.dominant) {
    const p = pr(move.effector(pose));
    ctx.strokeStyle = 'rgba(56,255,99,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.stroke();
  }

  // Etiquetas de las partes clave.
  if (opts.labels !== false) {
    ctx.font = `600 ${pxFont}px Inter, system-ui, sans-serif`;
    (move.labels || []).forEach((lb, i) => {
      const P = pr(lb.at(pose));
      const side = lb.side || (i % 2 ? -1 : 1);
      const lx = P.x + side * 26, ly = P.y - 14;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.beginPath(); ctx.arc(P.x, P.y, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      const tw = ctx.measureText(lb.text).width;
      const tx = side > 0 ? lx + 3 : lx - 3 - tw;
      ctx.fillStyle = 'rgba(8,9,12,.72)'; ctx.fillRect(tx - 3, ly - 11, tw + 6, 15);
      ctx.fillStyle = COLORS.label; ctx.fillText(lb.text, tx, ly);
    });
  }
}

export { len };
