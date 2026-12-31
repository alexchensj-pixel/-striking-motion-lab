// LAS RUTINAS DE FUERZA, tal como las manda el entrenador: ejercicios, series, repeticiones y descansos. Van por series: la sala espera a que acabes cada una.
// `reps`: lo que se lee. `voz`: cómo se dice. `segundos`: cuánto dura, o [desde cuándo se puede parar, cuándo acaba solo]. `lados`: se hace una vez con cada lado. Sin `reps` ni `segundos`, a su ritmo.
export const RUTINAS = [
  { id: 'rutina-1', titulo: 'Rutina 1', que: 'Fuerza explosiva y circuitos', foto: 'fuerza.jpg', material: 'Mancuernas, barra, banco, pesa rusa y goma elástica.', bloques: [
    { titulo: 'Calentamiento', nota: 'Movilidad articular', tipo: 'calienta', segundos: [600, 900], ejercicios: [{ id: 'zancadas', titulo: 'Movilidad articular', texto: 'Mueve cuello, hombros, cadera, rodillas y tobillos, sin prisa.' }] },
    { titulo: 'Fuerza explosiva', nota: 'De 4 a 8 repeticiones, con 2 minutos de descanso', tipo: 'series', series: 3, descanso: 120, ejercicios: [
      { id: 'press-hombro', titulo: 'Press de hombro', reps: '4–8', voz: 'De 4 a 8 repeticiones.', texto: 'Sube fuerte y rápido. Baja controlando.' },
      { id: 'press-pecho', titulo: 'Press de pecho', reps: '4–8', voz: 'De 4 a 8 repeticiones.', texto: 'Empuja fuerte y rápido. Baja controlando.' },
      { id: 'hip-thrust', titulo: 'Hip thrust', reps: '4–8', voz: 'De 4 a 8 repeticiones.', texto: 'Sube la cadera de golpe y aprieta el glúteo arriba.' },
    ] },
    { titulo: 'Circuito 1', nota: 'De 4 a 5 series, con el mínimo descanso', tipo: 'circuito', series: [4, 5], ejercicios: [
      { id: 'zancada-delante', titulo: 'Zancadas', reps: '10', voz: '10 repeticiones.', texto: 'Paso largo y espalda recta. Cambia de pierna en cada una.' },
      { id: 'burpees', titulo: 'Burpees', reps: '15', voz: '15 repeticiones.', texto: 'Al suelo, arriba y salta.' },
      { id: 'rodillas-arriba', titulo: 'Elevación de rodillas', segundos: 20, voz: '20 segundos.', texto: 'Una rodilla y otra, rápido y a la altura de la cadera.' },
    ] },
    { titulo: 'Circuito 2', nota: 'De 4 a 5 series, con el mínimo descanso', tipo: 'circuito', series: [4, 5], ejercicios: [
      { id: 'remo-goma', titulo: 'Remo con goma', reps: '10', voz: '10 repeticiones.', texto: 'Lleva los codos atrás y junta la espalda.' },
      { id: 'swing', titulo: 'Swing con pesa rusa', segundos: [30, 40], voz: 'De 30 a 40 segundos.', texto: 'El empujón sale de la cadera, no de los brazos.' },
      { id: 'pallof', titulo: 'Pallof explosivo', reps: '12', lados: true, voz: '12 repeticiones por lado.', texto: 'Estira los brazos de golpe sin dejar que la goma te gire.' },
    ] },
  ] },
];

// La rutina entera, paso a paso: «bloque» (qué viene; empieza cuando quieras), «calienta», «haz», «descansa» y «otra» (si te animas con la última serie del circuito).
export function pasosDe({ bloques }) {
  const pasos = [];
  bloques.forEach(({ tipo, series = 1, descanso, segundos, ejercicios }, b) => {
    pasos.push({ que: 'bloque', b });
    if (tipo === 'calienta') { pasos.push({ que: 'calienta', b, e: ejercicios[0], segundos }); return; }
    const haz = (e, serie, de) => (e.lados ? [1, 2] : [0]).forEach((lado) => pasos.push({ que: 'haz', b, e, serie, de, lado, segundos: e.segundos }));
    if (tipo === 'series') { ejercicios.forEach((e, i) => { for (let s = 1; s <= series; s += 1) { haz(e, s, series); if (s < series || i < ejercicios.length - 1) pasos.push({ que: 'descansa', b, segundos: descanso }); } }); return; }
    const [minimo, maximo] = series; for (let s = 1; s <= maximo; s += 1) { if (s === minimo + 1) pasos.push({ que: 'otra', b, hechas: minimo }); ejercicios.forEach((e) => haz(e, s, s > minimo ? maximo : minimo)); }
  });
  return pasos;
}
// Si no quiere la última serie del circuito, va a lo siguiente. Al acabar, `pasos.length`.
export const trasElCircuito = (pasos, i) => { const j = pasos.findIndex((p, k) => k > i && p.b !== pasos[i].b); return j < 0 ? pasos.length : j; };
// Lo próximo que se hace, para enseñarlo mientras descansa.
export const loQueViene = (pasos, i) => pasos.slice(i).find((p) => p.e);
export const cuantas = (series) => (Array.isArray(series) ? `${series[0]}–${series[1]}` : String(series));
export const cantidad = (e) => (e.segundos ? `${[].concat(e.segundos).join('–')} s` : e.reps ? `${e.reps} reps${e.lados ? ' por lado' : ''}` : 'A tu ritmo');
