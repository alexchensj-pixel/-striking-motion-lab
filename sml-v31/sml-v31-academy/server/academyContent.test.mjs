import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { MODULES } from './academyContent.mjs';
import { retrieveAcademyKnowledge } from './academyCoachKnowledge.mjs';
import { CLIPS, enOriginal, esperas } from '../scripts/clips-academy.mjs';
import { MOVE_ORDER } from '../src/combat/moves.js';

const TODAS = MODULES.flatMap((semana) => semana.lessons.map((l) => ({ ...l, semana })));
const LECCIONES = TODAS.filter((l) => !l.tipo);
const ENTRENOS = TODAS.filter((l) => l.tipo === 'entreno');
const CARPETA = { mp4: 'Video', jpg: 'Images', webp: 'Images' };
const ruta = (archivo) => new URL(`../src/Assets/${CARPETA[archivo.split('.').pop()]}/academy/${archivo}`, import.meta.url);
// Duración en segundos, leída de la cabecera del MP4 (caja mvhd).
const duracion = (archivo) => {
  const b = readFileSync(ruta(archivo)); const i = b.indexOf('mvhd') + 4; const larga = b[i] === 1;
  return (larga ? Number(b.readBigUInt64BE(i + 24)) : b.readUInt32BE(i + 16)) / b.readUInt32BE(i + (larga ? 20 : 12));
};
const unicos = (lista) => assert.equal(new Set(lista).size, lista.length, `repetido en ${lista}`);

test('el curso son 5 semanas de 3 días: dos lecciones, dos lecciones y un entrenamiento', () => {
  const semanas = MODULES.filter((m) => m.id !== 'extra');
  assert.equal(semanas.length, 5);
  for (const s of semanas) {
    assert.deepEqual(s.lessons.map((l) => [l.dia, l.tipo || 'leccion']), [[1, 'leccion'], [1, 'leccion'], [2, 'leccion'], [2, 'leccion'], [3, 'entreno']], s.title);
    for (const campo of ['title', 'cambio', 'description', 'alAcabar']) assert.ok(s[campo], `${s.id}: falta ${campo}`);
  }
  assert.deepEqual(MODULES.at(-1).lessons.map((l) => l.id), ['fuerza']);
});

test('los nombres y claves de la primera versión no cambian: de ellos dependen los enlaces y el progreso guardado', () => {
  const primeras = { '0-0': 'La guardia', '0-1': 'Los desplazamientos', '0-2': 'Jab (puño adelantado)', '0-3': 'Cross (directo trasero)', '0-4': 'Crochet (hook)', '0-5': 'Low kick (patada baja)', '0-6': 'Middle kick (patada media)', '0-7': 'Rodillas', '0-8': 'Frontales / Teep', '1-0': 'Movilidad de cadera para patear', '2-0': 'Sincronización de apoyos y rotación', '2-1': 'Rutina técnica en solitario', '2-2': 'Transferencia de fuerza y escalera avanzada' };
  assert.deepEqual(Object.fromEntries(TODAS.filter((l) => l.clave).map((l) => [l.clave, l.title]).sort()), primeras);
  unicos(TODAS.map((l) => l.id)); unicos(TODAS.map((l) => l.clave || l.id)); unicos(TODAS.map((l) => l.title.toLocaleLowerCase('es')));
});

const palabras = (texto) => texto.split(/\s+/).length;

test('cada lección está completa', () => {
  for (const l of LECCIONES) {
    for (const campo of ['short', 'key', 'objective', 'lema', 'test', 'integrate']) assert.ok(l[campo], `${l.title}: falta ${campo}`);
    assert.ok(l.steps.length >= 2 && l.check.length === 3, l.title);
    assert.ok(l.drill.text && l.drill.trabajo > 0 && l.drill.descanso > 0 && l.drill.series.length >= 4, l.title);
    unicos(l.steps.map((s) => s.title)); unicos(l.drill.series.map((s) => s.title));
    if (l.lamina?.casos) assert.deepEqual(l.lamina.casos.map(({ lado }) => lado), [1, -1], `${l.title}: los dos lados`);
    for (const m of l.lamina?.marcas || []) assert.ok(m.n >= 1 && m.n <= l.steps.length, `${l.title}: marca ${m.n} sin paso`);
  }
});

