// Los fallos que se pueden ver en un vídeo, con las palabras de sus lecciones, y qué se le dice al alumno con lo que se ha medido.
// `clip`: el vídeo de la lección con «así no» a la izquierda y «así sí» a la derecha. `leccion`: dónde se explica entero. `suyo`: lo mismo, contado a su entrenador.
export const FALLOS = {
  guardia: { parte: 'manos', clip: 'error-guardia', leccion: 'guardia', suyo: 'se le bajan las manos cuando no pega', titulo: 'Se te bajan las manos', aqui: 'Aquí tienes la mano baja', porque: 'La cara queda descubierta justo cuando dejas de pensar en ella.', haz: 'Manos a los lados de la cabeza, también cuando no estás pegando.', pregunta: '¿Se te bajan las manos cuando no pegas?' },
  pegar: { parte: 'manos', clip: 'error-cross', leccion: 'cross', suyo: 'baja la otra mano al pegar', titulo: 'Bajas la otra mano al pegar', aqui: 'Aquí la otra mano se ha caído', porque: 'Si te responden, esa mejilla está libre.', haz: 'Déjala en la mejilla todo el recorrido.', pregunta: 'Cuando pegas, ¿la otra mano se cae?' },
  patear: { parte: 'manos', clip: 'error-manos-y-piernas', leccion: 'manos-y-piernas', suyo: 'al patear baja las dos manos', titulo: 'Al patear bajas las dos manos', aqui: 'Aquí pateas con la cara libre', porque: 'Te quedas sobre un pie y con la cara libre.', haz: 'Un brazo te equilibra. El otro se queda en la cara.', pregunta: 'Cuando pateas, ¿se te van las dos manos de la cara?' },
  llegar: { parte: 'cuerpo', clip: 'error-jab', leccion: 'jab', suyo: 'se inclina hacia delante para llegar con el golpe', titulo: 'Te inclinas para llegar más lejos', aqui: 'Aquí te inclinas para llegar', porque: 'Acercas la cara a la otra persona y te quedas sin equilibrio para seguir.', haz: 'Acércate con el pasito, no con la cabeza.', pregunta: 'Cuando pegas, ¿echas la cabeza hacia delante?' },
  esquivar: { parte: 'cuerpo', clip: 'error-esquiva', leccion: 'esquiva', suyo: 'al esquivar se dobla por la cintura', titulo: 'Al esquivar te doblas por la cintura', aqui: 'Aquí te doblas por la cintura', porque: 'Dejas de ver lo que viene y la cabeza baja demasiado.', haz: 'Baja con las rodillas y no dejes de mirar al frente. Lo que no ves no lo puedes esquivar.', pregunta: 'Cuando esquivas, ¿miras al suelo?' },
  cruzar: { parte: 'pies', clip: 'error-desplazamientos', leccion: 'desplazamientos', suyo: 'cruza los pies al moverse', titulo: 'Cruzas los pies al moverte', aqui: 'Aquí cruzas los pies', porque: 'Te quedas sin base: un toque pequeño basta para desequilibrarte.', haz: 'Haz el paso más corto: primero el pie más cercano, después el otro.', pregunta: 'Cuando te mueves, ¿un pie pasa por delante del otro?' },
  juntos: { parte: 'pies', clip: 'error-salir', leccion: 'desplazamientos', suyo: 'se le juntan los pies al moverse', titulo: 'Se te juntan los pies', aqui: 'Aquí tienes los pies juntos', porque: 'Pierdes estabilidad y, desde ahí, no puedes ni pegar ni salir.', haz: 'El segundo pie recorre lo mismo que el primero, ni más ni menos.', pregunta: '¿Acabas los pasos con los pies juntos?' },
  apoyar: { parte: 'pies', clip: 'error-salir', leccion: 'middle-kick', suyo: 'después de patear se queda con los pies juntos', titulo: 'Después de patear te quedas con los pies juntos', aqui: 'Aquí acabas con los pies juntos', porque: 'Te quedas sin base justo cuando te pueden contestar.', haz: 'Dobla la pierna en el aire y apóyala detrás, separada de la otra, como en tu guardia.', pregunta: 'Después de patear, ¿te quedas con los pies juntos?' },
};
export const PARTES = { manos: { nombre: 'Manos', bien: 'tus manos no se caen', noSeVe: 'tus manos' }, cuerpo: { nombre: 'Cuerpo', bien: 'tu espalda no se dobla', noSeVe: 'tu espalda' }, pies: { nombre: 'Pies', bien: 'tus pies no se cruzan ni se juntan', noSeVe: 'tus pies' } };

