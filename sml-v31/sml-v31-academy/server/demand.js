// NÚCLEO DE GRUPOS — lógica única, sin red, compartida por la función de Netlify y por el servidor de desarrollo.
// Tres altas distintas: apuntarse a un grupo abierto (grupo + día en que empieza), dejar disponibilidad en una zona (barrio + días + hora + frecuencia)
// o decir cuándo puede quien no encuentra hora para su sesión individual (días + partes del día).
// No hay datos de ejemplo aquí: sin solicitudes guardadas, la demanda es vacía.
// Privacidad: `agregar()` es lo ÚNICO que sale hacia el público. Nunca incluye nombre ni contacto.
// Los grupos abiertos y sus clases salen del calendario del entrenador (agenda.js): aquí llegan ya leídos, en `clases`.
import { ABRE, CAPACIDAD, comoLlegar, diaDe, horaFin, relojMadrid, zonaNombre } from '../src/Data/Grupos.js';
import { PARTES } from '../src/Data/Reserva.js';

export const ZONAS = ['villaverde','villa-vallecas','carabanchel','usera','puente-vallecas','latina','arganzuela','vicalvaro','moratalaz','retiro','centro','ciudad-lineal','metropolitano','moncloa','salamanca','chamberi','chamartin','tetuan','barajas','hortaleza','fuencarral','parque-roma'];
export const DIAS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
export const HORAS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`); // 07:00 – 21:00
export const FRECUENCIAS = [1, 2, 3];
const HORA = 36e5;
const MARGEN = 24 * HORA; // un día antes como mínimo: que dé tiempo a contar con quien se apunta
const A_LA_VISTA = 35 * 24 * HORA; // la web enseña las clases de las próximas cinco semanas
const MAX_POR_HORA = 30; // freno por si un robot se cuela: el CRM no se llena de solicitudes falsas

// Quién puede ir con quién: mismo barrio, día y hora. En un grupo abierto: la llave de la clase (grupo + día que le toca).
// Cuántos días a la semana quiere cada uno se guarda, pero no separa: quien busca un lunes a las 19:00 va con cualquiera que busque ese lunes.
export const claveDe = (c) => (c.grupo ? [c.grupo, c.empieza] : [c.zona, c.dia, c.hora]).join('|');

// Solo para no repetir a la misma persona; nunca se expone. «+34 600 00 00 00» y «600000000» son el mismo teléfono.
export const idPersona = (contacto) => { const c = String(contacto ?? '').trim().toLowerCase(); return c.includes('@') ? c : c.replace(/\D/g, '').slice(-9); };
const texto = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const e = (m) => ({ ok: false, error: m });
// Quién es y cómo avisarle: lo mismo en las tres altas.
function validarPersona(body) {
  if (!body || typeof body !== 'object') return e('Solicitud no válida.');
  if (body.web) return e('Solicitud no válida.'); // honeypot
  const nombre = texto(body.nombre, 80);
  const contacto = texto(body.contacto, 120);
  if (nombre.length < 2) return e('Indica tu nombre.');
  const esMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto);
  const esTel = /^\+?[\d\s().-]{9,20}$/.test(contacto) && contacto.replace(/\D/g, '').length >= 9;
  if (!esMail && !esTel) return e('Indica un teléfono o un email válido.');
  if (body.consentimiento !== true) return e('Necesitamos tu consentimiento para contactarte.');
  return { ok: true, nombre, contacto };
}
export function validar(body, { ahora = Date.now(), clases = [] } = {}) {
  const quien = validarPersona(body);
  if (!quien.ok) return quien;
  const { nombre, contacto } = quien;
  if (body.grupo) {
    const suyas = clases.filter((x) => x.grupo.id === body.grupo && x.ubicacion);
    if (!suyas.length) return e('Ese grupo ya no está abierto. Elige otro.');
    const c = suyas.find((x) => x.id === `${body.grupo}|${body.empieza}`);
    if (!c || c.inicio < ahora + MARGEN - 3 * HORA) return e('Ese día ya no se puede elegir. Elige otro.'); // un poco de manga ancha: la página puede llevar un rato abierta
    // Se guarda también cómo era la clase: si después cambia o desaparece del calendario, se sabe a qué se apuntó cada uno.
    return { ok: true, clase: c, valor: { nombre, contacto, zona: c.grupo.zona, dias: [diaDe(c.fecha)], hora: c.hora, frecuencia: c.grupo.frecuencia, grupo: c.grupo.id, empieza: body.empieza, fechaClase: c.fecha, fin: c.fin, ubicacion: c.ubicacion, mapa: c.mapa } };
  }
  if (!ZONAS.includes(body.zona)) return e('Elige tu barrio.');
  const dias = DIAS.filter((d) => (Array.isArray(body.dias) ? body.dias : [body.dia]).includes(d));
  if (!dias.length) return e('Elige al menos un día.');
  if (!HORAS.includes(body.hora)) return e('Franja horaria no válida.');
  const frecuencia = Number(body.frecuencia);
  if (!FRECUENCIAS.includes(frecuencia)) return e('Frecuencia no válida.');
  const sitio = texto(body.sitio, 120);
  return { ok: true, valor: { nombre, contacto, zona: body.zona, dias, hora: body.hora, frecuencia, ...(sitio ? { sitio } : {}) } };
}

// Plazas que la web ofrece cada día: las de esa clase menos la gente que ya viene cada semana. `fijas` la pone el entrenador en su panel.
export const plazasDe = (c, fijas) => Math.max(0, c.plazas - (fijas?.[c.grupo.id] ?? 0));

// Una solicitud (envío) puede cubrir varios días: genera un registro por combinación, todos con el mismo `envio`.
// Estado del registro: 'pendiente' (recibida, sin validar por SML).
export function crearRegistros({ dias, ...v }, ahora = new Date()) {
  const envio = crypto.randomUUID();
  return dias.map((dia) => ({ envio, persona: idPersona(v.contacto), ...v, dia, fecha: ahora.toISOString(), estado: 'pendiente' }));
}

// Devuelve solo los registros que NO duplican a la misma persona en la misma combinación.
export const vale = (r) => r.estado !== 'descartada';
export const sinDuplicados = (nuevos, existentes) => {
  const vistos = new Set(existentes.filter(vale).map((r) => `${claveDe(r)}#${idPersona(r.contacto)}`));
  return nuevos.filter((r) => !vistos.has(`${claveDe(r)}#${r.persona}`));
};
const apuntados = (registros, clave) => registros.filter((x) => vale(x) && claveDe(x) === clave).length;

