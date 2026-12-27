// Lo que ve el alumno en MI SML: las técnicas que nombra un texto, la rutina partida en días y el muñeco en 3D.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MODULES } from './academyContent.mjs';
import { mencionadas } from './academyBusca.mjs';
import { retrieveAcademyKnowledge } from './academyCoachKnowledge.mjs';
import { cuando, partesDe } from '../src/Client/rutina.js';
import { MOMENTOS } from '../src/Muneco/momentos.js';

const LECCIONES = MODULES.flatMap((m) => m.lessons);
const recurso = (ruta) => new URL(`../src/Assets/${ruta}`, import.meta.url);

test('se reconocen las técnicas que nombra un texto, con sus otros nombres', () => {
  for (const [texto, ids] of [
    ['Jab, low kick', ['jab', 'low-kick']],
    ['¿cómo hago una patada baja?', ['low-kick']],
    ['Patadas bajas y patada frontal', ['low-kick', 'teep']],
    ['Middle con la de atrás', ['middle-kick']],
    ['gancho al cuerpo', ['crochet', 'uppercut']],
    ['Rodillas y bloqueo', ['rodillas', 'bloqueo']],
    ['trabaja el 1-2 y vuelve a la guardia', ['combinaciones', 'guardia']], // la guardia, siempre la última
    ['flexiona las rodillas', []], // la parte del cuerpo no es el golpe
    ['Mantener la mano en la mejilla al patear', []],
    ['', []], [null, []],
  ]) assert.deepEqual(mencionadas(texto), ids, String(texto));
});

test('el entrenador IA lee la lección de lo que le preguntan, aunque lo llamen de otra manera', () => {
  for (const [pregunta, titulo] of [['patada baja', 'Low kick (patada baja)'], ['patada circular', 'Middle kick (patada media)'], ['¿cómo doy un rodillazo?', 'Rodillas'], ['patada frontal', 'Frontales / Teep'], ['cómo pivoto… el pivote', 'Pivote y paso lateral']]) {
    assert.ok(retrieveAcademyKnowledge(pregunta).startsWith(`LECCIÓN: ${titulo}`), `${pregunta} → ${retrieveAcademyKnowledge(pregunta).slice(0, 60)}`);
  }
});

const ver = (texto) => partesDe(texto).map((p) => [p.titulo, ...p.lineas.map((l) => `${l.tipo}: ${l.texto}`)]);
test('la rutina se parte en días y en cosas que se marcan', () => {
  assert.deepEqual(ver('Día 1\n- 3 rondas de comba\n- 3 rondas de jab\n\n**Día 2: piernas**\n**Calentamiento**\n1. Teep: 3 x 10\nDescanso: 1 minuto.'), [
    ['Día 1', 'hacer: 3 rondas de comba', 'hacer: 3 rondas de jab'],
    ['Día 2: piernas', 'rotulo: Calentamiento', 'hacer: Teep: 3 x 10', 'texto: Descanso: 1 minuto.'],
  ]);
  assert.deepEqual(ver('Lunes: comba\nMartes\nSombra'), [['Lunes: comba'], ['Martes', 'hacer: Sombra']]); // un día sin guiones también se marca
  assert.deepEqual(ver('Notas\n- Para si te duele.'), [['Notas', 'texto: Para si te duele.']]); // una nota no es una tarea
  assert.deepEqual(ver('Haz sombra tres días.'), [['', 'hacer: Haz sombra tres días.']]);
  assert.deepEqual(ver(''), []); assert.deepEqual(ver(null), []);
});

test('«Esta semana» solo si es esta semana', () => {
  const hoy = new Date(2026, 11, 27, 9); const de = (semanaInicio, semanaFin) => cuando({ semanaInicio, semanaFin }, hoy);
  assert.deepEqual(de('2026-12-21', '2026-12-27'), { titulo: 'Esta semana', fechas: 'Del 21 al 27 de diciembre' });
  assert.equal(de('2026-12-14', '2026-12-20').titulo, 'Tu última rutina');
  assert.deepEqual(de('2026-12-28', '2027-01-03'), { titulo: 'Tu próxima semana', fechas: 'Del 28 de diciembre al 3 de enero' });
  assert.equal(de(null, null).titulo, 'Tu rutina');
});

test('el muñeco: cada técnica tiene su archivo, su miniatura y sus pasos en el sitio', () => {
  const { huesos, fps, tecnicas, piezas, corrige } = JSON.parse(readFileSync(recurso('Muneco/figura.json'), 'utf8'));
  const abre = (nombre) => gunzipSync(readFileSync(recurso(`Muneco/${nombre}.bin`)));
  assert.deepEqual(Object.keys(MOMENTOS).sort(), Object.keys(tecnicas).sort());
  for (const [id, momentos] of Object.entries(MOMENTOS)) {
    const leccion = LECCIONES.find((l) => l.id === id); const { cuadros, foco, aro } = tecnicas[id];
    assert.equal(momentos.length, leccion.steps.length, `${id}: un momento por paso`);
    assert.ok(momentos.some(Boolean), `${id}: algún paso se ve en el muñeco`);
    for (const m of momentos.filter(Boolean)) {
      assert.ok(m.t >= 0 && m.t <= cuadros / fps, `${id}: segundo ${m.t}`);
      for (const { huesos: marcados, radio } of m.marca) { assert.ok(radio > 0); for (const h of marcados) assert.ok(huesos.includes(h), `${id}: ${h}`); }
    }
    assert.ok(foco[0] < foco[1] && foco[1] <= cuadros / fps, `${id}: el fallo`);
    for (const [marcados] of [...aro.mal, ...aro.bien]) for (const h of marcados) assert.ok(huesos.includes(h), `${id}: ${h}`);
    // mal y bien: cada hueso, 3 números de sitio y 4 de giro; y las correcciones de la malla
    assert.equal(abre(id).length, 2 * cuadros * (huesos.length * 7 + corrige.length) * 2, `${id}.bin`);
    assert.ok(existsSync(recurso(`Images/academy/muneco-${id}.webp`)), `muneco-${id}.webp`);
    assert.ok(existsSync(recurso(`Video/academy/error-${id}.mp4`)), `error-${id}.mp4`); // lo que se ve si el navegador no tiene 3D
  }
  const figura = abre('figura');
  for (const [nombre, { sitio, puntos, caras }] of Object.entries(piezas)) assert.ok(sitio + puntos * 6 + caras * 6 < figura.length, nombre);
});