// Lo que mide `mide` y cómo se llama aquí.
const DE = { manos: { guardia: 'guardia', pegar: 'pegar', patear: 'patear' }, cuerpo: { llegar: 'llegar', esquivar: 'esquivar' }, pies: { cruzar: 'cruzar', juntos: 'juntos', patear: 'apoyar' } };
export const NOMBRES = Object.keys(FALLOS), ORDEN = Object.keys(PARTES); // primero las manos: es lo que le protege

export const vecesDe = (m) => ORDEN.flatMap((parte) => (m[parte]?.seVe ? m[parte].momentos.map((q) => ({ ...q, fallo: DE[parte][q.tipo] })) : []));

// Qué se le dice: una sola cosa que corregir primero, lo que viene después y lo que ya hace bien.
// Lo que pasa una vez no se le cuenta. Para ser «lo primero» tiene que repetirse: tres veces, o dos si el vídeo es corto.
export function resumen(m, quitados = []) {
  const momentos = vecesDe(m).filter((q) => !quitados.includes(q.t)), ven = ORDEN.filter((p) => m[p]?.seVe), minimo = m.dura < 15 ? 2 : 3;
  const grupos = NOMBRES.map((fallo) => ({ fallo, momentos: momentos.filter((q) => q.fallo === fallo) })).filter((g) => g.momentos.length >= 2)
    .filter((g) => g.fallo !== 'esquivar' || g.momentos.length >= (m.cuerpo.agacha || 0) * 0.4) // esquiva bien casi siempre: no es su fallo
    .sort((a, b) => ORDEN.indexOf(FALLOS[a.fallo].parte) - ORDEN.indexOf(FALLOS[b.fallo].parte) || b.momentos.length - a.momentos.length);
  const primero = grupos.find((g) => g.momentos.length >= minimo) || null, despues = grupos.filter((g) => g !== primero);
  const estado = m.dura < 5 ? 'corto' : m.parado > 0.6 ? 'parado' : m.visto < 0.55 || !ven.length ? 'no-se-ve' : primero ? 'fallo' : 'bien';
  return { estado, primero, despues, ven, noVen: ORDEN.filter((p) => !ven.includes(p)), bien: ven.filter((p) => !grupos.some((g) => FALLOS[g.fallo].parte === p)), momentos };
}

// Lo que se guarda de cada vídeo: números, nunca imágenes ni puntos del cuerpo.
export const paraGuardar = (m, r, fecha) => ({ fecha, dura: Math.round(m.dura), visto: Math.round(m.visto * 100), ven: r.ven, primero: r.primero?.fallo || null, veces: Object.fromEntries(NOMBRES.map((f) => [f, r.momentos.filter((q) => q.fallo === f).length]).filter(([, n]) => n)) });

// Lo demás que se le repite en ese vídeo, aparte de lo primero. Lo que pasa una sola vez no cuenta, salvo que lo haya visto el alumno.
export const ademas = (c) => Object.entries(c.veces).filter(([f, n]) => f !== c.primero && (c.aMano || n > 1));

// Cómo va ese fallo respecto al vídeo anterior en el que también se veía. Se compara cada cuántos segundos le pasa, porque no todos los vídeos duran lo mismo.
export function mejora(fallo, ahora, antes) {
  const previo = antes?.find((a) => a.ven?.includes(FALLOS[fallo].parte) && a.dura >= 5); if (!previo) return null;
  const n = ahora.veces[fallo] || 0, v = previo.veces?.[fallo] || 0; if (!v) return null;
  const cada = (q, veces) => (veces ? Math.max(1, Math.round(q.dura / veces)) : null); const a = cada(previo, v), b = cada(ahora, n);
  return { antes: a, ahora: b, mejor: b === null || b >= a * 1.25 };
}

// Qué ha cambiado del primer vídeo analizado al último: lo que entonces se le repetía, si esa parte del cuerpo se ve en los dos. Los que repasa él mismo no se cuentan por segundos.
export function cambios(clases = []) {
  const medidas = clases.filter((c) => !c.aMano && c.dura >= 5), [ultima] = medidas, primera = medidas.at(-1); if (medidas.length < 2) return null;
  const lista = Object.entries(primera.veces || {}).filter(([f, n]) => n > 1 && ultima.ven.includes(FALLOS[f].parte)).map(([fallo]) => ({ fallo, ...mejora(fallo, ultima, [primera]) })).sort((a, b) => b.mejor - a.mejor);
  return lista.length ? { de: primera.fecha, a: ultima.fecha, dura: ultima.dura, lista } : null;
}
