// «Analiza tu clase»: a quién se sigue y qué se le corrige. Las personas de estas pruebas son inventadas: se calculan aquí, no salen de ningún vídeo. Ejecutar: npm run test:clase
import test from 'node:test';
import assert from 'node:assert/strict';
import { cambia, VACIO } from './entreno.js';
import { cambios, FALLOS, mejora, NOMBRES, ORDEN, paraGuardar, PARTES, resumen } from '../src/Client/clase/fallos.js';
import { mide } from '../src/Client/clase/medir.js';
import { gente, PT, seguidor, tronco } from '../src/Client/clase/seguir.js';

const T = 0.2; // lo que mide el tronco: una quinta parte de la imagen
// Alguien en guardia, de lado, mirando a la derecha. Todo en troncos: las manos desde los hombros (hacia delante, hacia arriba); los pies desde la cadera (hacia delante, y cuánto los levanta).
function persona({ x = 0.9, y = 0.35, inclina = 0, manoI = [0.35, 0.3], manoD = [0.2, 0.22], pieI = [0.5, 0], pieD = [-0.45, 0], seVen = {}, ruido = 0, n = 0 } = {}) {
  const c = [x, y + T], g = inclina * Math.PI / 180, h = [c[0] + T * Math.sin(g), c[1] - T * Math.cos(g)], p = []; let k = n * 17;
  const pon = (que, [a, b], fia = 0.8) => { k += 1; const r = (q) => ruido * T * Math.sin(q * 12.9898) * 0.9; p[PT[que]] = [a + r(k), b + r(k + 0.5), seVen[que] ?? fia]; };
  const en = ([a, b], dx, dy) => [a + dx * T, b - dy * T];
  pon('nariz', en(h, 0.16, 0.45)); p[1] = p[2] = p[PT.nariz]; pon('orejaI', en(h, 0.03, 0.47)); pon('orejaD', en(h, 0.01, 0.47)); pon('hombroI', en(h, 0.1, 0)); pon('hombroD', en(h, -0.1, 0)); pon('caderaI', en(c, 0.07, 0)); pon('caderaD', en(c, -0.07, 0));
  for (const [L, m] of [['I', manoI], ['D', manoD]]) { const s = L === 'I' ? 0.1 : -0.1; pon(`mano${L}`, en(h, s + m[0], m[1])); pon(`codo${L}`, en(h, s + m[0] * 0.45, m[1] - 0.42)); }
  for (const [L, q] of [['I', pieI], ['D', pieD]]) { pon(`pie${L}`, en(c, q[0], q[1] - 1.7)); pon(`rodilla${L}`, en(c, q[0] * 0.55 + 0.06, q[1] * 0.55 - 0.85)); }
  return p;
}
// Un vídeo inventado: `como(t)` dice cómo está en el segundo t; null, si no se le ve.
const video = (dura, como) => ({ desde: 0, hasta: dura, porSegundo: 10, puntos: Array.from({ length: dura * 10 }, (_, i) => { const t = i / 10, q = como(t); return { t, p: q && persona({ x: 0.9 + 0.03 * Math.sin(t * 2), y: 0.35 + 0.004 * Math.sin(t * 9), ruido: 0.02, n: i, ...q }) }; }) });
const cada = (t, s, dura) => t > 1.5 && t % s < dura; // pasa cada `s` segundos y dura `dura`
const llega = (t, s, dura, tarda = 0.5) => { const f = t % s; return t < 1.5 ? 0 : Math.max(0, Math.min(1, f / tarda, (dura + tarda - f) / tarda)); }; // los pies no saltan: tardan medio segundo en llegar
const ver = (dura, como) => resumen(mide(video(dura, como)));

test('en guardia no hay nada que corregir', () => {
  const r = ver(20, () => ({})); assert.equal(r.estado, 'bien'); assert.deepEqual(r.ven, ORDEN); assert.deepEqual(r.bien, ORDEN); assert.equal(r.momentos.length, 0);
});

