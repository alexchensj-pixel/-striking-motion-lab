// QUÉ SE ENTRENA HOY. Lo decide lo que ha salido en el vídeo del alumno y lo que ya ha hecho: el entrenador no tiene que preparar nada.
import { FALLOS } from '../clase/fallos.js';
import { combo, CORRIGE, llevaEscudo, NIVELES, PIEZA, TODOS } from './combos.js';

export const TRABAJO = 40, DESCANSO = 20; // segundos
export const minutos = (rondas) => Math.round((rondas.length * TRABAJO + (rondas.length - 1) * DESCANSO) / 60);
const hechos = (e, id) => e?.combos?.[id]?.veces || 0;

// El siguiente combo: el que va detrás del último combo nuevo. Los que solo ha hecho para corregir algo no le hacen saltarse los de en medio.
// Empieza en «1 · 2 · fuera»: pegar un 1-2 ya lo ha hecho en clase. Cuando no quedan por delante, el que menos veces ha entrenado.
export function siguiente(entreno) {
  const va = TODOS.findIndex((c) => c.id === entreno?.va), de = va < 0 ? TODOS.findIndex((c) => c.id === '1d') : va + 1;
  return TODOS.slice(de).find((c) => !hechos(entreno, c.id)) || [...TODOS].reverse().sort((a, b) => hechos(entreno, a.id) - hechos(entreno, b.id))[0];
}
// Qué se apunta al salir: los combos de los que ha hecho al menos la mitad de sus rondas y, si es uno de ellos, el nuevo. `hechas`: las rondas acabadas (1, 2…).
export function apuntes(rondas, hechas) {
  const de = (id) => rondas.map((r, i) => [r, i + 1]).filter(([r]) => r.ids.includes(id) && !['suave', 'sorpresa'].includes(r.modo));
  const combos = [...new Set(rondas.flatMap((r) => r.ids))].filter((id) => { const t = de(id); return t.length && t.filter(([, n]) => hechas.has(n)).length * 2 >= t.length; });
  const nuevo = combos.find((id) => de(id).some(([r]) => r.que === 'Combo nuevo')); if (!combos.length) return null;
  return { combos, ...(nuevo && { nuevo }), ...(hechas.size === rondas.length && { sesion: true }) };
}
// Uno que ya sabe, para repasar: el que menos ha hecho de los que no toca hoy.
const repaso = (entreno, hoy) => TODOS.filter((c) => hechos(entreno, c.id) && !hoy.includes(c.id)).sort((a, b) => hechos(entreno, a.id) - hechos(entreno, b.id))[0];

// En una misma ronda no cambia de material. Con el escudo en la izquierda recibe el jab, el cross, el uppercut de atrás, el teep y el low; para lo demás necesita las dos manoplas.
const ESCUDO_VALE = new Set(['1', '2', 'up', 'teep', 'low', 'fuera', 'entra']);
const juntos = (nuevo, p) => (llevaEscudo(nuevo) ? p.every((x) => ESCUDO_VALE.has(x)) : !llevaEscudo(p));

const ronda = (que, id, modo, mas = {}) => ({ que, ids: [id], modo, ...mas });
const corrige = (fallo, id, modo) => ronda('Tu corrección', id, modo, { fallo, aviso: CORRIGE[fallo].aviso, ...(CORRIGE[fallo].toque && { toque: true }) });

