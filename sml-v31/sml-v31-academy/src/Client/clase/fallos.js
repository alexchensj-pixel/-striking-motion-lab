// Los fallos que se pueden ver en un vídeo, con las palabras de sus lecciones, y qué se le dice al alumno con lo que se ha medido.
// `clip`: el vídeo de la lección con «así no» a la izquierda y «así sí» a la derecha. `leccion`: dónde se explica entero. `suyo`: lo mismo, contado a su entrenador.
// `cuando`: solo en las manos que se caen, en qué momento. `pregunta`: solo en lo que puede ver él mismo si le toca repasar el vídeo.
export const FALLOS = {
  guardia: { parte: 'manos', cuando: 'en guardia', clip: 'error-guardia', leccion: 'guardia', suyo: 'se le bajan las manos', titulo: 'Se te bajan las manos', aqui: 'Aquí tienes la mano baja', porque: 'La cara queda descubierta justo cuando dejas de pensar en ella.', haz: 'La mano, siempre en la oreja, también cuando no estás pegando.', pregunta: '¿Se te bajan las manos cuando no pegas?' },
  moverse: { parte: 'manos', cuando: 'al moverte', clip: 'error-desplazamientos', leccion: 'desplazamientos', suyo: 'baja las manos al moverse', titulo: 'Bajas las manos al moverte', aqui: 'Aquí te mueves con la mano baja', porque: 'Al acercarte es cuando más falta te hacen.', haz: 'Da tres pasos pensando solo en las manos. Si se separan de la oreja, ve más despacio.' },
  pegar: { parte: 'manos', cuando: 'al pegar', clip: 'error-cross', leccion: 'cross', suyo: 'baja la otra mano al pegar', titulo: 'Bajas la otra mano al pegar', aqui: 'Aquí la otra mano se ha caído', porque: 'Si te responden, ese lado de la cara está libre.', haz: 'Una pega y la otra se queda en la oreja todo el recorrido.', pregunta: 'Cuando pegas, ¿la otra mano se cae?' },
  acabar: { parte: 'manos', cuando: 'al acabar de pegar', clip: 'error-combinaciones', leccion: 'combinaciones', suyo: 'al acabar el combo se le caen las manos', titulo: 'Al acabar de pegar se te caen las manos', aqui: 'Aquí acabas y la mano se cae', porque: 'Es justo cuando te pueden responder.', haz: 'Cuenta un tiempo más: «uno, dos, tres y guardia». Las manos acaban en la oreja.' },
  soltar: { parte: 'manos', cuando: 'al esquivar', clip: 'error-esquiva', leccion: 'esquiva', suyo: 'baja las manos al esquivar', titulo: 'Bajas las manos al esquivar', aqui: 'Aquí esquivas con la mano baja', porque: 'Evitas el primer golpe, pero el segundo te encuentra sin protección.', haz: 'Llévalas contigo: se mueven a la vez que la cabeza, siempre en la oreja.' },
  cargar: { parte: 'manos', clip: 'error-uppercut', leccion: 'uppercut', suyo: 'baja mucho la mano para coger impulso', titulo: 'Bajas mucho la mano para coger impulso', aqui: 'Aquí la mano baja demasiado', porque: 'Avisas del golpe y te dejas la cara libre estando muy cerca.', haz: 'No pasa de las costillas. El impulso lo dan las piernas.' },
  fuera: { parte: 'manos', clip: 'error-pegar-y-esquivar', leccion: 'jab', suyo: 'deja la mano fuera después de pegar', titulo: 'Dejas la mano fuera después de pegar', aqui: 'Aquí la mano se queda fuera', porque: 'Ese lado de la cara se queda sin protección.', haz: 'Recógela por el mismo camino y tan rápido como la has sacado.' },
  abrir: { parte: 'manos', clip: 'error-crochet', leccion: 'crochet', suyo: 'abre mucho el brazo en el crochet', titulo: 'Abres mucho el brazo en el crochet', aqui: 'Aquí el brazo está muy abierto', porque: 'Se ve venir, pierde fuerza y te deja la cara libre.', haz: 'Mantén el codo doblado. Es un golpe corto.' },
  patear: { parte: 'manos', clip: 'error-manos-y-piernas', leccion: 'manos-y-piernas', suyo: 'al patear baja las dos manos', titulo: 'Al patear bajas las dos manos', aqui: 'Aquí pateas con la cara libre', porque: 'Te quedas sobre un pie y con la cara libre.', haz: 'Un brazo te equilibra. La otra mano se queda en la oreja.', pregunta: 'Cuando pateas, ¿bajas las dos manos?' },
  rodilla: { parte: 'manos', clip: 'error-bloqueo', leccion: 'bloqueo', suyo: 'baja la mano al subir la rodilla', titulo: 'Al subir la rodilla bajas la mano', aqui: 'Aquí subes la rodilla con la mano baja', porque: 'Dejas la cara libre. Y si es para parar una patada, te puedes hacer daño en el brazo.', haz: 'La patada la para la pierna. Las manos se quedan en la oreja hasta que el pie vuelve al suelo.' },
  llegar: { parte: 'cuerpo', clip: 'error-jab', leccion: 'jab', suyo: 'se inclina hacia delante para llegar con el golpe', titulo: 'Te inclinas para llegar más lejos', aqui: 'Aquí te inclinas para llegar', porque: 'Acercas la cara a la otra persona y te quedas sin equilibrio para seguir.', haz: 'Acércate con el pasito, no con la cabeza.', pregunta: 'Cuando pegas, ¿echas la cabeza hacia delante?' },
  esquivar: { parte: 'cuerpo', clip: 'error-esquiva', leccion: 'esquiva', suyo: 'al esquivar se dobla por la cintura', titulo: 'Al esquivar te doblas por la cintura', aqui: 'Aquí te doblas por la cintura', porque: 'Dejas de ver lo que viene y la cabeza baja demasiado.', haz: 'Baja con las rodillas y no dejes de mirar al frente. Lo que no ves no lo puedes esquivar.', pregunta: 'Cuando esquivas, ¿miras al suelo?' },
  cadera: { parte: 'cuerpo', clip: 'error-rodillas', leccion: 'rodillas', suyo: 'sube la rodilla y la cadera se le queda atrás', titulo: 'Subes la rodilla y la cadera se queda atrás', aqui: 'Aquí la cadera se queda atrás', porque: 'Solo levantas la pierna: el golpe llega sin fuerza.', haz: 'Piensa en empujar hacia delante, no en levantar la pierna.' },
  mirar: { parte: 'cuerpo', clip: 'error-guardia', leccion: 'juego-de-pies', suyo: 'se mira los pies', titulo: 'Te miras los pies', aqui: 'Aquí miras al suelo', porque: 'La cabeza baja, la espalda se curva y pierdes la guardia.', haz: 'Mira un punto de la pared a la altura de tus ojos.' },
  cruzar: { parte: 'pies', clip: 'error-desplazamientos', leccion: 'desplazamientos', suyo: 'cruza los pies al moverse', titulo: 'Cruzas los pies al moverte', aqui: 'Aquí cruzas los pies', porque: 'Te quedas sin base: un toque pequeño basta para desequilibrarte.', haz: 'Haz el paso más corto: primero el pie más cercano, después el otro.', pregunta: 'Cuando te mueves, ¿un pie pasa por delante del otro?' },
  juntos: { parte: 'pies', clip: 'error-salir', leccion: 'desplazamientos', suyo: 'se le juntan los pies al moverse', titulo: 'Se te juntan los pies', aqui: 'Aquí tienes los pies juntos', porque: 'Pierdes estabilidad y, desde ahí, no puedes ni pegar ni salir.', haz: 'El segundo pie recorre lo mismo que el primero, ni más ni menos.', pregunta: '¿Acabas los pasos con los pies juntos?' },
  largo: { parte: 'pies', clip: 'error-desplazamientos', leccion: 'desplazamientos', suyo: 'da pasos demasiado largos', titulo: 'Das pasos demasiado largos', aqui: 'Aquí el paso es demasiado largo', porque: 'Mientras el pie está en el aire no puedes hacer nada más, y al apoyarlo te cuesta frenar.', haz: 'Da dos cortos en lugar de uno largo.' },
  apoyar: { parte: 'pies', clip: 'error-salir', leccion: 'middle-kick', suyo: 'después de patear se queda con los pies juntos', titulo: 'Después de patear te quedas con los pies juntos', aqui: 'Aquí acabas con los pies juntos', porque: 'Te quedas sin base justo cuando te pueden contestar.', haz: 'Dobla la pierna en el aire y apóyala detrás, separada de la otra, como en tu guardia.' },
  estirar: { parte: 'pies', clip: 'error-teep', leccion: 'teep', suyo: 'en el frontal estira la pierna sin subir antes la rodilla', titulo: 'En el frontal, estiras sin subir antes la rodilla', aqui: 'Aquí la pierna sube estirada', porque: 'La pierna sube como un péndulo y no empuja.', haz: 'Primero, la rodilla a la cintura. Después, estira.' },
};
export const PARTES = { manos: { nombre: 'Manos', bien: 'tus manos no se caen', noSeVe: 'tus manos' }, cuerpo: { nombre: 'Cuerpo', bien: 'tu espalda no se dobla', noSeVe: 'tu espalda' }, pies: { nombre: 'Pies', bien: 'tus pies no se cruzan ni se juntan', noSeVe: 'tus pies' } };

