// Las fotos y los vídeos de «así no / así sí» de los codos, los combos y la rutina de cadera. Salen del mismo entrenador 3D que se ve en la lección. Se sacan con saca.cjs.
import { CODOS_Y_COMBOS } from '../../server/codosContent.mjs';
import { CODOS, COMBOS } from '../../src/Academy/arsenal/contenido.js';
import { montaArsenal } from '../../src/Academy/arsenal/escenario.js';

const LECCIONES = CODOS_Y_COMBOS.lessons, BAJA = ['w', [0.08, -0.40, 0.16]], RAMPA = 0.16;
const suave = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); }, entre = (q, a, b) => Math.min(suave((q - a + RAMPA) / RAMPA), suave((b + RAMPA - q) / RAMPA));
const hacia = (v, w, k) => v.map((x, i) => x + (w[i] - x) * k), mano = (P, l, k, a = BAJA) => { P[`mano_${l}`] = [...P[`mano_${l}`].map(([x, ...r]) => [x * (1 - k), ...r]), [k, ...a]]; };
// EL FALLO de cada una: qué cambia, desde cuándo hasta cuándo, y qué parte del cuerpo se señala.
const FALLOS = {
  'codo-diagonal': ['hand_l', 0.75, 1.5, (P, k) => mano(P, 'l', k)],
  'codo-horizontal': ['hand_r', 0.8, 1.35, (P, k) => { mano(P, 'r', k, ['p', [-0.10, 0.27, 0.52]]); P.codo_r = hacia(P.codo_r, [1, 0.1, 0.1], k); }],
  'codo-ascendente': ['lowerarm_r', 0.6, 1.45, (P, k) => { P.pelvis = hacia(P.pelvis, [-0.02, 0.862, -0.13], k); P.cadera = hacia(P.cadera, [-34, 4, -2], k); P.pecho = hacia(P.pecho, [-22, 8, 0], k); }],
  'codo-lanza': ['foot_l', 0.7, 1.7, (P, k) => { P.pelvis = hacia(P.pelvis, [0, 0.885, 0.0], k); P.pecho = hacia(P.pecho, [34, 40, 0], k); P.pie_l = [[1, 's', [0.10, 0.27], -4, 0, 0, 0]]; P.pie_r = [[1, 's', [-0.15, -0.29], -24, 30, 0, 0]]; }],
  'codo-atras': ['head', 0.9, 1.6, (P, k) => { P.cabeza = hacia(P.cabeza, [0, 10, 0], k); }],
  'codo-descendente': ['pelvis', 0.95, 1.5, (P, k) => { P.pelvis = hacia(P.pelvis, [0, 0.94, -0.06], k); P.pie_l = [[1, 's', [0.10, 0.27], -4, 26 * k, 0, 0]]; P.pie_r = [[1, 's', [-0.15, -0.29], -20, 46, 0, 0]]; }],
  'codo-giro': ['head', 1.05, 1.85, (P, k) => { P.cabeza = hacia(P.cabeza, [P.pecho[0] + 20, 14, 0], k); }, { desde: 12, alto: 10 }],
  'combo-1': ['hand_l', 2.2, 3.1, (P, k) => { mano(P, 'l', k); mano(P, 'r', k); }, { desde: -40, alto: 9 }],
  'combo-2': ['hand_l', 1.02, 1.36, (P, k) => mano(P, 'l', k), { desde: -35, alto: 9 }],
  'combo-3': ['hand_l', 2.75, 3.6, (P, k) => mano(P, 'l', k), { desde: -30, alto: 9 }],
  'combo-4': ['head', 0.95, 1.38, (P, k) => { P.pelvis = hacia(P.pelvis, [0, 0.90, P.pelvis[2] - 0.12], k); P.cadera = hacia(P.cadera, [26, 34, 0], k); P.pecho = hacia(P.pecho, [40, 62, 0], k); P.cabeza = hacia(P.cabeza, [0, 40, 0], k); }],
  'combo-5': ['hand_r', 0.2, 1.15, (P, k) => { mano(P, 'l', k); mano(P, 'r', k); }],
};
// La otra persona: con las manos donde dice el texto, para que se vea el hueco.
const manos = (P, v, desde = 'c') => { for (const l of ['l', 'r']) { P[`mano_${l}`] = [[1, desde, v]]; P[`codo_${l}`] = [0.35, -1, 0.35]; } return P; };
const OTRA = {
  nada: (P) => P, media: (P) => manos(P, [0.12, -0.24, 0.12]), bajas: (P) => manos(P, [0.13, 0.02, 0.30], 'p'), junta: (P) => manos(P, [0.05, -0.08, 0.20]), abierta: (P) => manos(P, [0.21, -0.12, 0.08]),
  inclina: (P) => { P.pecho = [P.pecho[0], 30, P.pecho[2]]; P.cadera = [P.cadera[0], 12, P.cadera[2]]; P.cabeza = [P.cabeza[0], 34, 0]; P.pelvis = [P.pelvis[0], P.pelvis[1] - 0.05, P.pelvis[2] - 0.10]; return P; },
  avanza: (P) => { P.pelvis = [P.pelvis[0], P.pelvis[1] - 0.035, P.pelvis[2] + 0.20]; P.pecho = [P.pecho[0], 13, P.pecho[2]]; P.pie_l = [[1, 's', [0.10, 0.62], -4, -14, 0, 0.02]]; P.pie_r = [[1, 's', [-0.15, -0.26], -30, 42, 0, 0]]; return manos(P, [0.13, -0.18, 0.14]); },
};
const OCASION = { diagonal: 'bajas', horizontal: 'junta', ascendente: 'inclina', lanza: 'avanza', atras: 'nada', descendente: 'inclina', giro: 'avanza' };
const vistaDe = (l) => { const c = CODOS.find((x) => `codo-${x.id}` === l.id); return c ? { desde: c.mira, alto: c.sube } : COMBOS.some((x) => x.id === l.id) ? { desde: 84, alto: 9 } : { desde: 14, alto: 13 }; };

