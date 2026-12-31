import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { MODULES } from './academyContent.mjs';
import { retrieveAcademyKnowledge } from './academyCoachKnowledge.mjs';
import { CLIPS, enOriginal, esperas } from '../scripts/clips-academy.mjs';
import { MOVE_ORDER } from '../src/combat/moves.js';
import { EXPLOSIVA, JUNTOS } from '../src/Client/entrenador/juntos.js';
import { FOTOS } from '../src/Academy/fotos3d.js';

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
// Los codos y los combos no llevan vídeo: se ven en 3D y sus segundos se comprueban en arsenal.test.mjs.
// Los vídeos de una lección con los pasos de cada uno: los de la ejecución y los de los ejercicios para corregir un fallo.
const ejercicios = (l) => l.commonErrors.flatMap((e) => e.ejercicio || []);
const videos = (l) => [...l.clips.map((clip, i) => ({ ...clip, steps: l.steps.filter((s) => (s.clip || 0) === i) })).filter(({ en3d }) => !en3d), ...ejercicios(l).filter(({ id }) => id)];
const unicos = (lista) => assert.equal(new Set(lista).size, lista.length, `repetido en ${lista}`);

test('el curso son 5 semanas de 3 días: dos lecciones, dos lecciones y un entrenamiento', () => {
  const semanas = MODULES.filter((m) => m.alAcabar);
  assert.equal(semanas.length, 5);
  for (const s of semanas) {
    assert.deepEqual(s.lessons.map((l) => [l.dia, l.tipo || 'leccion']), [[1, 'leccion'], [1, 'leccion'], [2, 'leccion'], [2, 'leccion'], [3, 'entreno']], s.title);
    for (const campo of ['title', 'cambio', 'description', 'alAcabar']) assert.ok(s[campo], `${s.id}: falta ${campo}`);
  }
  assert.deepEqual(MODULES.slice(5).map((m) => [m.id, m.lessons.length]), [['codos', 13], ['extra', 1]]);
  assert.ok(MODULES.slice(5).every((m) => m.lessons.every((l) => !l.dia))); // no cuentan para terminar el curso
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

test('el ejercicio para corregir un fallo se explica por sí solo, tenga vídeo o no', () => {
  assert.deepEqual(LECCIONES.filter((l) => ejercicios(l).length).map((l) => l.id), ['jab', 'cross']);
  for (const l of LECCIONES) for (const e of ejercicios(l)) {
    assert.ok(e.title && palabras(e.explica) >= 20 && palabras(e.despues) >= 15, `${l.title} · ${e.title}: sin explicación`);
    assert.ok(e.steps.length >= 3, `${l.title} · ${e.title}: pasos`); unicos(e.steps.map((s) => s.title));
    for (const s of e.steps) {
      assert.ok(palabras(s.text) >= 15 && palabras(s.text) <= 55, `${l.title} · ${s.title}: ${palabras(s.text)} palabras`);
      assert.equal(s.t !== undefined, Boolean(e.id), `${l.title} · ${s.title}: solo hay segundo si hay vídeo`);
    }
    assert.equal(Boolean(e.fijate?.length >= 2), Boolean(e.id), `${l.title} · ${e.title}: en qué fijarse`);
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
  for (const l of LECCIONES) for (const { id, steps } of videos(l)) {
    const segundos = duracion(`${id}.mp4`); const con = steps.filter((s) => s.t !== undefined);
    for (const s of con) assert.ok(s.t < segundos - 0.3, `${l.title} · ${s.title}: ${s.t} s de ${segundos} s`);
    assert.deepEqual(con.map((s) => s.t), con.map((s) => s.t).sort((a, b) => a - b), l.title);
  }
});

test('la foto de cada paso es el fotograma en el que se para su vídeo', () => {
  for (const l of LECCIONES) for (const { id, steps } of videos(l)) for (const s of steps.filter(({ quieto }) => quieto)) {
    const n = Number(s.foto.slice(id.length + 1));
    assert.equal(s.foto, `${id}-${n}`, `${l.title} · ${s.title}`);
    assert.equal(CLIPS[id].pasos[n - 1][0], s.t, `${l.title} · ${s.title}`);
  }
});

test('en los vídeos del entrenador, cada paso se ve con su texto en pantalla y ninguno se corta', () => {
  const conTexto = Object.entries(CLIPS).filter(([, c]) => c.rotulos);
  assert.equal(conTexto.length, 18); // los 11 que grabó con textos, círculos y flechas, los 6 ejercicios de su vídeo de esquivas y el de la pared
  for (const [id, c] of conTexto) {
    const dura = c.a - c.de + esperas(c).reduce((suma, [, segundos]) => suma + segundos, 0);
    assert.ok(Math.abs(duracion(`${id}.mp4`) - dura) < 0.07, `${id}: dura ${duracion(`${id}.mp4`)} s y debería durar ${dura.toFixed(2)} s`);
    for (const [ini, fin, texto] of c.rotulos) assert.ok(c.de <= ini + 0.01 && fin <= c.a + 0.01, `${id}: se corta «${texto.slice(0, 40)}…»`);
    const usos = LECCIONES.flatMap(videos).filter((video) => video.id === id);
    assert.equal(usos.length, 1, id);
    for (const s of usos[0].steps) {
      const t = enOriginal(c, s.t);
      assert.ok(c.rotulos.some(([ini, fin]) => t >= ini - 0.02 && t <= fin), `${id} · ${s.title}: sin texto en el segundo ${s.t}`);
    }
  }
});

test('cada técnica enseña su fallo en vídeo y está en el laboratorio 3D', () => {
  for (const l of LECCIONES.filter(({ id }) => !['movilidad', 'fuerza', 'rutina-cadera'].includes(id))) { // esas tres no son técnicas de combate
    // el primero es el que se enseña fuera de la lección; el jab y el cross tienen otro, el del codo, visto de frente
    assert.deepEqual(l.commonErrors.flatMap((e) => e.clip || []), [`error-${l.id}`, ...(['jab', 'cross'].includes(l.id) ? [`error-codo-${l.id}`] : [])]);
    assert.ok(MOVE_ORDER.includes(l.id) || l.clips[0].en3d, `${l.id}: su botón abre el laboratorio 3D`);
  }
});

test('no falta ni sobra ningún vídeo ni imagen', () => {
  const usados = new Set();
  for (const l of LECCIONES) {
    for (const { id } of videos(l)) for (const ext of ['mp4', 'jpg']) usados.add(`${id}.${ext}`);
    for (const { foto } of [...l.steps, ...ejercicios(l).flatMap((e) => e.steps)]) if (foto) usados.add(`${foto}.webp`);
    for (const { clip } of l.commonErrors) if (clip) for (const ext of ['mp4', 'webp']) usados.add(`${clip}.${ext}`);
    if (l.lamina?.marcas) usados.add(`lamina-${l.lamina.img}.webp`);
    for (const { img } of l.lamina?.figuras || []) usados.add(`lamina-${img}.webp`);
  }
  for (const [id, l] of Object.entries(FOTOS)) for (const n of [...[...l.que, ...l.para, ...(l.cuandoNo ? [l.cuandoNo] : [])].flatMap((f) => f.f.map(([x]) => x)), ...(l.cuando?.f || []), ...(l.antes || [])]) usados.add(`3d-${id}-${n}.webp`);
  for (const { clip } of ENTRENOS.flatMap((e) => e.steps)) for (const ext of ['mp4', 'jpg', 'webp']) usados.add(`${clip}.${ext}`);
  for (const { clip } of [...JUNTOS, EXPLOSIVA].flatMap((c) => c.rondas)) for (const ext of ['mp4', 'jpg']) usados.add(`${clip}.${ext}`); // «Entrena conmigo» y «Fuerza», en Mi SML
  for (const archivo of usados) assert.ok(existsSync(ruta(archivo)), `falta ${archivo}`);
  const hay = ['Video', 'Images'].flatMap((c) => readdirSync(new URL(`../src/Assets/${c}/academy/`, import.meta.url)));
  assert.deepEqual(hay.filter((archivo) => !usados.has(archivo)), []);
});

test('el entrenador de MI SML encuentra las lecciones nuevas', () => {
  for (const [pregunta, titulo] of [['uppercut', 'Uppercut'], ['cómo hago el bloqueo de una patada', 'Bloqueo de patada'], ['jab', 'Jab (puño adelantado)'], ['pivote', 'Pivote y paso lateral'], ['la esquiva', 'Esquiva lateral'], ['media luna', 'Media luna'], ['1-2 y esquiva', 'Pegar y esquivar'], ['contraataque', 'Esquivar y responder'], ['codo en giro', 'Codo en giro'], ['combo 3', 'Combo 3'], ['¿cómo hago el codo ascendente?', 'Codo ascendente']]) {
    assert.ok(retrieveAcademyKnowledge(pregunta).startsWith(`LECCIÓN: ${titulo}`), `${pregunta} → ${retrieveAcademyKnowledge(pregunta).slice(0, 60)}`);
  }
  assert.ok(retrieveAcademyKnowledge('¿cómo esquivo un jab?').includes('LECCIÓN: Esquiva lateral')); // el golpe y su defensa
  for (const pregunta of ['¿cómo dejo de abrir los codos?', 'abro el codo al pegar', 'se me abren los codos']) {
    const sabe = retrieveAcademyKnowledge(pregunta);
    assert.ok(sabe.startsWith('LECCIÓN: Jab') && sabe.includes('LECCIÓN: Cross') && sabe.includes('La pared te corrige') && sabe.includes('La ventana imaginaria'), pregunta);
  }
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
