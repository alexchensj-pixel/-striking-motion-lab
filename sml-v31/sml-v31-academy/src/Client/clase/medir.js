// Qué se le repite al alumno en su vídeo: tres miradas (manos, cuerpo y pies), cada una con los segundos exactos.
// Solo cuentas sobre sus puntos. Regla de oro: lo que no se ve no se juzga, y ante la duda no se dice nada.
// Medidas en largos de tronco (de los hombros a la cadera, medio metro más o menos), para que dé igual lo lejos que esté la cámara.
// Casi todo se decide por alturas (la mano, la cabeza, la cadera, la rodilla), porque se ven igual desde cualquier lado. Lo que va hacia delante o hacia un lado solo se juzga si la cámara está donde se ve.
import { PT, tronco } from './seguir.js';

const orden = (a) => a.filter(Number.isFinite).sort((x, y) => x - y);
const cuantil = (a, q) => { const b = orden(a); return b.length ? b[Math.min(b.length - 1, Math.floor(q * b.length))] : NaN; };
const med = (a) => cuantil(a, 0.5);
const alisa = (a) => { const b = a.map((_, i) => med(a.slice(Math.max(0, i - 1), i + 2))); return b.map((_, i) => { const z = b.slice(Math.max(0, i - 1), i + 2).filter(Number.isFinite); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : NaN; }); };
const MANO = 0.24, PIE = 0.16; // por debajo de esta seguridad, la mano o el pie no cuentan como vistos
const LADOS = [['I', PT.hombroI, PT.codoI, PT.manoI], ['D', PT.hombroD, PT.codoD, PT.manoD]];
// La punta del guante, sobre la línea de los hombros. En la oreja queda por encima de 0; en la barbilla, alrededor de 0; en el pecho, de -0,2 para abajo. (Medido a ojo en 60 manos de vídeos de clase, con guantes y sin ellos.)
export const PECHO = -0.16;

