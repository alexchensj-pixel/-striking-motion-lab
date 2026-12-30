// Dónde está cada parte del cuerpo en cada instante. Los datos (Assets/Muneco/<técnica>.bin) los saca scripts/muneco/web.py:
// 7 números por hueso y fotograma (posición y giro), primero todo el fallo (0) y después cómo se hace (1).
// Ejes: x hacia su izquierda, y hacia arriba, z hacia el rival. En metros.
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const gira = ([x, y, z, w], [a, b, c]) => { // el vector (a, b, c) girado
  const p = 2 * (y * c - z * b), q = 2 * (z * a - x * c), r = 2 * (x * b - y * a);
  return [a + w * p + y * r - z * q, b + w * q + z * p - x * r, c + w * r + x * q - y * p];
};
const LADOS = [['L', 'l'], ['R', 'r']];
// Cuánto pesa cada parte del cuerpo y dónde tiene su centro.
const PESOS = (c) => [[0.08, c.head], [0.5, mezcla(c.pelvis, c.chest, 0.5)], ...['L', 'R'].flatMap((s) => { const a = c.arms[s], l = c.legs[s]; return [
  [0.028, mezcla(a.shoulder, a.elbow, 0.45)], [0.016, mezcla(a.elbow, a.wrist, 0.45)], [0.01, a.glove],
  [0.1, mezcla(l.hip, l.knee, 0.43)], [0.0465, mezcla(l.knee, l.ankle, 0.43)], [0.0145, mezcla(l.ankle, l.toe, 0.5)]]; })];

export function movimiento({ huesos, fps, centro, reposo, tecnicas }, id, datos) {
  const { cuadros } = tecnicas[id]; const N = huesos.length;
  const cual = (t) => { const f = ((t * cuadros) % cuadros + cuadros) % cuadros; const i = Math.floor(f); return [i, (i + 1) % cuadros, f - i]; };
  const lee = (l, i, h) => { const k = ((l * cuadros + i) * N + h) * 7; return Array.from(datos.subarray(k, k + 7), (v) => v / 32767); };
  // El hueso h en el instante t (de 0 a 1): [posición, giro].
  const hueso = (l, t, h) => {
    const [i, j, k] = cual(t); const v = mezcla(lee(l, i, h), lee(l, j, h), k); const n = Math.hypot(...v.slice(3)) || 1;
    return [v.slice(0, 3).map((x) => x * 3), v.slice(3).map((x) => x / n)];
  };
  const pose = (l, t) => {
    const donde = (nombre, desde) => { // un punto del cuerpo: el hueso o algo que va pegado a él
      const [p, q] = hueso(l, t, huesos.indexOf(nombre)); if (!desde) return p;
      const d = gira(q, desde); return p.map((v, i) => v + d[i]);
    };
    const c = { pelvis: donde('pelvis'), chest: donde('spine_03'), neck: donde('neck_01'), head: donde('head', centro.head), shoulder: {}, hip: {}, arms: {}, legs: {} };
    for (const [S, s] of LADOS) {
      const suela = -reposo[huesos.indexOf(`foot_${s}`)][1];
      const shoulder = c.shoulder[S] = donde(`upperarm_${s}`), hip = c.hip[S] = donde(`thigh_${s}`);
      c.arms[S] = { shoulder, elbow: donde(`lowerarm_${s}`), wrist: donde(`hand_${s}`), glove: donde(`hand_${s}`, centro[`hand_${s}`]) };
      c.legs[S] = { hip, knee: donde(`calf_${s}`), ankle: donde(`foot_${s}`), heel: donde(`foot_${s}`, [0, suela, -0.05]), toe: donde(`ball_${s}`) };
    }
    c.com = [0, 0, 0]; let total = 0;
    for (const [kg, p] of PESOS(c)) { total += kg; p.forEach((v, i) => { c.com[i] += v * kg; }); }
    c.com = c.com.map((v) => v / total);
    return c;
  };
  return { cuadros, dura: cuadros / fps, cual, hueso, pose };
}