// LAS FOTOS: [archivo, ancho, alto, parte, pieza, segundo, cómo se ve]. Las de los pasos llevan el fondo de la lección; las demás, transparente.
const fotos = [];
for (const l of LECCIONES) {
  const [parte, pieza] = l.clips[0].en3d, v = vistaDe(l), pon = (n, w, h, q, mas = {}, p = [parte, pieza]) => fotos.push([n, w, h, ...p, q, { ...v, solo: q, ...mas }]);
  l.steps.forEach((s) => pon(s.foto, 480, 480, s.t));
  const uno = (n, q, mas) => pon(`3d-${l.id}-${n}`, 400, 520, q, { sin: true, ...mas }), dos = (n, q, mas, p) => pon(`3d-${l.id}-${n}`, 640, 370, q, { desde: 84, alto: 9, ...mas }, p);
  if (parte === 'codo') {
    const [a, b, t, d] = l.steps.map((s) => s.t), espalda = pieza === 'atras', suya = { horizontal: 'junta', ascendente: 'abierta' }[pieza] || 'media', con = (mas = 0, postura = suya) => ({ otro: { mas: espalda ? -mas : mas, espalda, postura: OTRA[postura] } });
    uno('carga', a); uno('golpe', t); dos('llega', t, con()); uno('tapa', t, { cerca: true, desde: 20 }); uno('codo', t, { cerca: true, desde: 60 });
    dos('distancia', 0.05, { sin: true, ...con(0.10, 'nada') }); dos('ocasion', 0.05, { sin: true, ...con({ avanza: 0.34 }[OCASION[pieza]] ?? 0.14, OCASION[pieza]) }); dos('tras', 1.19, {}, ['combo', 'combo-2']); dos('hueco', t, { ...con(), desde: espalda ? 50 : 128, alto: 16 }); dos('lejos', t, { sin: true, ...con(0.55) }); dos('jab', 0.75, {}, ['combo', 'combo-1']);
    uno('a1', a, { desde: v.desde + 14 }); uno('a2', b); uno('a3', t, { cerca: true }); uno('a4', d);
  } else if (parte === 'combo') {
    const ts = l.steps.map((s) => s.t), fin = ts.at(-1); ts.forEach((t, i) => dos(`g${i + 1}`, t)); dos('antes', 0.02); dos('medio', ts[1], { desde: 120, alto: 15 }); dos('final', fin, { desde: 52, alto: 14 });
    ({ 'combo-1': [ts[0], ts[1], 2.23, fin + 0.8], 'combo-2': [ts[0], ts[2], 2.19, fin], 'combo-3': ts, 'combo-4': [ts[1], ts[1], ts[2], fin], 'combo-5': [0.42, 0.56, 1.45, ts[1]] })[l.id].forEach((t, i) => uno(`a${i + 1}`, t, l.id === 'combo-4' && i === 1 ? { cerca: true, desde: 50 } : {})); // uno por cada punto de «Antes de practicar»
  } else { uno('abre', 1.6); uno('gira', 37.5, { alto: 16 }); uno('sube', 12.0); }
}