export function senales({ puntos, porSegundo: fps }) {
  const m = puntos.filter((x) => x.p).map(({ t, p }) => ({ t, p, ...tronco(p) })), n = m.length; if (n < fps) return null;
  const cerca = (i, seg) => m.slice(Math.max(0, i - Math.round(seg * fps)), i + Math.round(seg * fps) + 1), cada = (f) => m.map((x, i) => f(x, i));
  const T = cada((_, i) => cuantil(cerca(i, 2.5).map((x) => x.T), 0.65)); // su tronco estirado; más corto que esto es que se dobla
  const perfil = cada((_, i) => med(cerca(i, 0.8).map((x) => (x.p[PT.nariz][0] - (x.p[PT.orejaI][0] + x.p[PT.orejaD][0]) / 2) / x.T))); // 0, de frente; 0,2, de lado del todo; el signo, hacia dónde mira
  const ancho = cada((_, i) => med(cerca(i, 0.8).map((x) => (x.p[PT.hombroI][0] - x.p[PT.hombroD][0]) / x.T))); // en negativo, está de espaldas a la cámara
  const dir = perfil.map((v) => (v < 0 ? -1 : 1)), pie = (x) => (Math.min(x.p[PT.pieI][2], x.p[PT.pieD][2]) >= PIE ? Math.max(x.p[PT.pieI][1], x.p[PT.pieD][1]) : NaN);
  const cabeza = (x) => (x.p[PT.nariz][1] + x.p[PT.orejaI][1] + x.p[PT.orejaD][1]) / 3;
  const ya = (f) => cada((_, i) => med(cerca(i, 0.2).map(f))); // lo mismo, en ese instante: sirve para saber si el cuerpo está girando
  const s = { t: cada((x) => x.t), T, perfil, ancho, dir, perfilYa: ya((x) => (x.p[PT.nariz][0] - (x.p[PT.orejaI][0] + x.p[PT.orejaD][0]) / 2) / x.T), caderas: ya((x) => (x.p[PT.caderaI][0] - x.p[PT.caderaD][0]) / x.T), anchoYa: ya((x) => (x.p[PT.hombroI][0] - x.p[PT.hombroD][0]) / x.T),
    inclina: alisa(cada((x, i) => Math.atan2((x.h[0] - x.c[0]) * dir[i], x.c[1] - x.h[1]) * 180 / Math.PI)), // hacia delante, en grados (solo vale de lado)
    recto: alisa(cada((x, i) => (x.c[1] - x.h[1]) / T[i])), // 1, el tronco derecho; menos, doblado
    alta: alisa(cada((x, i) => (pie(x) - cabeza(x)) / T[i])), // de los pies a la cabeza
    cadera: alisa(cada((x, i) => (pie(x) - x.c[1]) / T[i])), // de los pies a la cadera
    mirada: alisa(cada((x, i) => (Math.min(x.p[PT.nariz][2], Math.max(x.p[PT.orejaI][2], x.p[PT.orejaD][2])) >= 0.3 ? (x.p[PT.nariz][1] - (x.p[PT.orejaI][1] + x.p[PT.orejaD][1]) / 2) / T[i] : NaN))) }; // cuánto queda la nariz por debajo de las orejas: 0,05 mirando al frente; más de 0,2, mirando al suelo
  for (const [L, h, c, w] of LADOS) {
    const tapada = (x, i) => ancho[i] < -0.25 && Math.abs(perfil[i]) < 0.17 && x.p[w][0] > Math.min(x.p[PT.hombroI][0], x.p[PT.hombroD][0]) - 0.12 * T[i] && x.p[w][0] < Math.max(x.p[PT.hombroI][0], x.p[PT.hombroD][0]) + 0.12 * T[i]; // de espaldas, la mano la tapa el cuerpo
    const ante = cada((x, i) => Math.hypot(x.p[w][0] - x.p[c][0], x.p[w][1] - x.p[c][1]) / T[i]), k = cada((_, i) => 0.28 / Math.max(ante[i], 0.25)); // de la muñeca a la punta del guante, en la dirección del antebrazo
    s['ve' + L] = cada((x, i) => x.p[w][2] >= MANO && (ante[i] > 0.15 || x.p[w][2] > 0.5) && !tapada(x, i)); // a veces pega la muñeca al codo: esa mano no se está viendo
    s['fia' + L] = cada((x) => x.p[w][2]);
    s['muneca' + L] = cada((x, i) => (x.h[1] - x.p[w][1]) / T[i]);
    s['alto' + L] = cada((x, i) => (x.h[1] - x.p[w][1] - (x.p[w][1] - x.p[c][1]) * k[i]) / T[i]);
    s['alcance' + L] = cada((x, i) => (x.p[w][0] + (x.p[w][0] - x.p[c][0]) * k[i] - x.p[h][0]) * dir[i] / T[i]); // cuánto sale hacia delante la punta del guante
    s['brazo' + L] = cada((x, i) => Math.hypot(x.p[w][0] - x.p[h][0], x.p[w][1] - x.p[h][1]) / T[i]); // del hombro a la muñeca
    s['cara' + L] = cada((x, i) => Math.hypot(x.p[w][0] + (x.p[w][0] - x.p[c][0]) * k[i] - x.p[PT.nariz][0], x.p[w][1] + (x.p[w][1] - x.p[c][1]) * k[i] - cabeza(x)) / T[i] < 0.62);
    s['pega' + L] = cada((x, i) => s['ve' + L][i] && !s['cara' + L][i] && Math.abs(s['alcance' + L][i]) > 0.62 && s['muneca' + L][i] > -0.35); // el puño sale, a la altura de la cabeza o del hombro
    s['bajo' + L] = cada((x, i) => s['ve' + L][i] && Math.abs(s['alcance' + L][i]) > 0.8 && s['muneca' + L][i] <= -0.35 && s['muneca' + L][i] > -0.9 && Math.hypot(x.p[w][0] - x.p[h][0], x.p[w][1] - x.p[h][1]) / T[i] > 0.8); // el puño sale al cuerpo, con el brazo estirado: no se ha caído
  }
  const una = (x, i) => [[PT.pieI, PT.pieD, 0.1], [PT.rodillaI, PT.rodillaD, 0.2]].every(([a, b, k]) => Math.hypot(x.p[a][0] - x.p[b][0], x.p[a][1] - x.p[b][1]) < k * T[i]); // los dos tobillos en el mismo sitio exacto: solo está viendo una pierna (la otra, levantada o tapada). Con los pies juntos de verdad quedan a casi un palmo
  s.vePies = cada((x, i) => Math.min(x.p[PT.pieI][2], x.p[PT.pieD][2]) >= PIE && !una(x, i));
  s.dx = cada((x, i) => (x.p[PT.pieI][0] - x.p[PT.pieD][0]) / T[i]); s.dy = cada((x, i) => (x.p[PT.pieI][1] - x.p[PT.pieD][1]) / T[i]);
  s.desnivel = cada((x, i) => (Math.min(x.p[PT.rodillaI][2], x.p[PT.rodillaD][2]) >= 0.2 ? Math.abs(x.p[PT.rodillaI][1] - x.p[PT.rodillaD][1]) / T[i] : 0)); // una rodilla más alta que la otra
  s.pierna = cada((x) => (x.p[PT.pieI][1] < x.p[PT.pieD][1] ? 'I' : 'D')); // la que está en el aire, si hay alguna
  const deLa = (x, i, que) => x.p[PT[que + s.pierna[i]]]; s.estira = cada((x, i) => { const c = deLa(x, i, 'cadera'), a = deLa(x, i, 'pie'); return Math.hypot(a[0] - c[0], a[1] - c[1]) / T[i]; }); // de la cadera a ese pie
  s.sube = cada((x, i) => (x.c[1] - deLa(x, i, 'pie')[1]) / T[i]); // ese pie, sobre la cadera
  s.rodilla = cada((x, i) => Math.max(x.c[1] - x.p[PT.rodillaI][1], x.c[1] - x.p[PT.rodillaD][1]) / T[i]); // la rodilla más alta, sobre la cadera
  s.coge = cada((x, i) => [PT.manoI, PT.manoD].some((w) => Math.hypot(x.p[w][0] - deLa(x, i, 'pie')[0], x.p[w][1] - deLa(x, i, 'pie')[1]) < 0.4 * T[i])); // se coge el pie: está estirando, no pateando
  return { m, n, s, fps };
}