// Cada grupo una vez, como es en su próxima clase (si el entrenador cambia la hora «desde el día 17», hasta entonces vale la de ahora).
export const gruposDe = (clases) => [...clases.reduce((m, c) => (m.has(c.grupo.id) ? m : m.set(c.grupo.id, c.grupo)), new Map()).values()];
// La clase, como la ve cualquiera en la web.
const paraTodos = ({ id, grupo, fecha, hora, fin, ubicacion, mapa }) => ({ id, grupo: grupo.id, fecha, hora, fin, ubicacion, mapa });

// AGREGACIÓN PÚBLICA. `combinaciones`: cuánta gente busca grupo en cada barrio, día y hora (un grupo se abre cuando el entrenador lo pone en su calendario).
// `grupos` y `clases`: los grupos abiertos y sus próximos días, con las plazas que quedan. Los apuntados a un grupo abierto no cuentan como demanda.
export function agregar(registros, { fijas = {}, clases = [], ahora = Date.now() } = {}) {
  const abiertas = clases.filter((c) => c.ubicacion && c.inicio >= ahora + MARGEN && c.inicio < ahora + A_LA_VISTA);
  const yaHay = new Set(abiertas.map((c) => [c.grupo.zona, diaDe(c.fecha), c.hora].join('|'))); // ya hay grupo ese día y a esa hora: no se busca, se apunta
  const mapa = new Map();
  for (const r of registros.filter((x) => vale(x) && !x.grupo && !yaHay.has([x.zona, x.dia, x.hora].join('|')))) {
    const k = claveDe(r);
    const g = mapa.get(k) ?? { zona: r.zona, dia: r.dia, hora: r.hora, solicitudes: 0 };
    g.solicitudes += 1;
    mapa.set(k, g);
  }
  // buscando = faltan personas; listo = ya hay para abrirlo y queda sitio; completo = lista de espera.
  const combinaciones = [...mapa.values()].map((g) => ({ ...g, estado: g.solicitudes >= CAPACIDAD ? 'completo' : g.solicitudes >= ABRE ? 'listo' : 'buscando' }));
  combinaciones.sort((a, b) => b.solicitudes - a.solicitudes || DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || a.hora.localeCompare(b.hora));
  return {
    combinaciones,
    grupos: gruposDe(abiertas),
    clases: abiertas.map((c) => ({ ...paraTodos(c), libres: Math.max(0, plazasDe(c, fijas) - apuntados(registros, c.id)) })),
    actualizado: new Date(ahora).toISOString(),
  };
}

