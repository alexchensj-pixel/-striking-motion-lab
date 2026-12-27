// NÚCLEO DE GRUPOS — lógica única, sin red, compartida por la función de Netlify y por el servidor de desarrollo.
// Dos altas distintas: apuntarse a un grupo abierto (grupo + día en que empieza) o dejar disponibilidad en una zona (barrio + días + hora + frecuencia).
// No hay datos de ejemplo aquí: sin solicitudes guardadas, la demanda es vacía.
// Privacidad: `agregar()` es lo ÚNICO que sale hacia el público. Nunca incluye nombre ni contacto.
import { comoLlegar, diaNombre, fechaLarga, frecuenciaNombre, grupoActivo, horaFin, proximasClases, relojMadrid, zonaNombre } from '../src/Data/Grupos.js';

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

// Una solicitud (envío) puede cubrir varios días: genera un registro por combinación, todos con el mismo `envio`.
// Estado del registro: 'pendiente' (recibida, sin validar por SML).
export function crearRegistros({ dias, ...v }, ahora = new Date()) {
  const envio = `${ahora.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return dias.map((dia) => ({ envio, persona: idPersona(v.contacto), ...v, dia, fecha: ahora.toISOString(), estado: 'pendiente' }));
}

// Devuelve solo los registros que NO duplican a la misma persona en la misma combinación.
const vale = (r) => r.estado !== 'descartada';
export const sinDuplicados = (nuevos, existentes) => {
  const vistos = new Set(existentes.filter(vale).map((r) => `${claveDe(r)}#${idPersona(r.contacto)}`));
  return nuevos.filter((r) => !vistos.has(`${claveDe(r)}#${r.persona}`));
};
const cuenta = (registros, r) => registros.filter((x) => vale(x) && claveDe(x) === claveDe(r)).length;