// Los ratos seguidos en que algo pasa. Un hueco de menos de `une` segundos no los parte; si en el hueco no se ve (null), aguanta hasta `ciego`.
function ratos(si, s, { minimo, une = 0.25, maximo = Infinity, ciego = une }) {
  const r = []; let a = null, ultimo = null, visto = false;
  si.forEach((v, i) => {
    if (v) visto = false; else if (v === false) visto = true;
    if (a !== null && !v && s.t[i] - s.t[ultimo] > (visto ? une : ciego)) { r.push([a, ultimo]); a = null; }
    if (v) { if (a === null) a = i; ultimo = i; }
  });
  if (a !== null) r.push([a, ultimo]);
  return r.filter(([x, y]) => { const d = s.t[y] - s.t[x]; return d >= minimo - 1e-6 && d <= maximo; });
}
const peor = (a, [x, y], mayor = true) => { let k = x; for (let i = x; i <= y; i++) if (!Number.isFinite(a[k]) || (mayor ? a[i] > a[k] : a[i] < a[k])) k = i; return k; };

// Cuándo tiene una pierna en el aire: un pie mucho más alto que el otro, la rodilla cerca de la cadera o un pie que cruza de golpe. Ahí el tronco se echa atrás y un brazo equilibra, y está bien.
function patadas({ s, n, fps }) {
  const normal = med(s.dy) || 0, dos = Math.max(1, Math.round(0.2 * fps)); const golpe = (i) => i >= dos && s.t[i] - s.t[i - dos] < 0.35 && s.vePies[i - dos] && (Math.abs(s.dx[i] - s.dx[i - dos]) > 0.85 || Math.abs(s.dy[i] - s.dy[i - dos]) > 0.6);
  return ratos(Array.from({ length: n }, (_, i) => s.vePies[i] && Math.abs(s.dy[i] - normal) > 0.55 || s.rodilla[i] > -0.32 || s.desnivel[i] > 0.42 || golpe(i)), s, { minimo: 0, une: 0.35 });
}