// La sesión completa, de 8 rondas. `fallo`: lo primero que corregir de su último vídeo. `elegido`: si prefiere otro combo nuevo.
export function sesionDe(entreno, { fallo = null, elegido = null } = {}) {
  const nuevo = combo(elegido) || siguiente(entreno); const [a, b] = fallo ? CORRIGE[fallo].combos : []; const base = combo(nuevo.de) || combo('1c'), empieza = !Object.keys(entreno?.combos || {}).length;
  const antes = fallo ? [corrige(fallo, a, hechos(entreno, a) > 1 ? 'seguido' : 'piezas'), corrige(fallo, b, hechos(entreno, b) > 1 ? 'seguido' : 'piezas')] : empieza && !elegido ? [ronda('Para empezar', '1a', 'piezas', { nuevo: combo('1a').nuevo }), ronda('Para empezar', '1a', 'seguido', { nuevo: combo('1a').nuevo })] : [ronda('Repaso', base.id, 'seguido'), ronda('Repaso', base.id, 'rapido')];
  const hoy = [nuevo.id, ...antes.flatMap((r) => r.ids)], otra = repaso(entreno, hoy) || [base.de, base.id, '1b', '1c'].map(combo).find((x) => x && !hoy.includes(x.id)); const nota = { nuevo: nuevo.nuevo };
  const sabe = [...new Set(['1c', ...hoy, otra.id])].filter((id) => juntos(nuevo.p, combo(id).p)).slice(0, 5);
  return [ronda('Calentar', '1c', 'suave'), ...antes, ronda('Combo nuevo', nuevo.id, 'piezas', nota), ronda('Combo nuevo', nuevo.id, 'seguido', nota), ronda('Combo nuevo', nuevo.id, 'rapido', nota), ronda('Repaso', otra.id, 'seguido'), { que: 'Sin avisar', ids: sabe, modo: 'sorpresa' }];
}
// La sesión de quien aprende a distancia, también de 8 rondas: dos combos del nivel de su semana y nada que todavía no se le haya explicado.
// La primera de todas empieza por el jab. Con un fallo en su último vídeo, dos rondas son para corregirlo, si se corrige con golpes que ya conoce.
const ORDEN_1 = ['1a', '1c', '1d', '1b', '1e', '1f']; // en la primera semana tiene que salir el 1-2: el doble jab va después
export function sesionDeSemana(entreno, n, { fallo = null } = {}) {
  const suyos = n === 1 ? ORDEN_1.map(combo) : NIVELES[n - 1].combos, sabidos = TODOS.filter((c) => c.nivel < n || (c.nivel === n && hechos(entreno, c.id)));
  const primera = n === 1 && !hechos(entreno, '1a'), sirven = fallo ? CORRIGE[fallo].combos.filter((id) => combo(id).nivel < n || (combo(id).nivel === n && hechos(entreno, id))) : [];
  const porHacer = suyos.filter((c) => !(primera && c.id === '1a') && !sirven.includes(c.id)), [a, b] = [...porHacer].sort((x, y) => hechos(entreno, x.id) - hechos(entreno, y.id)); // a igualdad, en su orden
  const calienta = primera ? '1a' : '1c', otro = sabidos.filter((c) => ![a.id, b.id, calienta].includes(c.id)).sort((x, y) => hechos(entreno, x.id) - hechos(entreno, y.id) || y.nivel - x.nivel)[0] || combo(calienta);
  const antes = primera ? [ronda('Para empezar', '1a', 'piezas', { nuevo: combo('1a').nuevo }), ronda('Para empezar', '1a', 'seguido', { nuevo: combo('1a').nuevo })]
    : sirven.length ? [corrige(fallo, sirven[0], hechos(entreno, sirven[0]) > 1 ? 'seguido' : 'piezas'), corrige(fallo, sirven[1] || sirven[0], 'seguido')] : [ronda('Repaso', otro.id, 'seguido'), ronda('Repaso', otro.id, 'rapido')];
  const nuevas = [a, b].flatMap((c) => ['piezas', 'seguido'].map((modo) => ronda('Combo nuevo', c.id, modo, { nuevo: c.nuevo }))), sabe = [...new Set([b.id, a.id, ...antes.map((r) => r.ids[0]), calienta])].filter((id) => juntos(b.p, combo(id).p));
  return [ronda('Calentar', calienta, 'suave'), ...antes, ...nuevas, { que: 'Sin avisar', ids: sabe, modo: 'sorpresa' }];
}
// La prueba de quien todavía no tiene cuenta: el primer combo, en dos rondas.
export const prueba = () => ['piezas', 'seguido'].map((modo) => ronda('Tu primer combo', '1a', modo, { nuevo: combo('1a').nuevo }));
// Solo la corrección, en 4 rondas: es lo que se abre desde el resultado del vídeo.
// `semana`: en quien aprende a distancia, sin golpes que todavía no se le hayan explicado.
export const correccionDe = (fallo, semana = 0) => { const todos = CORRIGE[fallo].combos, suyos = semana ? todos.filter((id) => combo(id).nivel <= semana) : todos, a = suyos[0] || todos[0], b = suyos[1] || (semana ? a : todos[1]); return [corrige(fallo, a, 'piezas'), corrige(fallo, a, 'seguido'), corrige(fallo, b, 'piezas'), corrige(fallo, b, 'seguido')]; };
// Un solo combo, de menos a más.
export const comboDe = (id) => ['piezas', 'seguido', 'rapido', 'sorpresa'].map((modo) => ronda(modo === 'sorpresa' ? 'Sin avisar' : 'Combo nuevo', id, modo, { nuevo: combo(id).nuevo }));

// Las rondas seguidas de lo mismo, juntas: así se lee la sesión de un vistazo.
export function agrupa(rondas) {
  const g = []; rondas.forEach((r, i) => { const u = g[g.length - 1]; if (u && u.que === r.que) { u.a = i + 1; r.ids.forEach((id) => { if (!u.ids.includes(id)) u.ids.push(id); }); } else g.push({ ...r, ids: [...r.ids], de: i + 1, a: i + 1 }); }); return g;
}
export const titulo = (r) => (r.fallo ? FALLOS[r.fallo].titulo : r.nuevo || '');

// «Por piezas»: empieza por el principio y añade de una en una hasta tenerlo entero.
export function pasosDe(p) {
  let manos = 0; while (manos < p.length && PIEZA[p[manos]].clase === 'mano') manos += 1; const de = p.length <= 2 ? 1 : Math.max(1, Math.min(2, manos)); const pasos = [];
  for (let n = de; n <= p.length; n += 1) { pasos.push(n); if (p.length <= 4 || n === p.length) pasos.push(n); } return pasos;
}
// Con qué mano te busca la cara al acabar: por el lado de la mano que tenía que haberse quedado arriba.
export const ladoDelToque = (p) => { const u = [...p].reverse().map((x) => PIEZA[x].lado).find(Boolean); return u === 'D' ? 'r' : 'l'; };
