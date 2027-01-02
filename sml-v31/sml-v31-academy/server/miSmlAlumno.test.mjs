// Lo que ve el alumno en MI SML: las técnicas que nombra un texto y la rutina partida en días.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mencionadas } from './academyBusca.mjs';
import { retrieveAcademyKnowledge } from './academyCoachKnowledge.mjs';
import { cuando, partesDe } from '../src/Client/rutina.js';

test('se reconocen las técnicas que nombra un texto, con sus otros nombres', () => {
  for (const [texto, ids] of [
    ['Jab, low kick', ['jab', 'low-kick']],
    ['¿cómo hago una patada baja?', ['low-kick']],
    ['Patadas bajas y patada frontal', ['low-kick', 'teep']],
    ['Middle con la de atrás', ['middle-kick']],
    ['gancho al cuerpo', ['crochet', 'uppercut']],
    ['Rodillas y bloqueo', ['rodillas', 'bloqueo']],
    ['esquivas y crochet', ['esquiva', 'crochet']],
    ['Media luna y crochet, 3 rondas', ['esquivar-y-responder', 'media-luna', 'crochet']], // la más concreta, primero
    ['1-2 y esquiva', ['pegar-y-esquivar', 'combinaciones', 'esquiva']],
    ['patada baja, media', ['low-kick']], // «media» sola no es la media luna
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
  assert.equal(de('2026-12-21', '2026-12-27'), 'Esta semana'); // el último día todavía cuenta
  assert.equal(de('2026-12-21'), 'Esta semana'); // sin fecha de fin: siete días
  assert.equal(de('2026-12-20'), 'Tu última rutina');
  assert.equal(de('2026-12-14', '2026-12-20'), 'Tu última rutina');
  assert.equal(de('2026-12-28', '2027-01-03'), 'Tu próxima semana');
  assert.equal(de(null, null), 'Tu rutina');
});