export function mide(datos, { minimo = 3 } = {}) {
  const total = datos.puntos.length, x = senales(datos); const nada = { visto: total ? datos.puntos.filter((q) => q.p).length / total : 0, dura: datos.hasta - datos.desde, patadas: 0, parado: 0, manos: null, cuerpo: null, pies: null }; if (!x) return nada;
  const { s, n, fps } = x, K = Array.from({ length: n }, (_, i) => i), pat = patadas(x), dentro = (lista, i, antes = 0, luego = 0) => lista.some(([a, z]) => s.t[i] >= s.t[a] - antes && s.t[i] <= s.t[z] + luego);
  const desdeEl = (v) => { let a = 0, b = n; while (a < b) { const c = (a + b) >> 1; if (s.t[c] < v) a = c + 1; else b = c; } return a; };
  const patea = (i, antes = 0.25, luego = 0.35) => dentro(pat, i, antes, luego), entre = (a, b) => { const r = []; for (let i = desdeEl(a); i < n && s.t[i] <= b; i++) r.push(i); return r; };
  const parte = (juzgados, momentos, mas = {}) => ({ visto: juzgados.length / total, seVe: juzgados.length >= Math.max(minimo * fps, total * 0.3), ...mas, momentos: momentos.map(({ r, ...q }) => ({ t: +s.t[q.k ?? (r[0] + r[1]) >> 1].toFixed(2), de: +s.t[r[0]].toFixed(2), a: +s.t[r[1]].toFixed(2), tipo: q.tipo, ...(q.mano && { mano: q.mano }), ...(q.grados && { grados: q.grados }) })) });
  const juntos = (a, b, hueco) => s.t[a[0]] <= s.t[b[1]] + hueco && s.t[a[1]] >= s.t[b[0]] - hueco; const sinRepetir = (lista, hueco) => lista.sort((a, b) => a.r[0] - b.r[0]).filter((q, i, todos) => !todos.slice(0, i).some((y) => juntos(q.r, y.r, hueco)));
  const deLado = (i) => Math.abs(s.perfil[i]) >= 0.08, muyDeLado = (i) => Math.abs(s.perfil[i]) >= 0.12, deEspaldas = (i) => s.ancho[i] < -0.25 && Math.abs(s.perfil[i]) < 0.15;

  // Cuándo descansa: los dos brazos colgando un buen rato. Tener las manos en el pecho no es descansar.
  const cuelga = (L, i) => s['ve' + L][i] && s['muneca' + L][i] < -0.62, pausas = ratos(K.map((i) => cuelga('I', i) && cuelga('D', i)), s, { minimo: 2.4, une: 0.5 }), descansa = (i) => dentro(pausas, i, 0.4, 0.6);
  const libre = K.filter((i) => !patea(i) && !descansa(i)), pega = (L, i) => s['pega' + L][i];

  // CUERPO. Lo que baja la cabeza sin que bajen las piernas es la espalda que se dobla. Al esquivar bien baja la cadera; el tronco solo acompaña.
  const dePie = K.map((i) => cuantil(entre(s.t[i] - 2.5, s.t[i] + 2.5).filter((j) => !patea(j)).map((j) => s.cadera[j]), 0.6)), hunde = K.map((i) => Math.max(0, dePie[i] - s.cadera[i])); // cuánto ha bajado la cadera
  const limite = Math.max(22, Math.min(30, (med(libre.map((i) => s.inclina[i])) || 0) + 14));
  const dobla = K.map((i) => (patea(i, 0.3, 0.6) || descansa(i) ? false : 1 - s.recto[i] > 0.22 && (Number.isFinite(hunde[i]) ? hunde[i] : 0) < (1 - s.recto[i]) * 0.75 || muyDeLado(i) && s.inclina[i] > 42));
  const echa = K.map((i) => !patea(i, 0.3, 0.6) && !descansa(i) && (muyDeLado(i) && s.inclina[i] > limite || 1 - s.recto[i] > 0.22 && dobla[i]));
  const cuerpo = [];
  for (const r of ratos(K.map((i) => echa[i] && (pega('I', i) || pega('D', i) || dobla[i])), s, { minimo: 0.1, une: 0.3 })) {
    const k = peor(s.recto, r, false), w = K.slice(Math.max(0, r[0] - 1), r[1] + 2), grados = Math.round(Math.max(s.inclina[k], Math.acos(Math.min(1, s.recto[k])) * 180 / Math.PI));
    if (w.filter((i) => pega('I', i) || pega('D', i)).length >= Math.max(2, w.length * 0.35)) cuerpo.push({ r, k, tipo: 'llegar', grados }); else if (K.slice(r[0], r[1] + 1).filter((i) => dobla[i]).length >= 2) cuerpo.push({ r, k, tipo: 'esquivar', grados });
  }
  // Con la rodilla arriba (no agachado), la cadera va delante y la espalda un poco atrás. Si el tronco va hacia delante, la cadera se ha quedado.
  for (const [a, z] of pat) { const w = K.slice(a, z + 1).filter((i) => Math.abs(s.perfil[i]) > 0.15 && s.rodilla[i] > -0.2 && !(hunde[i] > 0.25)), alta = w.length ? peor(s.rodilla, [w[0], w.at(-1)]) : -1; if (w.length >= 2 && Math.max(...K.slice(a, z + 1).map((i) => s.estira[i])) < 1.35 && s.inclina[alta] > 20) cuerpo.push({ r: [w[0], w.at(-1)], k: alta, tipo: 'cadera', grados: Math.round(s.inclina[alta]) }); }
  // La cara hacia el suelo un buen rato, sin estar agachado ni en una patada.
  for (const r of ratos(K.map((i) => (Number.isFinite(s.mirada[i]) ? s.mirada[i] > 0.2 && s.recto[i] > 0.85 && !patea(i, 0.4, 0.5) && !descansa(i) : null)), s, { minimo: 0.5, une: 0.2, ciego: 0.3 })) cuerpo.push({ r, k: peor(s.mirada, r), tipo: 'mirar' });
  const erguido = cuantil(libre.map((i) => s.alta[i]), 0.6), agacha = ratos(K.map((i) => s.alta[i] < erguido - 0.32 && !patea(i, 0.3, 0.6) && !descansa(i)), s, { minimo: 0.1, une: 0.35 });

  // MANOS. La punta del guante por debajo de la barbilla y sin estar saliendo a pegar.
  const otraDe = { I: 'D', D: 'I' }, abajo = (L, i, tope = PECHO) => s['ve' + L][i] && !pega(L, i) && !(s['bajo' + L][i] && !pega(otraDe[L], i)) && s['alto' + L][i] < tope;
  const suele = Object.fromEntries(['I', 'D'].map((L) => [L, med(libre.filter((i) => s['ve' + L][i] && !pega(L, i) && s['alto' + L][i] > PECHO).map((i) => s['alto' + L][i]))])); // a qué altura lleva cada mano cuando la tiene arriba
  const sale = K.filter((i) => ['I', 'D'].some((L) => pega(L, i) && Math.abs(s['alcance' + L][i]) > 0.95)), plano = med(s.dy) || 0, pisa = K.map((i) => { const w = entre(s.t[i] - 0.35, s.t[i] + 0.35).filter((j) => s.vePies[j]); return w.length > 2 && Math.max(...w.map((j) => s.dx[j])) - Math.min(...w.map((j) => s.dx[j])) > 0.34 && w.every((j) => Math.abs(s.dy[j] - plano) < 0.3); }); // da pasos, con los dos pies en el suelo
  const manos = [];
  for (const [L, O] of Object.entries(otraDe)) for (const largo of ratos(K.map((i) => (descansa(i) || patea(i, 0.1, 0.25) ? false : s['ve' + L][i] ? abajo(L, i) : null)), s, { minimo: 0.3, ciego: 0.6 })) {
    if (s.t[largo[0]] < s.t[0] + 0.3 && largo[0] < fps * 2 && s['muneca' + L][largo[0]] < -0.6 || s.t[largo[1]] > s.t[n - 1] - 0.3 && s['muneca' + L][largo[1]] < -0.6) continue; // al empezar y al acabar el vídeo todavía no está en guardia, o ya no
    const trozos = Math.max(1, Math.round((s.t[largo[1]] - s.t[largo[0]]) / 3)); // si las lleva abajo mucho rato, no es una vez: es todo el rato
    for (let j = 0; j < trozos; j++) {
      const w = K.slice(largo[0], largo[1] + 1).filter((i) => s.t[i] >= s.t[largo[0]] + (s.t[largo[1]] - s.t[largo[0]]) * j / trozos && s.t[i] <= s.t[largo[0]] + (s.t[largo[1]] - s.t[largo[0]]) * (j + 1) / trozos && abajo(L, i)); if (w.length < 3) continue;
      const r = [w[0], w.at(-1)], k = w.reduce((q, i) => (s['alto' + L][i] < s['alto' + L][q] ? i : q), w[0]), a = s.t[r[0]], z = s.t[r[1]];
      if (w.reduce((q, i) => q + Math.max(0, s['fia' + L][i] - 0.18), 0) * 10 / fps < 0.8 || deEspaldas(k) && z - a < 0.7) continue; // se ve demasiado mal para decirlo
      const otra = w.filter((i) => pega(O, i)).length, conLaOtra = otra >= Math.max(2, w.length * 0.4), aqui = entre(a - 0.05, z + 0.15); if (!conLaOtra && aqui.filter((i) => s['bajo' + L][i]).length >= Math.max(1, aqui.length * 0.3)) continue; // pega al cuerpo
      const luego = Math.max(...entre(z, z + 0.5).filter((i) => s['ve' + L][i]).map((i) => (pega(L, i) ? 9 : s['alto' + L][i])), -9) - suele[L], flexion = med([...entre(a - 0.6, a - 0.1), ...entre(z + 0.2, z + 0.7)].map((i) => s.cadera[i])) - Math.min(...w.map((i) => s.cadera[i]).filter(Number.isFinite));
      const suya = w.filter((i) => s['ve' + O][i]).map((i) => Math.abs(s['alto' + O][i] - suele[O])), quieta = suya.length > 1 && med(suya) < 0.11; // la otra mano no se ha movido de su sitio
      const carga = !conLaOtra && z - a < 0.8 && (luego > 0.12 || flexion > 0.05 && flexion < 0.3 && luego > (quieta ? -0.1 : 0.02)), sube = w.filter((i) => s.desnivel[i] > 0.24 && s.vePies[i] && Math.abs(s.dy[i] - plano) > 0.2).length >= Math.max(2, w.length * 0.4); // baja con las piernas y sale a pegar: es un uppercut
      // El gancho al cuerpo va con el brazo doblado: la mano sale hacia delante y abajo un instante, y la otra se queda arriba tapando. Eso es un golpe, no una mano que se cae.
      const tapa = w.filter((i) => s['alto' + O][i] > 0.1 && !pega(O, i)).length, asoma = w.filter((i) => Math.abs(s['alcance' + L][i]) > 0.6 && s['brazo' + L][i] > 0.68).length;
      if (!conLaOtra && !sube && z - a < 0.9 && tapa >= w.length * 0.7 && asoma >= Math.max(3, w.length * 0.4)) continue;
      if (carga && !sube) { if (s['muneca' + L][k] >= -0.78 || flexion > 0.16) continue; if (luego > 0.07 || quieta) { manos.push({ r, k, tipo: 'cargar', mano: L }); continue; } }
      const antes = sale.filter((i) => s.t[i] <= a + 0.1).at(-1), despues = sale.find((i) => s.t[i] > a + 0.1);
      const tipo = sube ? 'rodilla' : otra >= 2 || w.length < 6 && otra ? 'pegar' : dentro(agacha, k, 0.1, 0.1) ? 'soltar' : antes !== undefined && a - s.t[antes] < 0.6 && (despues === undefined || s.t[despues] - a > 0.7) ? 'acabar' : w.filter((i) => pisa[i]).length > w.length / 2 ? 'moverse' : 'guardia';
      manos.push({ r, k, tipo, mano: L });
    }
  }
  for (const [a, z] of pat) {
    const w = K.slice(a, z + 1), estirada = w.some((i) => s.estira[i] > 1.3 && Math.abs(s.dy[i]) > 0.7 || s.sube[i] > -0.6 && s.rodilla[i] - s.sube[i] < 0.35); // en una patada la pierna se estira; en una rodilla o un bloqueo, el pie cuelga
    if (estirada) { const libres = w.filter((i) => s.veI[i] && s.veD[i] && Math.abs(s.dy[i]) > 0.5 && !s.caraI[i] && !s.caraD[i] && !s.coge[i] && Math.min(s.altoI[i], s.altoD[i]) < PECHO); if (libres.length >= 2) manos.push({ r: [libres[0], libres.at(-1)], tipo: 'patear' }); }
    else if (w.some((i) => deLado(i) && s.rodilla[i] > -0.1)) for (const L of ['I', 'D']) { const v = entre(s.t[a] - 0.15, s.t[z] + 0.1).filter((i) => abajo(L, i, -0.3) && s['fia' + L][i] >= 0.3); if (v.length >= 3) manos.push({ r: [v[0], v.at(-1)], k: v.reduce((q, i) => (s['alto' + L][i] < s['alto' + L][q] ? i : q), v[0]), tipo: 'rodilla', mano: L }); }
  }
  // Dejar el brazo fuera después de pegar: estirado casi un segundo, o mucho más de lo que tarda él normalmente (si se le ven unos cuantos golpes). Cuenta lo que está parado fuera, no lo que tarda en ir y volver: así, hacerlo despacio no es un fallo.
  for (const L of ['I', 'D']) {
    const golpes = ratos(K.map((i) => deLado(i) && pega(L, i) && !patea(i, 0.4, 0.4) && !descansa(i)), s, { minimo: 0, une: 0.12, maximo: 6 }).map((r) => { const w = K.slice(r[0], r[1] + 1), tope = Math.max(...w.map((i) => Math.abs(s['alcance' + L][i]))), q = w.filter((i) => Math.abs(s['alcance' + L][i]) > tope * 0.88); return { r: [q[0], q.at(-1)], dura: s.t[q.at(-1)] - s.t[q[0]] }; });
    const suya = golpes.length >= 5 ? med(golpes.map((g) => g.dura)) : 1; for (const { r, dura } of golpes) if (dura >= (suya < 0.3 ? 0.55 : 0.85)) manos.push({ r, tipo: 'fuera', mano: L });
  }
  const veManos = K.filter((i) => (s.veI[i] || s.veD[i]) && !descansa(i));

  // El brazo abierto en el crochet, que solo se ve de frente: el puño va lejos, a un lado, con el brazo casi estirado.
  for (const [L, h, , w] of LADOS) for (const r of ratos(K.map((i) => Math.abs(s.perfil[i]) < 0.06 && Math.abs(s.ancho[i]) > 0.4 && s['ve' + L][i] && !patea(i, 0.4, 0.4) && !descansa(i) && s['muneca' + L][i] > -0.35 && s['muneca' + L][i] < 0.45 && (x.m[i].p[w][0] - x.m[i].p[h][0]) * Math.sign(s.ancho[i]) * (L === 'I' ? 1 : -1) / s.T[i] > 0.84), s, { minimo: 0.05, une: 0.25, maximo: 1.2 })) manos.push({ r, tipo: 'abrir', mano: L });
  // PIES. Cruzados: el orden en que los lleva él, cambiado un momento. Juntos: comparado con lo separados que los lleva. Si nunca se le ven separados, es que desde ahí no se ve (de frente solo se ve si los cruza).
  const lejos = K.map((i) => Math.hypot(s.dx[i], s.dy[i])), firme = K.filter((i) => s.vePies[i] && !patea(i, 0.1, 0.1) && !descansa(i)), suelen = cuantil(firme.map((i) => lejos[i]), 0.65);
  // Al girar, los pies se ven de otra manera sin haberse movido mal: solo se compara con los momentos en que se le ve desde el mismo sitio.
  const igual = (i, j) => Math.abs(s.anchoYa[i] - s.anchoYa[j]) < 0.24 && Math.abs(s.perfilYa[i] - s.perfilYa[j]) < 0.07;
  const vistas = new Map(), separa = K.map((i) => { // lo que suele separarlos, visto desde ahí
    const vista = `${Math.round(s.anchoYa[i] / 0.06)} ${Math.round(s.perfilYa[i] / 0.025)}`; if (!vistas.has(vista)) { const w = firme.filter((j) => igual(i, j)); vistas.set(vista, w.length >= fps * 1.5 ? cuantil(w.map((j) => lejos[j]), 0.65) : 0); }
    return Math.max(vistas.get(vista), Math.abs(s.perfilYa[i]) >= 0.19 ? suelen : 0);
  });
  const pegados = ratos(K.map((i) => s.vePies[i] && separa[i] >= 0.55 && lejos[i] < Math.min(0.45, separa[i] * 0.42) && !descansa(i) && !(cuelga('I', i) && cuelga('D', i))), s, { minimo: 0.4, maximo: 6 });
  const suyo = K.map((i) => { const w = entre(s.t[i] - 2.5, s.t[i] + 2.5).filter((j) => s.vePies[j] && !patea(j, 0.1, 0.2) && igual(i, j)); return w.length >= fps ? med(w.map((j) => s.dx[j])) : NaN; }); // en qué orden los lleva, de un lado a otro
  const cruza = ratos(K.map((i) => s.vePies[i] && !patea(i, 0.4, 0.7) && !descansa(i) && Math.abs(suyo[i]) > 0.25 && s.dx[i] * Math.sign(suyo[i]) < -0.15), s, { minimo: 0.18, une: 0.2, maximo: 1.3 });
  // Un paso demasiado largo: casi un metro de pie a pie. En una guardia bien puesta hay la mitad.
  const largos = ratos(K.map((i) => s.vePies[i] && !patea(i, 0.5, 0.8) && !descansa(i) && lejos[i] > Math.max(1.85, suelen * 1.45)), s, { minimo: 0.1, une: 0.2, maximo: 1.3 });
  // El frontal sin subir antes la rodilla: la pierna va recta desde el suelo hasta arriba y la rodilla no pasa de la cadera. Solo se ve de lado. Si los hombros giran o el cuerpo no se echa atrás, no es un frontal: es una patada de lado.
  const pendulo = []; for (const [a, z] of pat) {
    const alto = peor(s.sube, [a, z]), sube = entre(s.t[alto] - 0.5, s.t[alto]).filter((i) => Math.abs(s.dy[i] - plano) > 0.25 && s.pierna[i] === s.pierna[alto]); const cerca = entre(s.t[alto] - 0.6, s.t[alto] + 0.6).map((i) => s.anchoYa[i]); if (sube.length < 2 || !sube.every((i) => s.vePies[i] && Math.abs(s.perfil[i]) > 0.13) || Math.max(...cerca) - Math.min(...cerca) > 0.5 || !(s.inclina[alto] < -8)) continue;
    if (s.sube[alto] > -0.9 && s.sube[alto] < 0.1 && Math.max(...K.slice(a, z + 1).map((i) => s.rodilla[i])) < 0.03 && Math.min(...sube.map((i) => s.estira[i])) > 1.55) pendulo.push({ r: [sube[0], alto], k: alto });
  }
  const deVerdad = pat.filter(([a, z]) => K.slice(a, z + 1).some((i) => s.rodilla[i] > -0.25 || s.vePies[i] && Math.abs(s.dy[i] - plano) > 0.7)), trasPatada = (r) => deVerdad.some(([a, z]) => s.t[r[0]] >= s.t[a] - 0.1 && s.t[r[0]] - s.t[z] < 0.7), antesDePatada = (r) => deVerdad.some(([a]) => s.t[a] > s.t[r[0]] && s.t[a] - s.t[r[1]] < 0.6); // un pie que se mueve deprisa no es una patada

  return { ...nada, patadas: pat.length, parado: pausas.reduce((q, [a, z]) => q + s.t[z] - s.t[a], 0) / Math.max(nada.dura, 1),
    manos: parte(veManos, sinRepetir(manos, 0.3), { cada: Math.min(...['I', 'D'].map((L) => K.filter((i) => s['ve' + L][i] && !descansa(i)).length)) / total }), cuerpo: parte(libre, cuerpo, { agacha: Math.max(agacha.length, cuerpo.filter((q) => q.tipo === 'esquivar').length) }),
    pies: parte(suelen >= 0.55 || cruza.length > 1 ? firme : [], sinRepetir([...cruza.map((r) => ({ r, tipo: 'cruzar' })), ...pendulo.map((q) => ({ ...q, tipo: 'estirar' })), ...largos.map((r) => ({ r, k: peor(lejos, r), tipo: 'largo' })), ...pegados.filter((r) => !cruza.some((c) => juntos(r, c, 0.2)) && (trasPatada(r) || !antesDePatada(r))).map((r) => ({ r, tipo: trasPatada(r) ? 'patear' : 'juntos' }))], 0.2)) };
}

