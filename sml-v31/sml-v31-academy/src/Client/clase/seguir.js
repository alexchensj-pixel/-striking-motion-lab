// Quién es quién a lo largo del vídeo. El alumno toca dónde sale; desde ahí se le sigue a él, aunque haya más gente y se crucen.
// Solo cuentas: recibe los puntos de cada persona y devuelve los suyos. Medidas en altos de imagen (x también), para que un vídeo ancho y uno alto se midan igual.
export const PT = { nariz: 0, orejaI: 3, orejaD: 4, hombroI: 5, hombroD: 6, codoI: 7, codoD: 8, manoI: 9, manoD: 10, caderaI: 11, caderaD: 12, rodillaI: 13, rodillaD: 14, pieI: 15, pieD: 16 };
const TRONCO = [PT.hombroI, PT.hombroD, PT.caderaI, PT.caderaD];
const medio = (p, a, b) => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
const lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const tronco = (p) => { const h = medio(p, PT.hombroI, PT.hombroD), c = medio(p, PT.caderaI, PT.caderaD); return { h, c, T: lejos(h, c), centro: [(h[0] + c[0]) / 2, (h[1] + c[1]) / 2] }; };

// Las personas de una imagen: de la salida del modelo a puntos en el vídeo. `zona`: qué trozo del vídeo se ha mirado. `r`: ancho del vídeo entre su alto.
// Una misma persona puede salir dos veces: se queda la que mejor se ve.
export function gente(datos, zona, W, H, min = 0.12) {
  const todos = [];
  for (let k = 0; k < 6; k++) {
    const q = k * 56; if (datos[q + 55] < min) continue;
    const p = Array.from({ length: 17 }, (_, j) => [(zona.x + datos[q + j * 3 + 1] * zona.ancho) / H, (zona.y + datos[q + j * 3] * zona.alto) / H, datos[q + j * 3 + 2]]);
    if (TRONCO.filter((j) => p[j][2] > 0.15).length < 3) continue;
    const c = tronco(p); if (c.T < 0.02 || c.h[1] > c.c[1] + c.T * 0.7) continue; // boca abajo no hay nadie: es un error
    todos.push({ p, ...c, nota: [...TRONCO, PT.rodillaI, PT.rodillaD].reduce((s, j) => s + p[j][2], 0) });
  }
  todos.sort((a, b) => b.nota - a.nota);
  return todos.filter((x, i) => !todos.slice(0, i).some((y) => lejos(x.centro, y.centro) < 0.4 * Math.max(x.T, y.T) && x.T / y.T > 0.6 && x.T / y.T < 1.7));
}

// A cuántos troncos de alguien se ha tocado: 0 es encima.
export const hasta = (x, toque) => Math.min(...x.p.filter((b) => b[2] > 0.2).map((b) => lejos(b, toque)), lejos(x.centro, toque)) / x.T;

const color = (a, b) => (a && b ? Math.hypot(...a.map((v, i) => v - b[i])) : 0); // de 0 (igual) a 1,7
const mezcla = (a, b, k) => (a && b ? a.map((v, i) => v + (b[i] - v) * k) : a || b);

// Se sigue a todos, no solo al alumno: así quien le aguanta las manoplas se queda con su sitio y no se confunden.
export function seguidor() {
  const pistas = []; let yo = null, siguiente = 1;
  const donde = (q, t) => { const dt = Math.min(0.25, t - q.t); return [q.centro[0] + q.v[0] * dt, q.centro[1] + q.v[1] * dt]; };
  const nueva = (x, t) => ({ id: siguiente++, nace: t, t, centro: x.centro, v: [0, 0], T: x.T, tono: x.tono, p: x.p, veces: 1 });
  const apunta = (q, x, t) => {
    const dt = t - q.t; const v = dt > 0 && dt < 0.4 ? [(x.centro[0] - q.centro[0]) / dt, (x.centro[1] - q.centro[1]) / dt] : [0, 0];
    Object.assign(q, { t, centro: x.centro, v: q.v.map((a, i) => a * 0.5 + v[i] * 0.5), T: q.T * 0.88 + x.T * 0.12, tono: mezcla(q.tono, x.tono, 0.04), p: x.p, veces: q.veces + 1 });
  };
  return {
    get yo() { return yo; },
    pistas,
    // El que está más cerca de donde ha tocado.
    elige(gente_, t, toque) {
      pistas.length = 0; siguiente = 1; let mejor = Infinity;
      for (const x of gente_) {
        const q = nueva(x, t); pistas.push(q);
        const cerca = hasta(x, toque); if (cerca < mejor) { mejor = cerca; yo = q; }
      }
      if (yo) yo.primero = yo.tono; return yo;
    },
    // Devuelve los puntos del alumno en este momento, o null si no se le ve.
    paso(gente_, t) {
      if (!yo) return null;
      const pares = [];
      pistas.forEach((q) => gente_.forEach((x, k) => {
        const hueco = t - q.t; const d = lejos(x.centro, donde(q, t)) / q.T, r = x.T / q.T, tono = color(q === yo ? q.primero : q.tono, x.tono);
        if (r < 0.55 || r > 1.8 || d > 0.8 + 2.4 * Math.min(hueco, 1)) return;
        if (q === yo && (tono > 0.6 || (tono > 0.36 && d > 0.35))) return; // no viste como él y ha dado un salto: es otro que se le ha puesto delante, o los puntos han caído en mal sitio
        pares.push({ q, x, k, z: d + 1.2 * Math.abs(Math.log(r)) + 2.2 * tono });
      }));
      pares.sort((a, b) => a.z - b.z); const conQuien = new Set(), cogido = new Map(); let mio = null;
      for (const { q, x, k } of pares) { if (conQuien.has(q) || cogido.has(k)) continue; conQuien.add(q); cogido.set(k, q); apunta(q, x, t); if (q === yo) mio = x; }
      // Se le había perdido (una imagen mala, salió del plano, le tapó alguien). Es él si nadie lo tenía ya de antes de perderle, mide lo mismo y viste igual; si está donde se le perdió, la ropa cuenta menos.
      if (!mio) {
        const libre = gente_.map((x, k) => ({ x, k, d: lejos(x.centro, yo.centro) / yo.T, tono: color(yo.primero, x.tono) }))
          .filter(({ x, k, d, tono }) => (!cogido.has(k) || cogido.get(k).nace > yo.t) && x.T / yo.T > 0.45 && x.T / yo.T < 2.2 && (d < 2.5 ? tono < 0.3 : tono < 0.2 && t - yo.t > 0.5)).map((q) => ({ ...q, z: q.tono + 0.06 * Math.min(q.d, 6) })).sort((a, b) => a.z - b.z);
        if (libre.length && (libre.length === 1 || libre[1].z - libre[0].z > 0.05)) { const [{ x, k }] = libre; const otra = cogido.get(k); if (otra) pistas.splice(pistas.indexOf(otra), 1); yo.v = [0, 0]; yo.T = x.T; apunta(yo, x, t); cogido.set(k, yo); mio = x; }
      }
      gente_.forEach((x, k) => { if (!cogido.has(k)) pistas.push(nueva(x, t)); });
      for (let i = pistas.length - 1; i >= 0; i--) if (pistas[i] !== yo && t - pistas[i].t > 1.5) pistas.splice(i, 1);
      return mio && mio.p;
    },
  };
}