export const NOMBRES = Object.keys(FALLOS), ORDEN = Object.keys(PARTES); // primero las manos: es lo que le protege
const REGLAS = 2; // cómo se mira un vídeo. Solo se comparan entre sí los que se han mirado igual

// Lo que ha medido `mide`, con el nombre que tiene aquí.
export const vecesDe = (m) => ORDEN.flatMap((parte) => (m[parte]?.seVe ? m[parte].momentos.map((q) => ({ ...q, fallo: parte === 'pies' && q.tipo === 'patear' ? 'apoyar' : q.tipo })) : []));

// Que se le caiga una mano es un solo fallo, pase cuando pase. Si casi siempre es en el mismo momento (al pegar, al esquivar…), se le dice ese; si no, que se le bajan las manos.
const CAEN = NOMBRES.filter((f) => FALLOS[f].cuando), minimoDe = (dura) => (Math.round(dura) < 15 ? 2 : 3);
export const cuantas = (veces, f) => (f === 'guardia' ? CAEN : [f]).reduce((n, x) => n + (veces?.[x] || 0), 0);
const enGeneral = (veces, dura) => { const n = Math.max(...CAEN.slice(1).map((f) => veces[f] || 0)); return n < minimoDe(dura) || n < cuantas(veces, 'guardia') / 2; };
const cuenta = (momentos) => Object.fromEntries(NOMBRES.map((f) => [f, momentos.filter((q) => q.fallo === f).length]).filter(([, n]) => n));

