// Motor de movimiento de combate (sin dependencias).
// Esqueleto con longitudes de hueso constantes, cinemática inversa de dos huesos
// en brazos y piernas e interpolación suave entre fases clave.
//
// Ejes del mundo (metros): +x = izquierda del luchador, +y = arriba, +z = hacia el rival.
// Guiñada positiva (yaw) = giro hacia la izquierda del luchador.

export const BONE = Object.freeze({
  thigh: 0.45, shin: 0.45, upperArm: 0.30, foreArm: 0.27,
  hipHalf: 0.10, shoulderHalf: 0.19, spine: 0.52, neck: 0.08, headR: 0.11,
  ankleH: 0.085, footBack: 0.15, footFront: 0.06, footLen: 0.21,
});

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const dist = (a, b) => len(sub(a, b));

export const rotY = (v, t) => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
const rotX = (v, t) => { const c = Math.cos(t), s = Math.sin(t); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
// roll positivo = inclinación hacia +x (izquierda).
const rotZ = (v, t) => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]]; };

// Rotación del tronco: roll, luego cabeceo (pitch positivo = inclinar hacia delante), luego guiñada.
export const torsoRot = (v, torso) => rotY(rotX(rotZ(v, torso.roll), torso.pitch), torso.yaw);

// Cinemática inversa de dos huesos. Devuelve la articulación intermedia y cuánto se ha estirado la cadena (0-1+).
export function twoBone(root, target, a, b, pole) {
  const full = sub(target, root);
  const rawD = len(full) || 1e-6;
  const d = Math.min(Math.max(rawD, Math.abs(a - b) + 1e-3), a + b - 1e-3);
  const u = mul(full, 1 / rawD);
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  let p = sub(pole, mul(u, dot(pole, u)));
  if (len(p) < 1e-6) p = [0, -1, 0];
  p = norm(p);
  const mid = add(add(root, mul(u, x)), mul(p, h));
  const end = add(root, mul(u, d));
  return { mid, end, reach: rawD / (a + b) };
}

// ---------- Interpolación de fases ----------
const smooth = (x) => x * x * (3 - 2 * x);

function hermite(p0, p1, p2, p3, t0, t1, t2, t3, t) {
  const h = t2 - t1;
  const u = (t - t1) / h;
  const m1 = t0 === t1 ? 0 : (p2 - p0) / (t2 - t0) * h;
  const m2 = t3 === t2 ? 0 : (p3 - p1) / (t3 - t1) * h;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}

function blend(values, times, i, t) {
  const n = values.length;
  const a = values[Math.max(0, i - 1)], b = values[i], c = values[i + 1], d = values[Math.min(n - 1, i + 2)];
  const ta = times[Math.max(0, i - 1)], tb = times[i], tc = times[i + 1], td = times[Math.min(n - 1, i + 2)];
  const rec = (x0, x1, x2, x3) => {
    if (typeof x1 === 'number') {
      // Catmull-Rom con tiempos no uniformes, acotado para no sobrepasar entre fases.
      const v = hermite(x0, x1, x2, x3, ta, tb, tc, td, t);
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2), pad = Math.abs(x2 - x1) * 0.12;
      return Math.min(hi + pad, Math.max(lo - pad, v));
    }
    if (Array.isArray(x1)) return x1.map((_, k) => rec(x0[k], x1[k], x2[k], x3[k]));
    const out = {};
    for (const key of Object.keys(x1)) out[key] = rec(x0[key], x1[key], x2[key], x3[key]);
    return out;
  };
  return rec(a, b, c, d);
}

// frames: [{t, ...datos}] con la misma estructura en todas.
export function sampleFrames(frames, t) {
  const x = Math.min(0.99999, Math.max(0, t));
  const times = frames.map((f) => f.t);
  let i = 0;
  while (i < frames.length - 2 && x > times[i + 1]) i++;
  const strip = (f) => { const { t: _t, ...rest } = f; return rest; };
  const clean = frames.map(strip);
  return blend(clean, times, i, x);
}

export function mergeFrame(base, patch) {
  if (patch === undefined) return structuredClone(base);
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return structuredClone(patch);
  const out = {};
  for (const key of Object.keys(base)) out[key] = key in patch ? mergeFrame(base[key], patch[key]) : structuredClone(base[key]);
  for (const key of Object.keys(patch)) if (!(key in base)) out[key] = structuredClone(patch[key]);
  return out;
}

// ---------- Esqueleto ----------
// Pie plantado: definido por la bola del pie (donde pivota), su orientación y cuánto se levanta el talón.
// Pie libre: tobillo en el sistema de la pelvis (x,z relativos; y absoluta), orientación relativa y cabeceo.
export function footPlant(f) {
  const dir = [Math.sin(f.yaw), 0, Math.cos(f.yaw)];
  const a = f.heel;
  const h0 = -BONE.footBack, v0 = BONE.ankleH;
  const h = h0 * Math.cos(a) + v0 * Math.sin(a);
  const v = -h0 * Math.sin(a) + v0 * Math.cos(a);
  const ball = [f.ball[0], 0.02, f.ball[1]];
  const ankle = [ball[0] + dir[0] * h, ball[1] + v, ball[2] + dir[2] * h];
  const hh = -BONE.footBack - 0.07;
  const hx = hh * Math.cos(a), hy = -hh * Math.sin(a);
  const heel = [ball[0] + dir[0] * hx, ball[1] + hy, ball[2] + dir[2] * hx];
  const toe = [ball[0] + dir[0] * BONE.footFront, ball[1], ball[2] + dir[2] * BONE.footFront];
  return { ankle, heel, toe, dir, planted: true };
}