const lienzos = new Map(), escena = async (w, h) => { const k = `${w}x${h}`; if (!lienzos.has(k)) { const c = document.createElement('canvas'); c.style.cssText = `width:${w}px;height:${h}px;display:block`; document.body.append(c); lienzos.set(k, [c, await montaArsenal(c)]); } return lienzos.get(k); };
const fondo = (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.48, 0, w / 2, h * 0.48, h * 0.62); r.addColorStop(0, '#2a2c32'); r.addColorStop(0.6, '#15161a'); r.addColorStop(1, '#0b0c0e'); g.fillStyle = r; g.fillRect(0, 0, w, h); };
window.FOTOS = fotos.map(([n]) => n); window.VIDEOS = Object.keys(FALLOS);
window.foto = async (n) => { const [, w, h, parte, pieza, q, mas] = fotos.find(([x]) => x === n), [c, e] = await escena(w, h); e.pon(parte, pieza, mas); e.pinta(q); if (n.startsWith('3d-')) return c.toDataURL('image/png'); const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); fondo(g, w, h); g.drawImage(c, 0, 0, w, h); return k.toDataURL('image/png'); };
// Un vídeo, por mitades: primero todos los fotogramas del fallo y después los de cómo se hace.
window.empieza = async (id, mal) => { const l = LECCIONES.find((x) => x.id === id), [parte, pieza] = l.clips[0].en3d, [hueso, a, b, cambia, vista] = FALLOS[id], [c, e] = await escena(540, 676); const este = e.pon(parte, pieza, { ...vistaDe(l), ...vista, sin: true, cambia: mal ? (P0, q) => { const P = structuredClone(P0), k = entre(q, a, b); if (k > 0) cambia(P, k); return P; } : null }); Object.assign(window, { AHORA: { c, e, hueso, a, b, mal } }); return { dura: este.dura, foto: l.steps.find((s) => s.t >= a - 0.1 && s.t <= b + 0.1 && !(id.startsWith('codo') && s.t < CODOS.find((x) => x.id === pieza).t - 0.01))?.t ?? (a + b) / 2 }; };
window.fotograma = (q) => { const { c, e, hueso, a, b, mal } = window.AHORA, k = document.createElement('canvas'); k.width = 540; k.height = 676; const g = k.getContext('2d'); fondo(g, 540, 676); e.pinta(q); g.drawImage(c, 0, 0, 540, 676); const v = entre(q, a, b); if (v > 0) { const [x, y] = e.parte(q, hueso); g.globalAlpha = v; g.strokeStyle = mal ? '#ff4d5e' : '#3ddc84'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 50, 0, 7); g.stroke(); } return k.toDataURL('image/jpeg', 0.93); };
window.lista = true;
// Una imagen suelta, sin fondo, de cualquier pieza y en cualquier segundo: para montar vídeos.
window.cuadro = async (parte, pieza, w, h, q, mas = {}) => { const [c, e] = await escena(w, h), k = `${parte}${pieza}${w}${JSON.stringify(mas)}`; if (window.PUESTO !== k) { e.pon(parte, pieza, mas); window.PUESTO = k; } e.pinta(q); return c.toDataURL('image/webp', 0.92); };