// Mirar dos veces: `vistos` son sus puntos en los momentos señalados, vistos otra vez más de cerca. Un fallo solo vale si sale en las dos miradas; si no, se queda en duda: ni se le dice ni se le felicita por ello.
export function confirma(datos, primera, vistos) {
  const puntos = datos.puntos.map((q) => (vistos.has(q.t) ? { t: q.t, p: vistos.get(q.t) } : q)), nuevos = { ...datos, puntos }, x = senales(nuevos), medida = { ...primera }; if (!x) return { medida: primera, datos };
  const otra = mide(nuevos), { s } = x, baja = (L, i) => s['fia' + L][i] >= 0.16 && s['alto' + L][i] < PECHO + 0.04, manos = (q) => (q.mano ? [q.mano] : ['I', 'D']);
  // Las dos miradas, por separado, dicen lo mismo: ahí ya no hace falta que la segunda se vea tan clara.
  const igual = { guardia: 1, pegar: 1, acabar: 1, moverse: 1, soltar: 1, cargar: 1, rodilla: 1, llegar: 2, esquivar: 2 };
  const miradas = (q) => datos.puntos.filter((y) => vistos.has(y.t) && y.t >= q.de - 0.06 && y.t <= q.a + 0.06).length;
  const sigue = (q, parte) => {
    const n = miradas(q), w = s.t.flatMap((t, i) => (vistos.has(t) && t >= q.de - 0.06 && t <= q.a + 0.06 ? [i] : [])), si = igual[q.tipo] === 1 ? w.filter((i) => manos(q).some((L) => baja(L, i))).length : igual[q.tipo] === 2 ? w.filter((i) => 1 - s.recto[i] > 0.17 || Math.abs(s.perfil[i]) >= 0.12 && s.inclina[i] > 26).length : 0;
    return igual[q.tipo] ? si >= Math.min(2, n) && si >= n * 0.6 : Boolean(otra[parte]?.momentos.some((y) => y.de <= q.t + 0.06 && y.a >= q.t - 0.06 && (!q.mano || !y.mano || q.mano === y.mano)));
  };
  for (const parte of ['manos', 'cuerpo', 'pies']) if (primera[parte]) {
    const todos = primera[parte].momentos, mirados = todos.filter(miradas), ciertos = mirados.filter((q) => sigue(q, parte)), cuantos = (lista, q) => lista.filter((y) => y.tipo === q.tipo).length;
    const momentos = todos.filter((q) => (mirados.includes(q) ? ciertos.includes(q) : cuantos(ciertos, q) >= cuantos(mirados, q) * 0.6)); // los que no ha dado tiempo a volver a mirar valen si casi todos los suyos han valido
    medida[parte] = { ...primera[parte], momentos, dudas: todos.length - momentos.length };
  }
  return { medida, datos: { ...datos, puntos: puntos.map((q, i) => (q.p ? q : datos.puntos[i])) } };
}