export function footFree(f, pelvis, pYaw) {
  const r = rotY([f.rel[0], 0, f.rel[2]], pYaw);
  const ankle = [pelvis[0] + r[0], f.rel[1], pelvis[2] + r[2]];
  const yaw = pYaw + f.yaw;
  const dir = [Math.sin(yaw), 0, Math.cos(yaw)];
  const c = Math.cos(f.pitch), s = Math.sin(f.pitch);
  const toe = [ankle[0] + dir[0] * c * BONE.footLen * 0.8, ankle[1] - s * BONE.footLen * 0.8, ankle[2] + dir[2] * c * BONE.footLen * 0.8];
  const heel = [ankle[0] - dir[0] * c * 0.08, ankle[1] + s * 0.08, ankle[2] - dir[2] * c * 0.08];
  return { ankle, heel, toe, dir, planted: false };
}

export function solvePose(p) {
  const pelvis = p.pelvis;
  const pelvisAt = (v) => add(pelvis, rotY(v, p.pYaw));
  const hip = { L: pelvisAt([BONE.hipHalf, -0.02, 0]), R: pelvisAt([-BONE.hipHalf, -0.02, 0]) };
  const chest = add(pelvis, torsoRot([0, BONE.spine, 0], p.torso));
  const shoulder = {
    L: add(chest, torsoRot([BONE.shoulderHalf, -0.03, 0], p.torso)),
    R: add(chest, torsoRot([-BONE.shoulderHalf, -0.03, 0], p.torso)),
  };
  const neck = add(chest, torsoRot([0, BONE.neck, 0], p.torso));
  const faceTorso = { ...p.torso, yaw: p.torso.yaw + p.headYaw, pitch: p.torso.pitch + p.headPitch };
  const head = add(neck, torsoRot([0, 0.14, 0.02], faceTorso));
  const face = torsoRot([0, 0, 1], faceTorso);

  const arms = {};
  for (const side of ['L', 'R']) {
    const sgn = side === 'L' ? 1 : -1;
    const o = p.hand[side];
    const target = add(shoulder[side], torsoRot([o[0] * sgn, o[1], o[2]], p.torso));
    const e = p.elbow[side];
    const pole = torsoRot([e[0] * sgn, e[1], e[2]], p.torso);
    const ik = twoBone(shoulder[side], target, BONE.upperArm, BONE.foreArm, pole);
    const fore = norm(sub(ik.end, ik.mid));
    arms[side] = { shoulder: shoulder[side], elbow: ik.mid, wrist: ik.end, glove: add(ik.end, mul(fore, 0.075)), reach: ik.reach };
  }

  const legs = {};
  for (const side of ['L', 'R']) {
    const spec = p.foot[side];
    const foot = spec.ball ? footPlant(spec) : footFree(spec, pelvis, p.pYaw);
    const pole = add(foot.dir, [0, 0.15, 0]);
    const ik = twoBone(hip[side], foot.ankle, BONE.thigh, BONE.shin, pole);
    legs[side] = { hip: hip[side], knee: ik.mid, ankle: foot.ankle, heel: foot.heel, toe: foot.toe, planted: foot.planted, reach: ik.reach };
  }
  const com = [pelvis[0] + (chest[0] - pelvis[0]) * 0.35, 0, pelvis[2] + (chest[2] - pelvis[2]) * 0.35];
  return { pelvis, hip, chest, shoulder, neck, head, face, arms, legs, com, torso: p.torso, pYaw: p.pYaw };
}

export function maxReach(pose) {
  return Math.max(pose.arms.L.reach, pose.arms.R.reach, pose.legs.L.reach, pose.legs.R.reach);
}

// Longitudes de hueso del resultado (para comprobar que nunca cambian).
export function boneLengths(pose) {
  const out = {};
  for (const s of ['L', 'R']) {
    out[`upperArm${s}`] = dist(pose.arms[s].shoulder, pose.arms[s].elbow);
    out[`foreArm${s}`] = dist(pose.arms[s].elbow, pose.arms[s].wrist);
    out[`thigh${s}`] = dist(pose.legs[s].hip, pose.legs[s].knee);
    out[`shin${s}`] = dist(pose.legs[s].knee, pose.legs[s].ankle);
  }
  return out;
}

export function lowestPoint(pose) {
  let m = Infinity;
  for (const s of ['L', 'R']) for (const k of ['ankle', 'heel', 'toe', 'knee']) m = Math.min(m, pose.legs[s][k][1]);
  return m;
}

export { smooth };
