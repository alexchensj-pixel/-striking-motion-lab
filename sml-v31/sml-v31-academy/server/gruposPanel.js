// PANEL DEL ENTRENADOR · grupos: quién empieza cada día, quién busca grupo en cada barrio y cuánta gente fija tiene cada grupo. Y quién no encuentra hora para su sesión individual.
// Lleva nombres y contactos: solo sale por su panel privado (server/miSml.js), nunca por la API pública.
// `avisar` es el mensaje ya escrito para esa persona: al entrenador le queda un toque, no redactar.
import { abrirEnGoogle, CALENDARIO } from './agenda.js';
import { claveDe, comoEra, gruposDe, plazasDe, vale } from './demand.js';
import { cuandoPuede } from './gruposCrm.js';
import { ABRE, diaDe, enLista, enPlural, fechaLarga, frecuenciaNombre, mayuscula, relojMadrid, zonaNombre } from '../src/Data/Grupos.js';

const WEB = 'https://strikingmotionlab.com';
const juntar = (lista, clave) => [...lista.reduce((m, e) => m.set(clave(e), [...(m.get(clave(e)) ?? []), e]), new Map()).entries()];
const persona = (e, { pide, mensaje } = {}) => ({ envio: e.envio, nombre: e.nombre, contacto: e.contacto, ...(pide ? { pide } : {}), ...(mensaje ? { avisar: `Hola, ${e.nombre.split(' ')[0]}. Soy Alex, de Striking Motion Lab. ${mensaje}` } : {}) });
const cuando = (c) => `${fechaLarga(c.fecha)} a las ${c.hora}`;

// Una clase con gente. Si el entrenador la ha quitado o cambiado en su calendario después de que alguien se apuntara, lo dice.
function deClase([id, gente], clases, fijas) {
  const c = clases.find((x) => x.id === id);
  const es = c ?? comoEra(gente[0]);
  const suPlaza = (e) => `${WEB}/?plaza=${encodeURIComponent(`${id}|${e.envio}`)}`;
  return {
    id, orden: `${es.fecha}T${es.hora}`,
    titulo: `${mayuscula(fechaLarga(es.fecha))}, de ${es.hora} a ${es.fin}`,
    detalle: [es.ubicacion, c && `${gente.length} de ${plazasDe(c, fijas)} plazas`].filter(Boolean).join(' · '),
    ...(c ? {} : { alerta: 'Esta clase ya no está en tu calendario. Avísales.' }),
    personas: gente.map((e) => {
      const era = comoEra(e);
      if (!c) return persona(e, { mensaje: `Al final no hay clase de grupo el ${cuando(era)}. Elige otro día aquí: ${suPlaza(e)}` });
      const otroSitio = e.ubicacion && e.ubicacion !== c.ubicacion;
      if (era.fecha === c.fecha && era.hora === c.hora && !otroSitio) return persona(e);
      return persona(e, { pide: `Se apuntó para el ${cuando(era)}${otroSitio ? `, en ${era.ubicacion}` : ''}. Avísale del cambio.`, mensaje: `Tu clase de grupo del ${cuando(era)} cambia: ahora es el ${cuando(c)}, en ${c.ubicacion}. Si no te viene bien, elige otro día aquí: ${suPlaza(e)}` });
    }),
  };
}