test('el texto explica la técnica por sí solo: qué es, para qué, cuándo, cómo, errores y práctica', () => {
  for (const l of LECCIONES) {
    for (const campo of ['que', 'para']) assert.ok(l[campo].length === 2 && palabras(l[campo].join(' ')) >= 35, `${l.title}: ${campo} se queda corto`);
    assert.ok(l.cuando.length === 3 && palabras(l.cuandoNo) >= 15, `${l.title}: cuándo`);
    assert.ok(l.antes.length === 4 && l.momento.length === 3, `${l.title}: antes de practicar o cómo reconocer el momento`);
    // Ningún vídeo ni ningún paso sin su explicación, y en cada vídeo, qué cambia respecto al anterior.
    l.clips.forEach((clip, i) => {
      assert.ok(palabras(clip.explica) >= 20 && clip.fijate.length >= 2, `${l.title} · ${clip.title}: sin explicación`);
      assert.equal(Boolean(clip.cambia), i > 0, `${l.title} · ${clip.title}: qué cambia respecto al anterior`);
    });
    for (const s of l.steps) assert.ok(palabras(s.text) >= 15 && palabras(s.text) <= 55, `${l.title} · ${s.title}: ${palabras(s.text)} palabras`);
    assert.ok(l.commonErrors.length >= 3, `${l.title}: errores`);
    for (const e of l.commonErrors) assert.ok(e.error && e.porque && e.correction, `${l.title} · ${e.error}: falta qué pasa o cómo se corrige`);
    for (const ronda of l.drill.series) assert.ok(ronda.title && ronda.text, `${l.title} · ${ronda.title}: ronda sin explicar`);
  }
});

test('cada entrenamiento está completo y dura lo que una sesión corta', () => {
  assert.deepEqual(ENTRENOS.map((e) => Math.round((e.steps.length * e.trabajo + (e.steps.length - 1) * e.descanso) / 60)), [6, 7, 8, 9, 12]);
  for (const e of ENTRENOS) {
    for (const campo of ['short', 'key', 'objective', 'despues']) assert.ok(e[campo], `${e.title}: falta ${campo}`);
    assert.equal(e.check.length, 3, e.title);
    for (const s of e.steps) assert.ok(s.title && s.text && s.clip, `${e.title}: ${s.title}`);
  }
});

test('cada paso señala un segundo que existe en su vídeo, y en orden', () => {
  for (const l of LECCIONES) {
    const segundos = l.clips.map((clip) => duracion(`${clip.id}.mp4`));
    l.steps.forEach((s) => { if (s.t !== undefined) assert.ok(s.t < segundos[s.clip || 0] - 0.3, `${l.title} · ${s.title}: ${s.t} s de ${segundos[s.clip || 0]} s`); });
    l.clips.forEach((_, c) => { const t = l.steps.filter((s) => s.t !== undefined && (s.clip || 0) === c).map((s) => s.t); assert.deepEqual(t, [...t].sort((a, b) => a - b), l.title); });
  }
});

test('la foto de cada paso es el fotograma en el que se para su vídeo', () => {
  for (const l of LECCIONES) for (const s of l.steps.filter(({ quieto }) => quieto)) {
    const { id } = l.clips[s.clip || 0]; const n = Number(s.foto.slice(id.length + 1));
    assert.equal(s.foto, `${id}-${n}`, `${l.title} · ${s.title}`);
    assert.equal(CLIPS[id].pasos[n - 1][0], s.t, `${l.title} · ${s.title}`);
  }
});

test('en los vídeos del entrenador, cada paso se ve con su texto en pantalla y ninguno se corta', () => {
  const conTexto = Object.entries(CLIPS).filter(([, c]) => c.rotulos);
  assert.equal(conTexto.length, 17); // los 11 que grabó con textos, círculos y flechas, y los 6 ejercicios de su vídeo de esquivas
  for (const [id, c] of conTexto) {
    const dura = c.a - c.de + esperas(c).reduce((suma, [, segundos]) => suma + segundos, 0);
    assert.ok(Math.abs(duracion(`${id}.mp4`) - dura) < 0.07, `${id}: dura ${duracion(`${id}.mp4`)} s y debería durar ${dura.toFixed(2)} s`);
    for (const [ini, fin, texto] of c.rotulos) assert.ok(c.de <= ini + 0.01 && fin <= c.a + 0.01, `${id}: se corta «${texto.slice(0, 40)}…»`);
    const lecciones = LECCIONES.filter((l) => l.clips.some((clip) => clip.id === id));
    assert.equal(lecciones.length, 1, id);
    for (const s of lecciones[0].steps.filter((s) => lecciones[0].clips[s.clip || 0].id === id)) {
      const t = enOriginal(c, s.t);
      assert.ok(c.rotulos.some(([ini, fin]) => t >= ini - 0.02 && t <= fin), `${lecciones[0].title} · ${s.title}: sin texto en el segundo ${s.t}`);
    }
  }
});

