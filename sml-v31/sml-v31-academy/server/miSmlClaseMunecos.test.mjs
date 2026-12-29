// El examen de «Analiza tu clase»: los muñecos de las lecciones hacen de alumno. Mal hecho, tiene que decir el fallo de esa lección; bien hecho, nada. Ejecutar: npm run test:clase
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { Quaternion, Vector3 } from 'three';
import { resumen, vecesDe } from '../src/Client/clase/fallos.js';
import { mide } from '../src/Client/clase/medir.js';

const de = (nombre) => fs.readFileSync(new URL(`../src/Assets/Muneco/${nombre}`, import.meta.url)), figura = JSON.parse(de('figura.json')), huesos = figura.huesos, V = (x, y, z) => new Vector3(x, y, z);
const azar = (n) => { let a = n * 9301 + 49297; return () => { a = (a * 16807 + 12345) % 2147483647; return (a & 0xffffff) / 0xffffff; }; }, campana = (r) => Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(2 * Math.PI * r());
// Cada imagen del clip de la lección: dónde queda cada hueso.
const guarda = new Map();
function imagenes(id, bien) {
  const clave = `${id} ${bien}`; if (guarda.has(clave)) return guarda.get(clave); const b = zlib.gunzipSync(de(`${id}.bin`)), d = new Int16Array(b.buffer, b.byteOffset, b.length / 2), n = figura.tecnicas[id].cuadros;
  const x = Array.from({ length: n }, (_, i) => Object.fromEntries(huesos.map((h, j) => { const o = ((Number(bien) * n + i) * huesos.length + j) * 7, q = [...d.subarray(o, o + 7)].map((v) => v / 32767); return [h, { p: V(...q.slice(0, 3)).multiplyScalar(3), q: new Quaternion(...q.slice(3)).normalize() }]; }))); guarda.set(clave, x); return x;
}
// Los 17 puntos que vería la app con la cámara a 4,6 metros. `gira`: 0, la tiene delante; 90, a su izquierda; 180, detrás. Con el temblor de un vídeo de verdad y las manos que tapa el cuerpo sin ver.
function puntos(S, gira, r) {
  const g = gira * Math.PI / 180, e = 0.07, hacia = V(Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)), ojo = V(0, 0.95, 0).addScaledVector(hacia, 4.6), z = hacia.clone().negate(), x = z.clone().cross(V(0, 1, 0)).normalize(), y = x.clone().cross(z), P = (n) => S[n].p;
  const cara = (...v) => P('head').clone().add(V(...figura.centro.head).add(V(...v)).applyQuaternion(S.head.q)), muneca = (l) => P(`hand_${l}`).clone().addScaledVector(P(`hand_${l}`).clone().sub(P(`lowerarm_${l}`)).normalize(), 0.03), dos = (n) => [P(`${n}_l`), P(`${n}_r`)];
  const todos = [cara(0, -0.01, 0.115), cara(0.032, 0.025, 0.095), cara(-0.032, 0.025, 0.095), cara(0.078, 0, 0), cara(-0.078, 0, 0), ...dos('upperarm'), ...dos('lowerarm'), muneca('l'), muneca('r'), ...dos('thigh'), ...dos('calf'), ...dos('foot')], pecho = P('spine_02').clone().add(P('spine_03')).multiplyScalar(0.5), hondo = pecho.clone().sub(ojo).dot(z);
  return todos.map((v, i) => { const d = v.clone().sub(ojo), prof = d.dot(z), tapado = i > 6 && i < 11 && Math.abs(v.clone().sub(pecho).dot(x)) < 0.13 && v.y > P('pelvis').y && prof > hondo + 0.07, n = 0.0104 / prof * (tapado ? 3 : 1); return [0.375 + d.dot(x) / prof + campana(r) * n, 0.5 - d.dot(y) / prof + campana(r) * n, tapado ? 0.12 + 0.2 * r() : 0.55 + 0.4 * r()]; });
}
// Cinco repeticiones, con un momento de guardia entre una y otra.
function video(id, bien, gira, rapido = 1.6, semilla = 1) {
  const C = imagenes(id, bien), r = azar(semilla), dura = C.length / 30 / rapido + 0.7, sale = []; for (let t = 0.03; t < 5 * dura; t += 0.1) sale.push({ t: +t.toFixed(3), p: puntos(C[Math.min(C.length - 1, Math.floor((t % dura) * rapido * 30))], gira, r) }); return { porSegundo: 10, desde: 0, hasta: sale.at(-1).t, puntos: sale };
}

test('mal hecho, dice el fallo de esa lección', () => {
  for (const [id, fallo, desde, rapido] of [['guardia', 'guardia', [0, -30, -60, -90]], ['cross', 'pegar', [30, 60, 90, -60, -90]], ['combinaciones', 'acabar', [90, -60, -90]], ['uppercut', 'cargar', [0, 30, 60, 90, -60, -90]], ['crochet', 'abrir', [0]], ['manos-y-piernas', 'patear', [30, 60, 90, -60, -90]], ['bloqueo', 'rodilla', [0, 60, 90]], ['pegar-y-esquivar', 'fuera', [90, -90], 0.9],
    ['jab', 'llegar', [30, 60, 90, -60, -90]], ['esquiva', 'esquivar', [30, 60, 90, 180, -90]], ['rodillas', 'cadera', [60, 90, -60, -90]], ['desplazamientos', 'cruzar', [0]], ['salir', 'juntos', [-30]], ['teep', 'estirar', [90, -60, -90]]]) {
    for (const gira of desde) { const veces = vecesDe(mide(video(id, false, gira, rapido))).filter((q) => q.fallo === fallo).length; assert.ok(veces >= 3, `${id} desde ${gira}: ${fallo} ${veces} veces`); }
    const r = resumen(mide(video(id, false, desde.at(-1), rapido))), suyos = [r.primero, ...r.despues].flatMap((g) => (g ? g.momentos.map((q) => q.fallo) : [])); assert.equal(r.estado, 'fallo', id); assert.ok(suyos.includes(fallo), id);
  }
});

// A cámara lenta no se examina: el muñeco se para con el brazo fuera para que se vea, y eso es justo lo que se corrige.
test('bien hecho no dice nada, se grabe desde donde se grabe', () => {
  for (const id of Object.keys(figura.tecnicas)) for (const gira of [0, 30, 60, 90, 180, -90, -60, -30]) for (const rapido of [1.3, 1.7]) { const q = vecesDe(mide(video(id, true, gira, rapido, 7))); assert.equal(q.length, 0, `${id} desde ${gira}, a ${rapido}: ${q.map((x) => `${x.fallo} ${x.t}`)}`); }
});