test('cada fallo que se repite sale con su nombre y en su segundo', () => {
  for (const [fallo, como] of [
    ['guardia', (t) => (cada(t, 4, 1) ? { manoD: [0.05, -0.75] } : {})],
    ['pegar', (t) => (cada(t, 4, 0.9) ? { manoI: [1.05, 0.02], manoD: [0.05, -0.75] } : {})],
    ['esquivar', (t) => (cada(t, 4, 0.8) ? { inclina: 48, manoI: [0.25, 0.3], manoD: [0.15, 0.3] } : {})],
    ['llegar', (t) => (cada(t, 4, 0.8) ? { inclina: 40, manoI: [1.05, 0.05] } : {})],
    ['juntos', (t) => { const k = llega(t, 4, 1.3); return { pieI: [0.5 - 0.42 * k, 0], pieD: [-0.45 + 0.45 * k, 0] }; }],
    ['cruzar', (t) => { const k = llega(t, 4, 1); return { pieI: [0.5 - 0.8 * k, 0], pieD: [-0.45 + 0.7 * k, 0] }; }],
  ]) {
    const r = ver(24, como); assert.equal(r.estado, 'fallo', fallo); assert.equal(r.primero.fallo, fallo); assert.ok(r.primero.momentos.length >= 4 && r.primero.momentos.length <= 6, `${fallo}: ${r.primero.momentos.length} veces`);
    for (const q of r.primero.momentos) assert.ok((q.t + 0.3) % 4 < 1.6, `${fallo} en ${q.t}`); assert.equal(r.despues.length, 0, `${fallo}: y además ${r.despues.map((g) => g.fallo)}`);
  }
});

test('lo que pasa una vez no es un fallo', () => {
  const r = ver(24, (t) => (t > 10 && t < 11 ? { manoD: [0.05, -0.75] } : {})); assert.equal(r.estado, 'bien'); assert.equal(r.despues.length, 0);
});

test('lo que no se ve no se juzga', () => {
  const manos = ver(20, (t) => ({ manoD: [0.05, cada(t, 4, 1) ? -0.75 : 0.2], seVen: { manoI: 0.05, manoD: 0.05 } })); assert.deepEqual(manos.noVen, ['manos']); assert.equal(manos.primero, null);
  const pies = ver(20, (t) => ({ pieI: [cada(t, 4, 1.1) ? 0.05 : 0.5, 0], pieD: [cada(t, 4, 1.1) ? 0 : -0.45, 0], seVen: { pieI: 0.05, pieD: 0.05 } })); assert.deepEqual(pies.noVen, ['pies']); assert.equal(pies.primero, null);
  assert.equal(ver(20, (t) => (t < 14 ? null : {})).estado, 'no-se-ve'); assert.equal(ver(3, () => ({})).estado, 'corto'); assert.equal(resumen(mide({ desde: 0, hasta: 8, porSegundo: 10, puntos: [] })).estado, 'no-se-ve');
});

test('descansar con las manos abajo no es bajar la guardia', () => {
  const r = ver(30, (t) => (t > 10 && t < 16 ? { manoI: [0.05, -0.9], manoD: [0.05, -0.9] } : {})); assert.equal(r.estado, 'bien'); assert.equal(r.momentos.length, 0);
  assert.equal(ver(30, (t) => (t > 4 ? { manoI: [0.05, -0.9], manoD: [0.05, -0.9] } : {})).estado, 'parado');
});

test('al patear, un brazo baja para equilibrar y está bien; las dos manos fuera, no', () => {
  const patada = (mas) => (t) => (cada(t, 5, 0.6) ? { pieD: [1.5, 1.35], ...mas } : {}); const bien = ver(26, patada({ manoD: [-0.2, -0.8] })); assert.equal(bien.estado, 'bien', JSON.stringify(bien.primero));
  const mal = ver(26, patada({ manoD: [-0.2, -0.8], manoI: [0.4, -0.6] })); assert.equal(mal.primero?.fallo, 'patear');
});

test('se puede quitar un momento que no era, y dice si va a mejor', () => {
  const m = mide(video(24, (t) => (cada(t, 6, 1) ? { manoD: [0.05, -0.75] } : {}))); const r = resumen(m); assert.equal(r.primero.fallo, 'guardia'); const menos = resumen(m, r.primero.momentos.slice(0, 3).map((q) => q.t)); assert.notEqual(menos.estado, 'fallo');
  const antes = [{ dura: 40, ven: ['manos'], veces: { guardia: 10 } }], ahora = (n) => ({ dura: 40, ven: ['manos'], veces: n ? { guardia: n } : {} });
  assert.deepEqual(mejora('guardia', ahora(2), antes), { antes: 4, ahora: 20, mejor: true }); assert.equal(mejora('guardia', ahora(0), antes).mejor, true); assert.equal(mejora('guardia', ahora(10), antes).mejor, false);
  assert.equal(mejora('cruzar', ahora(0), antes), null); assert.equal(mejora('guardia', ahora(3), []), null); // si antes no se veía o no pasaba, no se compara
});