// La gente que busca grupo en un barrio. Con tres que coinciden, el enlace para abrirlo; y si ya está abierto, el mensaje para que se apunten.
function deZona([zona, registros], clases, ahora) {
  const abierta = (dia, hora) => clases.find((c) => c.ubicacion && c.grupo.zona === zona && c.hora === hora && diaDe(c.fecha) === dia && c.inicio > ahora);
  const gente = juntar(registros, (r) => r.envio).map(([, rs]) => ({ ...rs[0], dias: rs.map((r) => r.dia) })); // un envío = una persona, aunque haya marcado varios días
  return {
    id: zona, titulo: `Buscan grupo en ${zonaNombre(zona)}`, detalle: `${gente.length} ${gente.length === 1 ? 'persona' : 'personas'}`,
    listos: juntar(registros, claveDe).filter(([, rs]) => rs.length >= ABRE && !abierta(rs[0].dia, rs[0].hora)).map(([id, rs]) => ({
      id, texto: `Ya son ${rs.length} los ${enPlural(rs[0].dia)} a las ${rs[0].hora}. Puedes abrir el grupo.`,
      enlace: abrirEnGoogle({ dia: rs[0].dia, hora: rs[0].hora, sitio: rs.find((r) => r.sitio)?.sitio, zona: zonaNombre(zona) }, ahora),
    })),
    personas: gente.map((e) => {
      const c = e.dias.map((d) => abierta(d, e.hora)).find(Boolean);
      return persona(e, {
        pide: [`${mayuscula(enLista(e.dias.map(enPlural)))} a las ${e.hora}`, frecuenciaNombre(e.frecuencia), e.sitio].filter(Boolean).join(' · '),
        mensaje: c && `Ya está abierto el grupo que pediste: ${enPlural(diaDe(c.fecha))} a las ${c.hora}, en ${c.ubicacion}. Coge tu plaza aquí: ${WEB}/?grupo=${zona}`,
      });
    }),
  };
}

// Quien no encuentra hora para su sesión individual. El mensaje se queda a medias a propósito: el hueco lo pone el entrenador.
const deHoras = (horas) => (horas.length ? [{
  id: 'horas', titulo: 'No encuentran hora para la individual', detalle: `${horas.length} ${horas.length === 1 ? 'persona' : 'personas'}`,
  personas: [...horas].reverse().map((h) => persona(h, { pide: [mayuscula(cuandoPuede(h)), h.nota].filter(Boolean).join(' · '), mensaje: 'Me dijiste que no encontrabas hora para tu sesión. Te puedo hacer un hueco el ' })),
}] : []);

export async function verGrupos(almacen, ahora = Date.now()) {
  const [todos, fijas, clases, horas] = await Promise.all([almacen.leer(), almacen.fijas(), almacen.clases(ahora, true), almacen.horas()]);
  const registros = todos.filter(vale);
  const hoy = relojMadrid(ahora).slice(0, 10);
  const grupos = gruposDe(clases);
  return {
    clases: juntar(registros.filter((r) => r.grupo), claveDe).map((x) => deClase(x, clases, fijas)).filter((c) => c.orden >= hoy).sort((a, b) => a.orden.localeCompare(b.orden)),
    zonas: juntar(registros.filter((r) => !r.grupo), (r) => r.zona).map((x) => deZona(x, clases, ahora)).sort((a, b) => b.personas.length - a.personas.length),
    horas: deHoras(horas),
    fijas: grupos.filter((g) => g.ubicacion).map((g) => ({ id: g.id, sitio: g.ubicacion, cuando: `${g.dias} · ${g.hora}`, fijas: Math.min(fijas[g.id] ?? 0, g.capacidad), capacidad: g.capacidad })),
    ...(CALENDARIO ? { calendario: { nuevo: abrirEnGoogle({ dia: 'sabado', hora: '10:00' }, ahora), sinSitio: grupos.filter((g) => !g.ubicacion).map((g) => `${g.dias} · ${g.hora}`) } } : {}),
  };
}

// { quitar: envio } → esa persona sale y su plaza vuelve a la web. { grupo, fijas } → cuánta gente viene ya cada semana.
// Devuelve la lista al día, o null si el cambio no tiene sentido (ya no estaba, grupo cerrado, número raro).
export async function cambiarGrupos({ quitar, grupo, fijas } = {}, almacen, ahora = Date.now()) {
  if (quitar) {
    const [registros, horas] = await Promise.all([almacen.leer(), almacen.horas()]);
    const sin = (lista) => lista.filter((r) => r.envio !== quitar);
    if (sin(registros).length < registros.length) await almacen.escribir(sin(registros));
    else if (sin(horas).length < horas.length) await almacen.guardarHoras(sin(horas));
    else return null;
  } else {
    const g = (await almacen.clases(ahora)).find((c) => c.grupo.id === grupo)?.grupo;
    if (!g || !Number.isInteger(fijas) || fijas < 0 || fijas > g.capacidad) return null;
    await almacen.guardarFijas({ ...(await almacen.fijas()), [g.id]: fijas });
  }
  return verGrupos(almacen, ahora);
}