const demasiadas = (lista, ahora) => new Set(lista.filter((r) => Date.parse(r.fecha) > ahora - HORA).map((r) => r.envio)).size >= MAX_POR_HORA && { status: 429, cuerpo: { error: 'Hay muchas solicitudes a la vez. Prueba dentro de un rato.' } };

// Alta completa con cualquier almacén { leer(): registros[], escribir(registros[]), fijas(): { grupo: personas }, clases(ahora, alMomento): clases[], horas(): peticiones[], guardarHoras(peticiones[]) }.
// `solicitud` es lo que se le pasa al entrenador (con contacto): se queda en el servidor, nunca va en la respuesta.
// `plaza` sí va: es la llave de su propia plaza.
export async function registrar(body, almacen, ahora = Date.now()) {
  const val = validar(body, { ahora, clases: body?.grupo ? await almacen.clases(ahora, true) : [] });
  if (!val.ok) return { status: 400, cuerpo: { error: val.error } };
  const existentes = await almacen.leer();
  const freno = demasiadas(existentes, ahora);
  if (freno) return freno;
  const nuevos = sinDuplicados(crearRegistros(val.valor, new Date(ahora)), existentes);
  if (!nuevos.length) return { status: 409, cuerpo: { codigo: 'repetida', error: 'Ya tengo tu solicitud para ese día y esa hora. No hace falta repetirla.' } };
  if (val.clase && apuntados(existentes, val.clase.id) >= plazasDe(val.clase, await almacen.fijas?.())) return { status: 409, cuerpo: { codigo: 'llena', error: 'Ese día se acaba de llenar. Elige otro.' } };
  const todos = [...existentes, ...nuevos];
  await almacen.escribir(todos);
  // El día en el que más cerca está de formarse el grupo.
  const [mejor] = nuevos.map((r) => ({ dia: r.dia, solicitudes: apuntados(todos, claveDe(r)) })).sort((a, b) => b.solicitudes - a.solicitudes);
  return { status: 201, cuerpo: { ok: true, registradas: nuevos.length, ...(val.clase ? { plaza: nuevos[0].envio } : { mejor }) }, solicitud: { ...val.valor, dias: nuevos.map((r) => r.dia), envio: nuevos[0].envio, fecha: nuevos[0].fecha, mejor } };
}

// OTRA HORA. Quien no encuentra hora para su sesión individual dice qué días y en qué parte del día puede.
// Va en su propia lista: no cuenta como gente que busca grupo. Si la misma persona vuelve a pedirla, vale lo último.
async function pedirHora(body, almacen, ahora = Date.now()) {
  const quien = validarPersona(body);
  if (!quien.ok) return { status: 400, cuerpo: { error: quien.error } };
  const dias = DIAS.filter((d) => Array.isArray(body.dias) && body.dias.includes(d));
  const partes = PARTES.map((p) => p.id).filter((p) => body.partes.includes(p));
  if (!dias.length || !partes.length) return { status: 400, cuerpo: { error: 'Dime qué días puedes y en qué parte del día.' } };
  const lista = await almacen.horas();
  const freno = demasiadas(lista, ahora);
  if (freno) return freno;
  const nota = texto(body.nota, 200);
  const nueva = { envio: crypto.randomUUID(), nombre: quien.nombre, contacto: quien.contacto, dias, partes, ...(nota ? { nota } : {}), fecha: new Date(ahora).toISOString() };
  await almacen.guardarHoras([...lista.filter((x) => idPersona(x.contacto) !== idPersona(nueva.contacto)), nueva]);
  return { status: 201, cuerpo: { ok: true }, solicitud: nueva };
}