test('lo que ha cambiado del primer vídeo al último: solo lo que se repetía y se ve en los dos', () => {
  const c = (dia, dura, ven, veces, mas = {}) => ({ fecha: `2026-12-${dia}T10:00:00.000Z`, dura, ven, veces, primero: null, ...mas });
  const primera = c('01', 40, ORDEN, { guardia: 8, llegar: 4, cruzar: 5, juntos: 1 }), medio = c('10', 40, ORDEN, { guardia: 20 }), ultima = c('20', 60, ['manos', 'cuerpo'], { llegar: 6 });
  assert.deepEqual(cambios([ultima, medio, primera]), { de: primera.fecha, a: ultima.fecha, dura: 60, lista: [{ fallo: 'guardia', antes: 5, ahora: null, mejor: true }, { fallo: 'llegar', antes: 10, ahora: 10, mejor: false }] });
  assert.equal(cambios([ultima]), null); assert.equal(cambios([]), null); assert.equal(cambios([ultima, { ...primera, aMano: true }]), null); // con uno solo, o repasados a mano, no hay con qué comparar
  assert.equal(cambios([ultima, c('01', 40, ORDEN, { juntos: 1 })]), null);
});

test('lo que sale del análisis es justo lo que acepta el servidor', () => {
  const m = mide(video(24, (t) => (cada(t, 4, 0.8) ? { inclina: 48 } : {}))), guarda = paraGuardar(m, resumen(m), '2026-12-28T10:00:00.000Z'); const e = cambia(VACIO, { clase: guarda }, '2026-12-28T12:00:00.000Z'); assert.deepEqual(e.clases[0], guarda); assert.equal(guarda.primero, 'esquivar');
  assert.ok(!/\[\s*0\.\d/.test(JSON.stringify(guarda))); // ni un punto de su cuerpo
  for (const f of NOMBRES) { const x = FALLOS[f]; assert.ok(PARTES[x.parte] && x.titulo && x.aqui && x.porque && x.haz && x.pregunta && x.suyo && x.clip && x.leccion, f); }
});

// ——— Seguir a una persona aunque haya más
const OSCURO = [0.1, 0.1, 0.1], ROJO = [0.8, 0.1, 0.1], quien = (p, tono) => ({ p, ...tronco(p), tono, nota: 5 }), dx = (p) => (p[PT.hombroI][0] + p[PT.hombroD][0]) / 2;
const sigue = (escena, toque, dura = 6) => { const s = seguidor(); s.elige(escena(0), 0, toque); const sale = []; for (let i = 0; i < dura * 10; i += 1) { const t = i / 10; sale.push([t, s.paso(escena(t), t)]); } return sale; };

test('se sigue a quien se ha tocado, aunque se cruce con otro', () => {
  const yo = (t) => 0.5 + 0.12 * t, otro = (t) => 1.3 - 0.12 * t; // se cruzan hacia el segundo 3,3
  const sale = sigue((t) => [quien(persona({ x: otro(t) }), ROJO), quien(persona({ x: yo(t) }), OSCURO)], [0.5, 0.45]); assert.ok(sale.every(([t, p]) => p && Math.abs(dx(p) - yo(t)) < 0.02));
});
test('si una imagen sale mal, se le recupera; y nunca se cambia por otra persona', () => {
  const con = (falta) => sigue((t) => [quien(persona({ x: 1.2 }), ROJO), ...(falta(t) ? [] : [quien(persona({ x: 0.5 + 0.03 * Math.sin(t * 3) }), OSCURO)])], [0.5, 0.45]);
  const una = con((t) => t > 2.95 && t < 3.15); assert.ok(una.filter(([, p]) => !p).length <= 3); assert.ok(una.every(([, p]) => !p || dx(p) < 0.7)); // se pierde un instante y vuelve
  const fuera = con((t) => t > 3); assert.ok(fuera.filter(([t]) => t > 3.1).every(([, p]) => p === null)); // se ha ido: no se coge al de al lado
});
test('del modelo salen personas: sin repetidas y sin nadie boca abajo', () => {
  const datos = new Float32Array(6 * 56), mete = (k, p, nota) => { p.forEach(([x, y, s], j) => { datos.set([y, x / 1.5, s], k * 56 + j * 3); }); datos[k * 56 + 55] = nota; }; const zona = { x: 0, y: 0, ancho: 1500, alto: 1000 };
  mete(0, persona({ x: 0.4 }), 0.9); mete(1, persona({ x: 0.405 }), 0.5); mete(2, persona({ x: 1.1 }), 0.8); mete(3, persona({ x: 0.8, inclina: 180 }), 0.8); mete(4, persona({ x: 0.7 }), 0.05); assert.deepEqual(gente(datos, zona, 1500, 1000).map((x) => +x.centro[0].toFixed(1)).sort(), [0.4, 1.1]);
});
