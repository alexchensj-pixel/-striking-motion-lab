// NÚCLEO DE GRUPOS — lógica única, sin red, compartida por la función de Netlify y por el servidor de desarrollo.
// Dos altas distintas: apuntarse a un grupo abierto (grupo + día en que empieza) o dejar disponibilidad en una zona (barrio + días + hora + frecuencia).
// No hay datos de ejemplo aquí: sin solicitudes guardadas, la demanda es vacía.
// Privacidad: `agregar()` es lo ÚNICO que sale hacia el público. Nunca incluye nombre ni contacto.
import { comoLlegar, grupoActivo, GRUPOS_ACTIVOS, proximasClases, relojMadrid } from '../src/Data/Grupos.js';

export const CAPACIDAD = 4;
export const ZONAS = ['villaverde','villa-vallecas','carabanchel','usera','puente-vallecas','latina','arganzuela','vicalvaro','moratalaz','retiro','centro','ciudad-lineal','metropolitano','moncloa','salamanca','chamberi','chamartin','tetuan','barajas','hortaleza','fuencarral','parque-roma'];
export const DIAS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
export const HORAS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`); // 07:00 – 21:00
export const FRECUENCIAS = [1, 2, 3];
const HORA = 36e5;
const MAX_POR_HORA = 30; // freno por si un robot se cuela: el CRM no se llena de solicitudes falsas

// Clave de compatibilidad: barrio + día + franja horaria + frecuencia. En un grupo abierto: grupo + día en que empieza.
export const claveDe = (c) => (c.grupo ? [c.grupo, c.empieza] : [c.zona, c.dia, c.hora, c.frecuencia]).join('|');

// Solo para no repetir a la misma persona; nunca se expone. «+34 600 00 00 00» y «600000000» son el mismo teléfono.
export const idPersona = (contacto) => { const c = String(contacto ?? '').trim().toLowerCase(); return c.includes('@') ? c : c.replace(/\D/g, '').slice(-9); };
const texto = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function validar(body, ahora = Date.now()) {
  const e = (m) => ({ ok: false, error: m });
  if (!body || typeof body !== 'object') return e('Solicitud no válida.');
  if (body.web) return e('Solicitud no válida.'); // honeypot
  const nombre = texto(body.nombre, 80);
  const contacto = texto(body.contacto, 120);
  if (nombre.length < 2) return e('Indica tu nombre.');
  const esMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto);
  const esTel = /^\+?[\d\s().-]{9,20}$/.test(contacto) && contacto.replace(/\D/g, '').length >= 9;
  if (!esMail && !esTel) return e('Indica un teléfono o un email válido.');
  if (body.consentimiento !== true) return e('Necesitamos tu consentimiento para contactarte.');
  if (body.grupo) {
    const g = grupoActivo(body.grupo);
    if (!g) return e('Ese grupo ya no está abierto. Elige otro.');
    // Un poco de manga ancha: la página puede llevar un rato abierta.
    if (!proximasClases([g], 8, ahora - 3 * HORA).some((c) => c.fecha === body.empieza)) return e('Ese día ya no se puede elegir. Elige otro.');
    return { ok: true, valor: { nombre, contacto, zona: g.zona, dias: [g.dia], hora: g.hora, frecuencia: g.frecuencia, grupo: g.id, empieza: body.empieza } };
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

// Plazas que la web ofrece cada día: las del grupo menos la gente que ya viene cada semana. `fijas` la pone el entrenador en su panel.
export const plazasDe = (g, fijas) => Math.max(0, g.capacidad - (fijas?.[g.id] ?? g.ocupadas));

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
const cuenta = (registros, r) => registros.filter((x) => vale(x) && claveDe(x) === claveDe(r)).length;

// AGREGACIÓN PÚBLICA. `confirmados` = claves que SML ha validado (no se deduce del contador: 4/4 ≠ confirmado).
// `llenas`: próximas clases de los grupos abiertos sin plazas («metro-sabado|2027-01-02»). Los apuntados a un grupo abierto no cuentan como demanda.
export function agregar(registros, { confirmados = [], fijas = {}, ahora = Date.now() } = {}) {
  const conf = new Set(confirmados);
  const mapa = new Map();
  for (const r of registros.filter((x) => vale(x) && !x.grupo)) {
    const k = claveDe(r);
    const g = mapa.get(k) ?? { zona: r.zona, dia: r.dia, hora: r.hora, frecuencia: r.frecuencia, solicitudes: 0 };
    g.solicitudes += 1;
    mapa.set(k, g);
  }
  const combinaciones = [...mapa.entries()].map(([k, g]) => ({
    ...g,
    capacidad: CAPACIDAD,
    estado: conf.has(k) ? 'confirmado' : g.solicitudes >= CAPACIDAD ? 'completo' : 'abierto', // completo = 4/4 solicitudes, pendiente de SML
  }));
  combinaciones.sort((a, b) => b.solicitudes - a.solicitudes || DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || a.hora.localeCompare(b.hora));
  const abiertos = GRUPOS_ACTIVOS.filter((g) => g.estado === 'abierto');
  const llenas = proximasClases(abiertos, abiertos.length * 8, ahora).filter((c) => cuenta(registros, { grupo: c.grupo.id, empieza: c.fecha }) >= plazasDe(c.grupo, fijas)).map((c) => c.id);
  return { combinaciones, llenas, actualizado: new Date(ahora).toISOString() };
}

// Alta completa con cualquier almacén { leer(): registros[], escribir(registros[]), fijas(): { grupo: personas } }.
// `solicitud` es lo que se le pasa al entrenador (con contacto): se queda en el servidor, nunca va en la respuesta.
// `plaza` sí va: es la llave de su propia plaza.
export async function registrar(body, almacen, ahora = Date.now()) {
  const val = validar(body, ahora);
  if (!val.ok) return { status: 400, cuerpo: { error: val.error } };
  const existentes = await almacen.leer();
  if (new Set(existentes.filter((r) => Date.parse(r.fecha) > ahora - HORA).map((r) => r.envio)).size >= MAX_POR_HORA) return { status: 429, cuerpo: { error: 'Hay muchas solicitudes a la vez. Prueba dentro de un rato.' } };
  const nuevos = sinDuplicados(crearRegistros(val.valor, new Date(ahora)), existentes);
  if (!nuevos.length) return { status: 409, cuerpo: { codigo: 'repetida', error: 'Ya tengo tu solicitud para ese día y esa hora. No hace falta repetirla.' } };
  const g = val.valor.grupo && grupoActivo(val.valor.grupo);
  if (g && cuenta(existentes, nuevos[0]) >= plazasDe(g, await almacen.fijas?.())) return { status: 409, cuerpo: { codigo: 'llena', error: 'Ese día se acaba de llenar. Elige otro.' } };
  const todos = [...existentes, ...nuevos];
  await almacen.escribir(todos);
  // El día en el que más cerca está de formarse el grupo.
  const [mejor] = nuevos.map((r) => ({ dia: r.dia, solicitudes: cuenta(todos, r) })).sort((a, b) => b.solicitudes - a.solicitudes);
  return { status: 201, cuerpo: { ok: true, registradas: nuevos.length, ...(g ? { plaza: nuevos[0].envio } : { mejor }) }, solicitud: { ...val.valor, dias: nuevos.map((r) => r.dia), envio: nuevos[0].envio, fecha: nuevos[0].fecha, mejor } };
}

// LA PLAZA DE CADA UNO. Al apuntarse, cada persona recibe la llave de su plaza (su `envio`, que nadie más conoce).
// Con ella la ve al volver a la web, cambia de día o la deja libre: no tiene que escribir a nadie para avisar.
const conPlaza = (r) => r.grupo && vale(r);
export const misPlazas = (registros, llaves) => registros.filter((r) => conPlaza(r) && llaves.includes(r.envio)).map((r) => r.envio);

export async function cambiarPlaza({ plaza, grupo, empieza }, almacen, ahora = Date.now()) {
  const registros = await almacen.leer();
  const r = registros.find((x) => conPlaza(x) && x.envio === plaza);
  if (!r || `${r.empieza}T${r.hora}` <= relojMadrid(ahora)) return { status: 404, cuerpo: { codigo: 'sin-plaza', error: 'Esa plaza ya no está a tu nombre.' } };
  const resto = registros.filter((x) => x !== r);
  const tarde = `${r.empieza}T${r.hora}` < relojMadrid(ahora + 24 * HORA); // para que el entrenador lo sepa
  if (!empieza) {
    await almacen.escribir(resto);
    return { status: 200, cuerpo: { ok: true }, solicitud: { ...r, dias: [r.dia], fecha: new Date(ahora).toISOString(), deja: true, tarde } };
  }
  // Cambio de día: se guarda todo de una vez, así que la plaza vieja solo se suelta si la nueva está libre.
  const nueva = await registrar({ nombre: r.nombre, contacto: r.contacto, consentimiento: true, grupo: grupo ?? r.grupo, empieza }, { ...almacen, leer: async () => resto }, ahora);
  return nueva.solicitud ? { ...nueva, status: 200, solicitud: { ...nueva.solicitud, antes: { grupo: r.grupo, empieza: r.empieza }, tarde } } : nueva;
}
// Lo que llega por POST: alguien nuevo, o alguien que cambia la plaza que ya tiene.
export const atenderSolicitud = (body, almacen, ahora) => (typeof body?.plaza === 'string' ? cambiarPlaza : registrar)(body, almacen, ahora);

// La clase en formato de calendario (.ics): quien se apunta la guarda en su móvil y no se le olvida.
// Con su llave, la cita lleva el enlace para cambiar de día o dejar la plaza libre.
export function calendario(clase, { llave = '', origen = 'https://strikingmotionlab.com', ahora = Date.now() } = {}) {
  const [id, dia, ...sobra] = String(clase ?? '').split('|');
  const g = grupoActivo(id);
  if (!g || sobra.length || !/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '')) return null;
  const local = `${dia}T${g.hora}`;
  const inicio = [1, 2].map((h) => Date.parse(`${local}:00Z`) - h * HORA).find((ms) => Number.isFinite(ms) && relojMadrid(ms) === local); // invierno o verano
  if (!inicio) return null;
  const utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const limpio = (t) => t.replace(/([,;\\])/g, '\\$1');
  const suya = /^[\w-]{8,60}$/.test(llave ?? '') ? `\\n\\n¿Te surge algo? Cambia de día o deja tu plaza libre aquí: ${origen}/?plaza=${encodeURIComponent(`${clase}|${llave}`)}` : '';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Striking Motion Lab//Grupos//ES', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${g.id}-${dia}@strikingmotionlab.com`, `DTSTAMP:${utc(ahora)}`, `DTSTART:${utc(inicio)}`, `DTEND:${utc(inicio + HORA)}`,
    'SUMMARY:Entrenamiento en grupo · SML', `LOCATION:${limpio(g.mapa)}`, `DESCRIPTION:Ropa cómoda y agua. El material lo llevo yo.${suya}`, `URL:${comoLlegar(g)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT3H', `DESCRIPTION:Hoy entrenas a las ${g.hora}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '']
    .map((l) => l.replace(/(.{70})(?=.)/g, '$1\r\n ')).join('\r\n'); // las líneas largas se parten, como pide el formato
}
