// Qué se le repite al alumno en su vídeo: tres miradas (manos, cuerpo y pies), cada una con los segundos exactos.
// Solo cuentas sobre sus puntos. Regla de oro: lo que no se ve no se juzga, y lo que pasa una vez no es un fallo.
// Medidas en largos de tronco (de los hombros a la cadera, medio metro más o menos), para que dé igual lo lejos que esté la cámara.
import { PT, tronco } from './seguir.js';

const orden = (a) => a.filter(Number.isFinite).sort((x, y) => x - y);
const cuantil = (a, q) => { const b = orden(a); return b.length ? b[Math.min(b.length - 1, Math.floor(q * b.length))] : NaN; };
const med = (a) => cuantil(a, 0.5);
const alisa = (a) => { const b = a.map((_, i) => med(a.slice(Math.max(0, i - 1), i + 2))); return b.map((_, i) => { const z = b.slice(Math.max(0, i - 1), i + 2).filter(Number.isFinite); return z.length ? z.reduce((x, y) => x + y, 0) / z.length : NaN; }); };
const MANO = 0.24, PIE = 0.16; // por debajo de esta seguridad, la mano o el pie no cuentan como vistos
const LADOS = [['I', PT.hombroI, PT.codoI, PT.manoI], ['D', PT.hombroD, PT.codoD, PT.manoD]];