test('cada técnica enseña su fallo en vídeo y está en el laboratorio 3D', () => {
  for (const l of LECCIONES.filter(({ id }) => id !== 'movilidad' && id !== 'fuerza')) { // esas dos no son técnicas de combate
    assert.deepEqual(l.commonErrors.flatMap((e) => e.clip || []), [`error-${l.id}`]);
    assert.ok(MOVE_ORDER.includes(l.id), `${l.id}: su botón abre el laboratorio 3D`);
  }
});

test('no falta ni sobra ningún vídeo ni imagen', () => {
  const usados = new Set();
  for (const l of LECCIONES) {
    for (const { id } of l.clips) for (const ext of ['mp4', 'jpg']) usados.add(`${id}.${ext}`);
    for (const { foto } of l.steps) if (foto) usados.add(`${foto}.webp`);
    for (const { clip } of l.commonErrors) if (clip) for (const ext of ['mp4', 'webp']) usados.add(`${clip}.${ext}`);
    if (l.lamina?.marcas) usados.add(`lamina-${l.lamina.img}.webp`);
    for (const { img } of l.lamina?.figuras || []) usados.add(`lamina-${img}.webp`);
  }
  for (const { clip } of ENTRENOS.flatMap((e) => e.steps)) for (const ext of ['mp4', 'jpg', 'webp']) usados.add(`${clip}.${ext}`);
  for (const archivo of usados) assert.ok(existsSync(ruta(archivo)), `falta ${archivo}`);
  const hay = ['Video', 'Images'].flatMap((c) => readdirSync(new URL(`../src/Assets/${c}/academy/`, import.meta.url)));
  assert.deepEqual(hay.filter((archivo) => !usados.has(archivo)), []);
});

test('el entrenador de MI SML encuentra las lecciones nuevas', () => {
  for (const [pregunta, titulo] of [['uppercut', 'Uppercut'], ['cómo hago el bloqueo de una patada', 'Bloqueo de patada'], ['jab', 'Jab (puño adelantado)'], ['pivote', 'Pivote y paso lateral'], ['la esquiva', 'Esquiva lateral'], ['media luna', 'Media luna'], ['1-2 y esquiva', 'Pegar y esquivar'], ['contraataque', 'Esquivar y responder']]) {
    assert.ok(retrieveAcademyKnowledge(pregunta).startsWith(`LECCIÓN: ${titulo}`), `${pregunta} → ${retrieveAcademyKnowledge(pregunta).slice(0, 60)}`);
  }
  assert.ok(retrieveAcademyKnowledge('¿cómo esquivo un jab?').includes('LECCIÓN: Esquiva lateral')); // el golpe y su defensa
});

test('el entrenador de MI SML sabe para qué y cuándo se usa cada técnica, y su consigna nunca se corta', () => {
  for (const l of LECCIONES) {
    const sabe = retrieveAcademyKnowledge(`¿para qué sirve y cuándo uso ${l.title}?`);
    assert.ok(sabe.startsWith(`LECCIÓN: ${l.title}`), l.title);
    for (const rotulo of ['Qué es', 'Para qué sirve', 'Cuándo se usa', 'Pasos', 'Errores y correcciones', 'Idea clave']) assert.ok(sabe.includes(`\n${rotulo}: `), `${l.title}: ${rotulo}`);
  }
  const conGolpes = retrieveAcademyKnowledge('guardia, jab, cross y golpes rectos');
  assert.ok(conGolpes.length <= 10500 && conGolpes.endsWith('Procedencia: Consigna explicada directamente por el entrenador de MI SML.'));
});