// Qué se le dice: una sola cosa que corregir primero, lo que viene después y lo que ya hace bien.
// Lo que pasa una vez no es un fallo. Para ser «lo primero» tiene que repetirse: tres veces, o dos si el vídeo es corto.
// Y no se le felicita por nada que haya fallado aunque sea una vez, que haya quedado en duda o que no se haya visto bien.
export function resumen(m, quitados = []) {
  const momentos = vecesDe(m).filter((q) => !quitados.includes(q.t)), ven = ORDEN.filter((p) => m[p]?.seVe), todas = enGeneral(cuenta(momentos), m.dura), caen = momentos.filter((q) => CAEN.includes(q.fallo));
  const grupos = NOMBRES.filter((f) => !todas || f === 'guardia' || !CAEN.includes(f)).map((fallo) => ({ fallo, momentos: todas && fallo === 'guardia' ? caen : momentos.filter((q) => q.fallo === fallo) })).filter((g) => g.momentos.length >= 2)
    .filter((g) => g.fallo !== 'esquivar' || g.momentos.length >= (m.cuerpo.agacha || 0) * 0.4) // esquiva bien casi siempre: no es su fallo
    .sort((a, b) => ORDEN.indexOf(FALLOS[a.fallo].parte) - ORDEN.indexOf(FALLOS[b.fallo].parte) || b.momentos.length - a.momentos.length);
  const primero = grupos.find((g) => g.momentos.length >= minimoDe(m.dura)) || null, despues = grupos.filter((g) => g !== primero);
  const estado = m.dura < 5 ? 'corto' : m.parado > 0.6 ? 'parado' : m.visto < 0.55 || !ven.length ? 'no-se-ve' : primero ? 'fallo' : 'bien';
  const bien = ven.filter((p) => !m[p].momentos.length && !m[p].dudas && (m[p].cada ?? m[p].visto) >= 0.5);
  return { estado, primero, despues, ven, noVen: ORDEN.filter((p) => !ven.includes(p)), bien, suelta: caen.length === 1 ? caen[0] : null, momentos };
}
// En qué momentos se le caen: «4 al pegar, 2 al moverte y 1 en guardia». Vacío si siempre es en el mismo.
export const cuandoSeCaen = (momentos) => { const v = cuenta(momentos), x = CAEN.filter((f) => v[f]).sort((a, b) => v[b] - v[a]); return x.length > 1 ? x.map((f) => `${v[f]} ${FALLOS[f].cuando}`) : []; };