// AGREGACIÓN PÚBLICA. `confirmados` = claves que SML ha validado (no se deduce del contador: 4/4 ≠ confirmado).
// `llenas`: clases de grupos abiertos sin plazas («metro-sabado|2027-01-02»). Los apuntados a un grupo abierto no cuentan como demanda.
export function agregar(registros, confirmados = []) {
  const conf = new Set(confirmados);
  const mapa = new Map();
  const llenas = new Set();
  for (const r of registros.filter(vale)) {
    const k = claveDe(r);
    if (r.grupo) { const g = grupoActivo(r.grupo); if (g && cuenta(registros, r) >= g.capacidad - g.ocupadas) llenas.add(k); continue; }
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
  return { combinaciones, llenas: [...llenas], actualizado: new Date().toISOString() };
}

// Alta completa con cualquier almacén { leer(): registros[], escribir(registros[]) }.
// `solicitud` es lo que se le pasa al entrenador (con contacto): se queda en el servidor, nunca va en la respuesta.
export async function registrar(body, almacen, ahora = Date.now()) {
  const val = validar(body, ahora);
  if (!val.ok) return { status: 400, cuerpo: { error: val.error } };
  const existentes = await almacen.leer();
  if (new Set(existentes.filter((r) => Date.parse(r.fecha) > ahora - HORA).map((r) => r.envio)).size >= MAX_POR_HORA) return { status: 429, cuerpo: { error: 'Hay muchas solicitudes a la vez. Prueba dentro de un rato.' } };
  const nuevos = sinDuplicados(crearRegistros(val.valor, new Date(ahora)), existentes);
  if (!nuevos.length) return { status: 409, cuerpo: { codigo: 'repetida', error: 'Ya tengo tu solicitud para ese día y esa hora. No hace falta repetirla.' } };
  const g = val.valor.grupo && grupoActivo(val.valor.grupo);
  if (g && cuenta(existentes, nuevos[0]) >= g.capacidad - g.ocupadas) return { status: 409, cuerpo: { codigo: 'llena', error: 'Ese día se acaba de llenar. Elige otro.' } };
  const todos = [...existentes, ...nuevos];
  await almacen.escribir(todos);
  // El día en el que más cerca está de formarse el grupo.
  const [mejor] = nuevos.map((r) => ({ dia: r.dia, solicitudes: cuenta(todos, r) })).sort((a, b) => b.solicitudes - a.solicitudes);
  return { status: 201, cuerpo: { ok: true, registradas: nuevos.length, ...(g ? {} : { mejor }) }, solicitud: { ...val.valor, dias: nuevos.map((r) => r.dia), envio: nuevos[0].envio, fecha: nuevos[0].fecha, mejor } };
}

// PARA EL ENTRENADOR: quién empieza cada día y quién busca grupo en cada barrio. Lleva contactos: solo sale por su panel privado.
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export function paraEntrenador(registros, ahora = Date.now()) {
  const hoy = relojMadrid(ahora).slice(0, 10);
  const envios = new Map(); // un envío = una persona, aunque haya marcado varios días
  registros.filter(vale).forEach((r) => { const e = envios.get(r.envio) ?? { ...r, dias: [] }; e.dias.push(r.dia); envios.set(r.envio, e); });
  const juntar = (lista, clave) => [...lista.reduce((m, e) => m.set(clave(e), [...(m.get(clave(e)) ?? []), e]), new Map()).entries()];
  const persona = (e, pide) => ({ envio: e.envio, nombre: e.nombre, contacto: e.contacto, ...(pide ? { pide } : {}) });
  const todos = [...envios.values()];
  return {
    clases: juntar(todos.filter((e) => e.grupo && e.empieza >= hoy), claveDe).map(([id, gente]) => {
      const [{ grupo, empieza, hora, zona }] = gente;
      const g = grupoActivo(grupo);
      return { id, orden: `${empieza}T${hora}`, titulo: `${mayuscula(fechaLarga(empieza))}, de ${hora} a ${horaFin(hora)}`, detalle: `${g?.ubicacion ?? zonaNombre(zona)} · ${gente.length} de ${g ? g.capacidad - g.ocupadas : CAPACIDAD} plazas`, personas: gente.map((e) => persona(e)) };
    }).sort((a, b) => a.orden.localeCompare(b.orden)),
    zonas: juntar(todos.filter((e) => !e.grupo), (e) => e.zona).map(([zona, gente]) => ({
      id: zona, titulo: `Buscan grupo en ${zonaNombre(zona)}`, detalle: `${gente.length} ${gente.length === 1 ? 'persona' : 'personas'}`,
      personas: gente.map((e) => persona(e, [`${mayuscula(new Intl.ListFormat('es').format(e.dias.map((d) => diaNombre(d).toLowerCase())))} a las ${e.hora}`, frecuenciaNombre(e.frecuencia), e.sitio].filter(Boolean).join(' · '))),
    })).sort((a, b) => b.personas.length - a.personas.length),
  };
}
// Quita a esa persona y libera su plaza (o su solicitud). null si ya no estaba.
export const quitar = (registros, envio) => (envio && registros.some((r) => r.envio === envio) ? registros.filter((r) => r.envio !== envio) : null);

// La clase en formato de calendario (.ics): quien se apunta la guarda en su móvil y no se le olvida.
export function calendario(clase, ahora = Date.now()) {
  const [id, dia, ...sobra] = String(clase ?? '').split('|');
  const g = grupoActivo(id);
  if (!g || sobra.length || !/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '')) return null;
  const local = `${dia}T${g.hora}`;
  const inicio = [1, 2].map((h) => Date.parse(`${local}:00Z`) - h * HORA).find((ms) => Number.isFinite(ms) && relojMadrid(ms) === local); // invierno o verano
  if (!inicio) return null;
  const utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const limpio = (t) => t.replace(/([,;\\])/g, '\\$1');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Striking Motion Lab//Grupos//ES', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${g.id}-${dia}@strikingmotionlab.com`, `DTSTAMP:${utc(ahora)}`, `DTSTART:${utc(inicio)}`, `DTEND:${utc(inicio + HORA)}`,
    'SUMMARY:Entrenamiento en grupo · SML', `LOCATION:${limpio(g.mapa)}`, 'DESCRIPTION:Ropa cómoda y agua. El material lo llevo yo.', `URL:${comoLlegar(g)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT3H', `DESCRIPTION:Hoy entrenas a las ${g.hora}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '']
    .map((l) => l.replace(/(.{70})(?=.)/g, '$1\r\n ')).join('\r\n'); // las líneas largas se parten, como pide el formato
}