function senales({ puntos, porSegundo: fps }) {
  const m = puntos.filter((x) => x.p).map(({ t, p }) => ({ t, p, ...tronco(p) })), n = m.length; if (n < fps) return null;
  const cerca = (i, seg) => m.slice(Math.max(0, i - Math.round(seg * fps)), i + Math.round(seg * fps) + 1), cada = (f) => m.map((x, i) => f(x, i));
  const T = cada((_, i) => cuantil(cerca(i, 2.5).map((x) => x.T), 0.65)); // su tronco estirado; más corto que esto es que se dobla
  const perfil = cada((_, i) => med(cerca(i, 0.8).map((x) => (x.p[PT.nariz][0] - (x.p[PT.orejaI][0] + x.p[PT.orejaD][0]) / 2) / x.T))); // 0, de frente; 0,2, de lado del todo; el signo, hacia dónde mira
  const ancho = cada((_, i) => med(cerca(i, 0.8).map((x) => (x.p[PT.hombroI][0] - x.p[PT.hombroD][0]) / x.T))); // en negativo, está de espaldas a la cámara
  const dir = perfil.map((v) => (v < 0 ? -1 : 1));
  const s = { t: cada((x) => x.t), T, perfil, ancho, dir,
    inclina: alisa(cada((x, i) => Math.atan2((x.h[0] - x.c[0]) * dir[i], x.c[1] - x.h[1]) * 180 / Math.PI)),
    recto: alisa(cada((x, i) => (x.c[1] - x.h[1]) / T[i])),
    alta: alisa(cada((x, i) => ((Math.min(x.p[PT.pieI][2], x.p[PT.pieD][2]) >= PIE ? Math.max(x.p[PT.pieI][1], x.p[PT.pieD][1]) : NaN) - x.p[PT.nariz][1]) / T[i])) }; // de los pies a la cara
  for (const [L, h, c, w] of LADOS) {
    const tapada = (x, i) => ancho[i] < -0.25 && x.p[w][0] > Math.min(x.p[PT.hombroI][0], x.p[PT.hombroD][0]) - 0.12 * T[i] && x.p[w][0] < Math.max(x.p[PT.hombroI][0], x.p[PT.hombroD][0]) + 0.12 * T[i]; // de espaldas, la mano la tapa el cuerpo
    s['ve' + L] = cada((x, i) => x.p[w][2] >= MANO && Math.hypot(x.p[w][0] - x.p[c][0], x.p[w][1] - x.p[c][1]) > 0.12 * T[i] && !tapada(x, i)); // a veces pega la muñeca al codo: esa mano no se está viendo
    s['fia' + L] = cada((x) => x.p[w][2]);
    s['alto' + L] = cada((x, i) => (x.h[1] - x.p[w][1]) / T[i]);
    s['alcance' + L] = cada((x, i) => (x.p[w][0] - x.p[h][0]) * dir[i] / T[i]);
    s['cara' + L] = cada((x, i) => Math.hypot(x.p[w][0] - x.p[PT.nariz][0], x.p[w][1] - x.p[PT.nariz][1]) / T[i] < 0.6);
  }
  s.vePies = cada((x) => Math.min(x.p[PT.pieI][2], x.p[PT.pieD][2]) >= PIE);
  s.dx = cada((x, i) => (x.p[PT.pieI][0] - x.p[PT.pieD][0]) / T[i]); s.dy = cada((x, i) => (x.p[PT.pieI][1] - x.p[PT.pieD][1]) / T[i]);
  s.desnivel = cada((x, i) => (Math.min(x.p[PT.rodillaI][2], x.p[PT.rodillaD][2]) >= 0.2 ? Math.abs(x.p[PT.rodillaI][1] - x.p[PT.rodillaD][1]) / T[i] : 0)); // una rodilla más alta que la otra
  s.estira = cada((x, i) => { const [c, a] = x.p[PT.pieI][1] < x.p[PT.pieD][1] ? [PT.caderaI, PT.pieI] : [PT.caderaD, PT.pieD]; return Math.hypot(x.p[a][0] - x.p[c][0], x.p[a][1] - x.p[c][1]) / T[i]; }); // de la cadera al pie que está más alto
  s.cadera = cada((x, i) => (x.p[PT.caderaI][0] - x.p[PT.caderaD][0]) / T[i]);
  s.rodilla = cada((x, i) => Math.max(x.c[1] - x.p[PT.rodillaI][1], x.c[1] - x.p[PT.rodillaD][1]) / T[i]);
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
const peor = (a, [x, y], mayor = true) => { let k = x; for (let i = x; i <= y; i++) if (mayor ? a[i] > a[k] : a[i] < a[k]) k = i; return k; };

// Cuándo patea o sube la rodilla: un pie mucho más alto que el otro, la rodilla cerca de la cadera o un pie que cruza de golpe. Ahí un brazo baja para equilibrar y el tronco se echa atrás, y está bien.
function patadas({ s, n, fps }) {
  const normal = med(s.dy) || 0, dos = Math.max(1, Math.round(0.2 * fps)); const golpe = (i) => i >= dos && s.t[i] - s.t[i - dos] < 0.35 && s.vePies[i - dos] && (Math.abs(s.dx[i] - s.dx[i - dos]) > 0.85 || Math.abs(s.dy[i] - s.dy[i - dos]) > 0.6);
  return ratos(Array.from({ length: n }, (_, i) => s.vePies[i] && Math.abs(s.dy[i] - normal) > 0.55 || s.rodilla[i] > -0.32 || s.desnivel[i] > 0.42 || golpe(i)), s, { minimo: 0, une: 0.35 });
}

export function mide(datos, { minimo = 3 } = {}) {
  const total = datos.puntos.length, x = senales(datos); const nada = { visto: total ? datos.puntos.filter((q) => q.p).length / total : 0, dura: datos.hasta - datos.desde, patadas: 0, parado: 0, manos: null, cuerpo: null, pies: null }; if (!x) return nada;
  const { s, n } = x, K = Array.from({ length: n }, (_, i) => i), pat = patadas(x), dentro = (lista, i, antes = 0, luego = 0) => lista.some(([a, z]) => s.t[i] >= s.t[a] - antes && s.t[i] <= s.t[z] + luego);
  const patea = (i, antes = 0.25, luego = 0.35) => dentro(pat, i, antes, luego);
  const parte = (juzgados, momentos, mas = {}) => ({ visto: juzgados.length / total, seVe: juzgados.length >= Math.max(minimo * x.fps, total * 0.3), ...mas, momentos: momentos.map(({ r, ...q }) => ({ t: +s.t[q.k ?? (r[0] + r[1]) >> 1].toFixed(2), de: +s.t[r[0]].toFixed(2), a: +s.t[r[1]].toFixed(2), tipo: q.tipo, ...(q.mano && { mano: q.mano }), ...(q.grados && { grados: q.grados }) })) });
  const juntos = (a, b, hueco) => s.t[a[0]] <= s.t[b[1]] + hueco && s.t[a[1]] >= s.t[b[0]] - hueco; const sinRepetir = (lista, hueco) => lista.sort((a, b) => a.r[0] - b.r[0]).filter((q, i, todos) => !todos.slice(0, i).some((y) => juntos(q.r, y.r, hueco)));

  // MANOS. Una mano por debajo del pecho un rato. Si las dos están abajo mucho tiempo es que está descansando, no entrenando.
  const abajo = (L, i, limite = -0.45) => s['ve' + L][i] && s['alto' + L][i] < limite, pega = (L, i) => s['ve' + L][i] && s['alcance' + L][i] > 0.62 && s['alto' + L][i] > -0.35;
  const pausas = ratos(K.map((i) => abajo('I', i, -0.4) && abajo('D', i, -0.4)), s, { minimo: 2.6, une: 0.5 }), descansa = (i) => dentro(pausas, i);

  // CUERPO. De lado, cuánto se inclina el tronco, comparado con cómo lo lleva él. Desde cualquier sitio, cuánto se le acorta: un tronco que se dobla hacia la cámara se ve más corto.
  const libre = K.filter((i) => !patea(i) && !descansa(i)), limite = Math.max(18, Math.min(27, (med(libre.map((i) => s.inclina[i])) || 0) + 12));
  const doblado = ratos(K.map((i) => !patea(i, 0.3, 0.6) && !descansa(i) && (Math.abs(s.perfil[i]) >= 0.05 && s.inclina[i] > limite || s.recto[i] < 0.79)), s, { minimo: 0.2, une: 0.3 });
  const cuerpo = doblado.map((r) => { const k = peor(s.recto, r, false), w = K.slice(Math.max(0, r[0] - 1), r[1] + 2); return { r, k, tipo: w.filter((i) => pega('I', i) || pega('D', i)).length >= Math.max(2, w.length * 0.35) ? 'llegar' : 'esquivar', grados: Math.round(Math.max(s.inclina[k], Math.acos(Math.min(1, s.recto[k])) * 180 / Math.PI)) }; });
  const dePie = cuantil(libre.map((i) => s.alta[i]), 0.6), agacha = ratos(K.map((i) => s.alta[i] < dePie - 0.32 && !patea(i, 0.3, 0.6) && !descansa(i)), s, { minimo: 0.1, une: 0.35 });

  const manos = [], sueleLlegar = Object.fromEntries(['I', 'D'].map((L) => [L, Math.max(0.6, (med(K.filter((i) => s['ve' + L][i]).map((i) => s['alcance' + L][i])) || 0) + 0.3)]));
  for (const [L, O] of [['I', 'D'], ['D', 'I']]) for (const r of ratos(K.map((i) => (descansa(i) || patea(i) ? false : s['ve' + L][i] ? abajo(L, i) : null)), s, { minimo: 0.28, maximo: 4, ciego: 0.8 })) {
    const w = K.slice(r[0], r[1] + 1).filter((i) => abajo(L, i)), k = w.reduce((q, i) => (s['alto' + L][i] < s['alto' + L][q] ? i : q), w[0]), luego = K.filter((i) => s.t[i] > s.t[r[1]] && s.t[i] < s.t[r[1]] + 0.6);
    if (s.t[r[0]] < s.t[0] + 0.3 && r[0] < x.fps * 2 || s.t[r[1]] > s.t[n - 1] - 0.3) continue; // al empezar y al acabar el vídeo todavía no está en guardia, o ya no
    if (med(w.map((i) => s['fia' + L][i])) < 0.36 || w.filter((i) => dentro(doblado, i, 0.1, 0.1)).length > w.length / 2) continue; // no se ve lo bastante, o es que está doblado (ya cuenta en el cuerpo)
    if (s['alto' + L][k] > -0.85 && luego.some((i) => s['ve' + L][i] && s['alcance' + L][i] > sueleLlegar[L] && s['alto' + L][i] > -0.15)) continue; // baja un poco y sale a pegar: es la carga de un uppercut
    manos.push({ r, k, tipo: w.some((i) => pega(O, i)) ? 'pegar' : 'guardia', mano: L });
  }
  for (const [a, z] of pat) { if (!K.slice(a, z + 1).some((i) => s.estira[i] > 1.3 && Math.abs(s.dy[i]) > 0.9)) continue; // en la rodilla las dos manos tiran hacia abajo: solo cuentan las patadas, con la pierna estirada
    const w = K.filter((i) => s.t[i] >= s.t[a] - 0.1 && s.t[i] <= s.t[z] + 0.2 && !descansa(i) && [['I', 'D'], ['D', 'I']].some(([L, O]) => abajo(L, i, -0.5) && s['fia' + L][i] >= 0.3 && s['ve' + O][i] && !s['cara' + O][i])); if (w.length >= 2) manos.push({ r: [w[0], w[w.length - 1]], tipo: 'patear' });
  }
  const veManos = K.filter((i) => (s.veI[i] || s.veD[i]) && !descansa(i));

  // PIES. Cruzados, o juntos un rato, comparado con lo separados que los lleva él. Si nunca se le ven separados, es que desde ahí no se ve.
  const lejos = K.map((i) => Math.hypot(s.dx[i], s.dy[i])), firme = K.filter((i) => s.vePies[i] && !patea(i, 0.1, 0.1) && !descansa(i)), suelen = cuantil(firme.map((i) => lejos[i]), 0.65), delante = Math.sign(med(firme.map((i) => s.dx[i] * s.dir[i]))) || 1;
  const pegados = ratos(K.map((i) => s.vePies[i] && lejos[i] < Math.min(0.45, suelen * 0.42) && !descansa(i)), s, { minimo: 0.48, maximo: 6 });
  const cruza = ratos(K.map((i) => s.vePies[i] && !patea(i, 0.4, 0.7) && !descansa(i) && (Math.abs(s.cadera[i]) > 0.27 ? s.dx[i] * Math.sign(s.cadera[i]) < -0.12 : Math.abs(s.perfil[i]) > 0.07 && s.dx[i] * s.dir[i] * delante < -0.15)), s, { minimo: 0.18, une: 0.2, maximo: 1.6 });
  const trasPatada = (r) => pat.some(([a, z]) => s.t[r[0]] >= s.t[a] - 0.1 && s.t[r[0]] - s.t[z] < 0.7);

  return { ...nada, patadas: pat.length, parado: pausas.reduce((q, [a, z]) => q + s.t[z] - s.t[a], 0) / Math.max(nada.dura, 1),
    manos: parte(veManos, sinRepetir(manos, 0.3)), cuerpo: parte(libre, cuerpo, { agacha: Math.max(agacha.length, cuerpo.filter((q) => q.tipo === 'esquivar').length) }),
    pies: parte(suelen >= 0.55 ? firme : [], sinRepetir([...pegados.map((r) => ({ r, tipo: trasPatada(r) ? 'patear' : 'juntos' })), ...cruza.map((r) => ({ r, tipo: 'cruzar' }))], 0.2)) };
}