// Lo que se guarda de cada vídeo: números, nunca imágenes ni puntos del cuerpo.
export const paraGuardar = (m, r, fecha) => ({ fecha, dura: Math.round(m.dura), visto: Math.round(m.visto * 100), ven: r.ven, primero: r.primero?.fallo || null, veces: cuenta(r.momentos), reglas: REGLAS });

// Lo demás que se le repite en ese vídeo, aparte de lo primero. Lo que pasa una sola vez no cuenta, salvo que lo haya visto el alumno.
export function ademas(c) {
  const todas = !c.aMano && enGeneral(c.veces, c.dura);
  return NOMBRES.filter((f) => f !== c.primero && (!todas || f === 'guardia' || !CAEN.includes(f))).map((f) => [f, todas ? cuantas(c.veces, f) : c.veces[f] || 0]).filter(([, n]) => n > (c.aMano ? 0 : 1));
}

// Cómo va ese fallo respecto al vídeo anterior en el que también se veía. Se compara cada cuántos segundos le pasa, porque no todos los vídeos duran lo mismo.
export function mejora(fallo, ahora, antes) {
  const previo = antes?.find((a) => a.ven?.includes(FALLOS[fallo].parte) && a.dura >= 5 && a.reglas === ahora.reglas); if (!previo) return null;
  const n = cuantas(ahora.veces, fallo), v = cuantas(previo.veces, fallo); if (!v) return null;
  const cada = (q, veces) => (veces ? Math.max(1, Math.round(q.dura / veces)) : null); const a = cada(previo, v), b = cada(ahora, n);
  return { antes: a, ahora: b, mejor: b === null || b >= a * 1.25 };
}

// Qué ha cambiado del primer vídeo analizado al último: lo que entonces se le repetía, si esa parte del cuerpo se ve en los dos. Los que repasa él mismo no se cuentan por segundos.
export function cambios(clases = []) {
  const [ultima] = clases.filter((c) => !c.aMano && c.dura >= 5), medidas = clases.filter((c) => !c.aMano && c.dura >= 5 && c.reglas === ultima.reglas), primera = medidas.at(-1); if (medidas.length < 2) return null;
  const repite = [...(primera.primero ? [[primera.primero]] : []), ...ademas(primera)].map(([f]) => f).filter((f) => ultima.ven.includes(FALLOS[f].parte));
  const lista = repite.map((fallo) => ({ fallo, ...mejora(fallo, ultima, [primera]) })).sort((a, b) => b.mejor - a.mejor);
  return lista.length ? { de: primera.fecha, a: ultima.fecha, dura: ultima.dura, lista } : null;
}
