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
  torso: '#7e8792', head: '#b9c0c8', face: '#e6e9ee',
  L: '#7fb1ee', R: '#f09aa8', gloveL: '#2f6fe0', gloveR: '#d71935',
  accent: '#ff4d5e', ink: '#08090c', grid: 'rgba(120,135,155,.16)', label: '#e9edf2',
};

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

function capsule(list, pr, a, b, ra, rb, color) {
  const A = pr(a), B = pr(b);
  list.push({ d: (A.d + B.d) / 2, draw(ctx) {
    const ar = ra * A.s, br = rb * B.s;
    const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    ctx.fillStyle = color; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(A.x + nx * ar, A.y + ny * ar); ctx.lineTo(B.x + nx * br, B.y + ny * br);
    ctx.lineTo(B.x - nx * br, B.y - ny * br); ctx.lineTo(A.x - nx * ar, A.y - ny * ar); ctx.closePath();
    ctx.fill();
    for (const [P, rr] of [[A, ar], [B, br]]) { ctx.beginPath(); ctx.arc(P.x, P.y, rr, 0, Math.PI * 2); ctx.fill(); }
  } });
}

function ball(list, pr, p, r, color, stroke) {
  const P = pr(p);
  list.push({ d: P.d, draw(ctx) {
    ctx.beginPath(); ctx.arc(P.x, P.y, r * P.s, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = stroke || 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke();
  } });
}

function polygon(list, pr, pts, fill, stroke, alpha = 1) {
  const P = pts.map(pr);
  list.push({ d: P.reduce((s, q) => s + q.d, 0) / P.length, draw(ctx) {
    ctx.globalAlpha = alpha;
    ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.globalAlpha = 1;
  } });
}

function drawBody(list, pr, pose) {
  const { shoulder: S, hip: H, arms, legs, head, neck, face } = pose;
  polygon(list, pr, [S.L, S.R, H.R, H.L], COLORS.torso, 'rgba(0,0,0,.5)');
  capsule(list, pr, S.L, S.R, 0.055, 0.055, COLORS.torso);
  capsule(list, pr, H.L, H.R, 0.07, 0.07, COLORS.torso);
  capsule(list, pr, neck, add(neck, [0, 0.05, 0]), 0.045, 0.04, COLORS.head);
  ball(list, pr, head, 0.11, COLORS.head);
  ball(list, pr, add(head, mul(face, 0.085)), 0.045, COLORS.face);
  for (const s of ['L', 'R']) {
    const c = COLORS[s], a = arms[s], l = legs[s];
    capsule(list, pr, a.shoulder, a.elbow, 0.05, 0.043, c);
    capsule(list, pr, a.elbow, a.wrist, 0.043, 0.036, c);
    ball(list, pr, a.glove, 0.085, s === 'L' ? COLORS.gloveL : COLORS.gloveR, 'rgba(255,255,255,.35)');
    capsule(list, pr, l.hip, l.knee, 0.082, 0.062, c);
    capsule(list, pr, l.knee, l.ankle, 0.062, 0.045, c);
    capsule(list, pr, l.heel, l.toe, 0.04, 0.034, c);
    capsule(list, pr, l.ankle, l.heel, 0.04, 0.04, c);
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

function drawGround(ctx, pr) {
  ctx.strokeStyle = COLORS.grid; ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) {
    const v = i * 0.5;
    for (const [a, b] of [[[v, 0, -2], [v, 0, 2]], [[-2, 0, v], [2, 0, v]]]) {
      const A = pr(a), B = pr(b); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
  }
}

function groundMarks(ctx, pr, pose, opts, pxFont) {
  // Sombra y base de apoyo.
  const sh = pr([pose.pelvis[0], 0, pose.pelvis[2]]);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(sh.x, sh.y, 0.34 * sh.s, 0.34 * sh.s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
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
  const bg = ctx.createRadialGradient(w / 2, h * 0.62, 10, w / 2, h * 0.62, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#171b22'); bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  drawGround(ctx, pr);

  // Dirección al rival.
  {
    const a = pr([0, 0, 1.25]), b = pr([0, 0, 1.75]);
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.6;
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
    const pts = trail(id, 72).map(pr);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,77,94,.28)'; ctx.lineWidth = 2; ctx.setLineDash([2, 5]);
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
    const upto = Math.floor(t * 72);
    ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 3;
    ctx.beginPath(); for (let i = 0; i <= upto; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y)); ctx.stroke();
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
    ctx.strokeStyle = 'rgba(255,77,94,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.stroke();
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
