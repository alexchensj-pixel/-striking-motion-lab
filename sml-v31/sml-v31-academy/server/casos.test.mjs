import test from 'node:test';
import assert from 'node:assert/strict';
import { CASOS, FORMATOS, casoDe, conCaso } from '../src/Data/Casos.js';

test('cada caso tiene su enlace, y el enlace vuelve al mismo caso', () => {
  for (const id of Object.keys(CASOS)) {
    const url = new URL(conCaso('https://sml.test/', id), 'https://sml.test');
    assert.equal(casoDe(url.searchParams.get('caso')), id);
  }
});

test('un enlace que no existe, o ninguno, no elige nada', () => {
  assert.equal(casoDe('otro'), null);
  assert.equal(casoDe(null), null);
  assert.equal(casoDe('toString'), null);
});

test('al elegir caso se conserva el resto de la dirección', () => {
  assert.equal(conCaso('https://sml.test/?utm_source=instagram&caso=empiezo#grupos', 'nivel'), '/?utm_source=instagram&caso=ya-entreno#grupos');
});

test('el selector enseña los precios de siempre', () => {
  assert.deepEqual(FORMATOS.map((f) => [f.id, f.precio]), [['individual', 35], ['parejas', 20], ['grupos', 15]]);
});