// LA PLAZA DE CADA UNO. Al apuntarse, cada persona recibe la llave de su plaza (su `envio`, que nadie más conoce).
// Con ella la ve al volver a la web, cambia de día o la deja libre: no tiene que escribir a nadie para avisar.
const conPlaza = (r) => r.grupo && vale(r);
// A qué se apuntó, tal como era entonces. Lo de antes de este calendario no guardaba el sitio ni el día aparte.
export const comoEra = (r) => ({ fecha: r.fechaClase ?? r.empieza, hora: r.hora, fin: r.fin ?? horaFin(r.hora), ubicacion: r.ubicacion ?? zonaNombre(r.zona), mapa: r.mapa ?? `${zonaNombre(r.zona)}, Madrid` });
const pendiente = (r, clases, ahora) => { const c = clases.find((x) => x.id === claveDe(r)) ?? comoEra(r); return `${c.fecha}T${c.hora}` > relojMadrid(ahora); };
// Cada una con su día, su hora y su sitio de ahora. `anulada`: esa clase ya no está en el calendario. `antes`: el entrenador la ha cambiado después de que se apuntara.
export const misPlazas = (registros, llaves, clases = [], ahora = Date.now()) => registros.filter((r) => conPlaza(r) && llaves.includes(r.envio) && pendiente(r, clases, ahora)).map((r) => {
  const c = clases.find((x) => x.id === claveDe(r));
  const era = comoEra(r);
  if (!c) return { llave: r.envio, clase: { id: claveDe(r), grupo: r.grupo, ...era }, anulada: true };
  return { llave: r.envio, clase: paraTodos(c), ...(c.fecha !== era.fecha || c.hora !== era.hora ? { antes: { fecha: era.fecha, hora: era.hora } } : {}) };
});

export async function cambiarPlaza({ plaza, grupo, empieza }, almacen, ahora = Date.now()) {
  const [registros, clases] = await Promise.all([almacen.leer(), almacen.clases(ahora, true)]);
  const r = registros.find((x) => conPlaza(x) && x.envio === plaza);
  if (!r || !pendiente(r, clases, ahora)) return { status: 404, cuerpo: { codigo: 'sin-plaza', error: 'Esa plaza ya no está a tu nombre.' } };
  const resto = registros.filter((x) => x !== r);
  const tarde = !pendiente(r, clases, ahora + 24 * HORA); // para que el entrenador lo sepa
  if (!empieza) {
    await almacen.escribir(resto);
    return { status: 200, cuerpo: { ok: true }, solicitud: { ...r, dias: [r.dia], fecha: new Date(ahora).toISOString(), deja: true, tarde } };
  }
  // Cambio de día: se guarda todo de una vez, así que la plaza vieja solo se suelta si la nueva está libre.
  const nueva = await registrar({ nombre: r.nombre, contacto: r.contacto, consentimiento: true, grupo: grupo ?? r.grupo, empieza }, { ...almacen, leer: async () => resto, clases: async () => clases }, ahora);
  return nueva.solicitud ? { ...nueva, status: 200, solicitud: { ...nueva.solicitud, antes: comoEra(r), tarde } } : nueva;
}
// Lo que llega por POST: alguien nuevo, alguien que cambia la plaza que ya tiene, o alguien que no encuentra hora para su sesión individual.
export const atenderSolicitud = (body, almacen, ahora) => (typeof body?.plaza === 'string' ? cambiarPlaza : Array.isArray(body?.partes) ? pedirHora : registrar)(body, almacen, ahora);

// La clase en formato de calendario (.ics): quien se apunta la guarda en su móvil y no se le olvida.
// Con su llave, la cita lleva el enlace para cambiar de día o dejar la plaza libre.
export function calendario(id, { clases = [], llave = '', origen = 'https://strikingmotionlab.com', ahora = Date.now() } = {}) {
  const c = clases.find((x) => x.id === id && x.ubicacion);
  if (!c) return null;
  const utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const limpio = (t) => t.replace(/([,;\\])/g, '\\$1');
  const suya = /^[\w-]{8,60}$/.test(llave ?? '') ? `\\n\\n¿Te surge algo? Cambia de día o deja tu plaza libre aquí: ${origen}/?plaza=${encodeURIComponent(`${id}|${llave}`)}` : '';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Striking Motion Lab//Grupos//ES', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${id.replace('|', '-')}@strikingmotionlab.com`, `DTSTAMP:${utc(ahora)}`, `DTSTART:${utc(c.inicio)}`, `DTEND:${utc(c.acaba)}`,
    'SUMMARY:Entrenamiento en grupo · SML', `LOCATION:${limpio(c.mapa)}`, `DESCRIPTION:Ropa cómoda y agua. El material lo llevo yo.${suya}`, `URL:${comoLlegar(c.mapa)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT3H', `DESCRIPTION:Hoy entrenas a las ${c.hora}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '']
    .map((l) => l.replace(/(.{70})(?=.)/g, '$1\r\n ')).join('\r\n'); // las líneas largas se parten, como pide el formato
}
