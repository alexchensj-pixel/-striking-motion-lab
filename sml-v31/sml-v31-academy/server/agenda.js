// LOS GRUPOS SALEN DE GOOGLE CALENDAR.
// El entrenador tiene un calendario aparte, «Grupos SML». Lo que pone ahí (sitio, día, hora y repetición) es lo que ofrece la web;
// si mueve o borra una clase, la web cambia sola en unos minutos, y esas horas dejan de ofrecerse para las sesiones individuales.
// Es un calendario público: se lee por su dirección, sin ninguna clave. Por eso no lleva nombres de alumnos: quién se apunta se guarda aparte (gruposAlmacen.js).
// «N plazas» en el título o en la descripción cambia el tamaño del grupo; si no pone nada, son 4. El título no se enseña en la web.
import { createHash } from 'node:crypto';
import ICAL from 'ical.js';
import { barrioEn, sinTildes } from '../src/Data/Barrios.js';
import { CAPACIDAD, deMadrid, diaDe, DIAS, enLista, enPlural, fechaLarga, horaFin, mayuscula, relojMadrid, ZONAS } from '../src/Data/Grupos.js';

// La dirección del calendario «Grupos SML». Vacía: la web ofrece los grupos de RESPALDO.
export const CALENDARIO = '9e072880c27986dad4bb3327354100f61b86f8aa383bd92ad978766f275eef33@group.calendar.google.com';

// Lo que se ofrece si no hay calendario o si Google no responde y no queda ninguna copia.
export const RESPALDO = [
  { id: 'metro-domingo', zona: 'metropolitano', ubicacion: 'Estadio Metropolitano', mapa: 'Estadio Metropolitano, Madrid', dia: 'domingo', hora: '09:30' },
  { id: 'roma-sabado', zona: 'retiro', ubicacion: 'Parque de Roma · Sainz de Baranda', mapa: 'Parque de Roma, Madrid', dia: 'sabado', hora: '11:00' },
  { id: 'roma-domingo', zona: 'retiro', ubicacion: 'Parque de Roma · Sainz de Baranda', mapa: 'Parque de Roma, Madrid', dia: 'domingo', hora: '11:00' },
].map((g) => ({ ...g, fin: horaFin(g.hora), dias: mayuscula(enPlural(g.dia)), frecuencia: 1, capacidad: CAPACIDAD }));

// Grupos que la web ya ofrecía y que el entrenador todavía no tiene en su calendario. Siguen saliendo hasta que diga si continúan; si pone uno en ese distrito, manda el suyo.
const SIN_APUNTAR = ['roma-sabado', 'roma-domingo'];

const DIA = 24 * 36e5;
const VENTANA = 63 * DIA; // nueve semanas
const FRESCA = 3 * 60e3; // lo que el entrenador cambia en su calendario se ve en la web en unos minutos
const REINTENTO = 60e3; // si Google no responde, se vuelve a probar en un minuto y no en cada visita
const hoyEnMadrid = (ahora) => relojMadrid(ahora).slice(0, 10);
const enOrden = (clases) => clases.sort((a, b) => a.inicio - b.inicio);

export function deRespaldo(ahora = Date.now()) {
  const clases = [];
  const dia = new Date(`${hoyEnMadrid(ahora)}T12:00:00Z`);
  for (let i = 0; i * DIA < VENTANA; i += 1) {
    const f = dia.toISOString().slice(0, 10);
    RESPALDO.filter((g) => g.dia === diaDe(f)).forEach((g) => clases.push({ id: `${g.id}|${f}`, grupo: g, fecha: f, hora: g.hora, fin: g.fin, ubicacion: g.ubicacion, mapa: g.mapa, plazas: g.capacidad, inicio: deMadrid(`${f}T${g.hora}`), acaba: deMadrid(`${f}T${g.fin}`) }));
    dia.setUTCDate(dia.getUTCDate() + 1);
  }
  return enOrden(clases);
}

// EL SITIO, tal como lo escribe el entrenador: a mano («Estadio Metropolitano, Madrid») o eligiendo la dirección que le propone Google.
// Distrito de cada código postal de Madrid, del 28001 al 28055.
const POSTAL = 'salamanca chamartin chamberi centro arganzuela salamanca retiro moncloa retiro chamberi latina centro centro retiro chamberi chamartin ciudad-lineal puente-vallecas carabanchel tetuan villaverde metropolitano moncloa latina carabanchel usera ciudad-lineal salamanca fuencarral moratalaz villa-vallecas vicalvaro hortaleza fuencarral fuencarral chamartin metropolitano puente-vallecas tetuan moncloa usera barajas hortaleza latina arganzuela chamartin latina fuencarral fuencarral hortaleza villa-vallecas vicalvaro puente-vallecas carabanchel hortaleza'.split(' ');
const FUERA = / (alcobendas|san sebastian de los reyes|sanse|tres cantos|colmenar viejo|pozuelo|majadahonda|las rozas|boadilla|villaviciosa|alcorcon|mostoles|fuenlabrada|leganes|getafe|parla|pinto|valdemoro|rivas|arganda|coslada|san fernando de henares|torrejon|alcala de henares|paracuellos|algete|galapagar|torrelodones|villalba) /;
const nombrado = (texto) => {
  const frase = ` ${sinTildes(texto)} `;
  if (FUERA.test(frase)) return null;
  return barrioEn(texto) ?? (/ metropolitano /.test(frase) ? { nombre: 'Estadio Metropolitano', zona: 'metropolitano' } : null);
};
export function sitioDe(lugar, titulo) {
  const mapa = String(lugar ?? '').replace(/\s+/g, ' ').trim();
  const trozos = mapa.split(',').map((t) => t.trim()).filter((t) => t && !/^(madrid|españa|spain)$/i.test(t));
  const ubicacion = (/^(\d+\w?|s\/?n)$/i.test(trozos[1] ?? '') ? trozos.slice(0, 2).join(', ') : trozos[0] ?? '').slice(0, 80);
  const enTitulo = nombrado(titulo);
  if (!ubicacion) return enTitulo ? { ubicacion: enTitulo.nombre, mapa: `${enTitulo.nombre}, Madrid`, zona: enTitulo.zona } : { ubicacion: '', mapa: '', zona: '' };
  const distrito = ZONAS.find((z) => trozos.some((t) => sinTildes(t) === sinTildes(z.nombre)))?.id;
  const cp = Number(/\b28(\d{3})\b/.exec(mapa)?.[1]);
  const zona = distrito ?? (cp ? POSTAL[cp - 1] ?? '' : (nombrado(mapa) ?? (FUERA.test(` ${sinTildes(mapa)} `) ? null : enTitulo))?.zona ?? '');
  return { ubicacion, mapa, zona };
}

const plazasEn = (evento) => { const n = Number(/(\d{1,2})\s*plazas?\b/i.exec(`${evento.summary ?? ''} ${evento.description ?? ''}`)?.[1] ?? NaN); return Number.isInteger(n) && n <= 20 ? n : null; };
// Las horas de Google traen su zona horaria. Si alguna viene sin ella, es la hora de Madrid.
const instante = (t) => (t.zone?.tzid === 'floating' ? deMadrid(t.toString().slice(0, 16)) : t.toJSDate().getTime());
const enReloj = (ms) => { const t = relojMadrid(ms); return [t.slice(0, 10), t.slice(11)]; };
// El mismo grupo aunque el entrenador cambie «este evento y los siguientes»: Google le pone al nuevo el mismo nombre con una coletilla.
const idGrupo = (uid) => `g${createHash('sha1').update(String(uid).replace(/_R\d{8}(T\d{6}Z?)?(?=@|$)/, '')).digest('hex').slice(0, 10)}`;

// El texto del calendario (.ics) → sus clases de las próximas semanas. La llave de cada clase es el día que le toca: si se mueve a otro, quien estaba apuntado sigue en ella.
export function clasesDeIcs(ics, ahora = Date.now()) {
  const raiz = new ICAL.Component(ICAL.parse(ics));
  if (raiz.name !== 'vcalendar') throw new Error('no es un calendario');
  const eventos = raiz.getAllSubcomponents('vevent');
  const uid = (c) => c.getFirstPropertyValue('uid');
  const suelto = (c) => c.hasProperty('recurrence-id'); // una clase cambiada solo ese día
  const desde = deMadrid(`${hoyEnMadrid(ahora)}T00:00`);
  const hasta = ahora + VENTANA;
  const clases = [];

  for (const c of eventos) {
    if (suelto(c) && eventos.some((x) => !suelto(x) && uid(x) === uid(c))) continue; // va con su serie
    const serie = new ICAL.Event(c, { exceptions: suelto(c) ? undefined : eventos.filter((x) => suelto(x) && uid(x) === uid(c)) });
    if (!serie.startDate || serie.startDate.isDate) continue; // los avisos de todo el día no son clases
    const cada = serie.isRecurring() ? serie.iterator() : null;
    const suyas = [];
    for (let t = cada ? cada.next() : serie.startDate, n = 0; t && n < 5000; t = cada?.next(), n += 1) {
      const { item, startDate, endDate } = cada ? serie.getOccurrenceDetails(t) : { item: serie, startDate: serie.startDate, endDate: serie.endDate };
      const toca = instante(suelto(c) ? serie.recurrenceId : t);
      const inicio = instante(startDate);
      if (toca > hasta + 31 * DIA) break;
      if (inicio >= desde && inicio <= hasta && item.component.getFirstPropertyValue('status') !== 'CANCELLED') suyas.push({ item, toca, inicio, acaba: instante(endDate), movida: item !== serie });
    }
    if (!suyas.length) continue;

    const id = idGrupo(uid(c));
    const [primera] = suyas;
    const normal = suyas.find((x) => !x.movida) ?? primera;
    const sitio = sitioDe(serie.location, serie.summary);
    const dias = DIAS.map(([d]) => d).filter((d) => suyas.some((x) => (!x.movida || x === normal) && diaDe(enReloj(x.inicio)[0]) === d));
    const [, hora] = enReloj(normal.inicio);
    const regla = c.getFirstPropertyValue('rrule');
    const grupo = {
      id, ...sitio, dia: dias[0], hora, fin: enReloj(normal.acaba)[1], frecuencia: Math.min(3, dias.length), capacidad: plazasEn(serie) ?? CAPACIDAD,
      dias: mayuscula(!cada ? fechaLarga(enReloj(primera.inicio)[0]) : `${regla?.interval > 1 || regla?.freq === 'MONTHLY' ? 'algunos ' : ''}${enLista(dias.map(enPlural))}`),
    };
    suyas.forEach(({ item, toca, inicio, acaba, movida }) => {
      const [fecha, suHora] = enReloj(inicio);
      const { ubicacion, mapa } = movida && item.location ? sitioDe(item.location, item.summary) : sitio;
      clases.push({ id: `${id}|${enReloj(toca)[0]}`, grupo, fecha, hora: suHora, fin: enReloj(acaba)[1], ubicacion, mapa, plazas: (movida ? plazasEn(item) : null) ?? grupo.capacidad, inicio, acaba });
    });
  }
  return enOrden(clases);
}

const direccion = (id) => `https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`;

// Las clases de los grupos. `copia` es donde se guarda lo último que se leyó ({ leer, guardar }): si Google falla, la web sigue con ello.
export async function leerAgenda(copia, { ahora = Date.now(), fresca = FRESCA, id = CALENDARIO, pedir = fetch, sinApuntar = SIN_APUNTAR } = {}) {
  if (!id) return deRespaldo(ahora);
  const antes = await copia.leer().catch(() => null);
  let clases = antes?.clases;
  if (!antes || ahora - antes.leida >= fresca) {
    try {
      const r = await pedir(direccion(id), { signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw Object.assign(new Error('calendario'), { code: `HTTP ${r.status}` });
      clases = clasesDeIcs(await r.text(), ahora);
      await copia.guardar({ leida: ahora, clases }).catch(() => {});
    } catch (error) {
      console.error('grupos: no se ha podido leer el calendario de Google', error?.code || error?.name || 'desconocido');
      await copia.guardar({ leida: ahora - FRESCA + REINTENTO, clases: clases ?? null }).catch(() => {});
    }
  }
  if (!clases) return deRespaldo(ahora);
  const suyas = clases.filter((c) => c.fecha >= hoyEnMadrid(ahora));
  return enOrden([...suyas, ...deRespaldo(ahora).filter((c) => sinApuntar.includes(c.grupo.id) && !suyas.some((x) => x.grupo.zona === c.grupo.zona))]);
}

// Enlace que abre Google Calendar con el grupo ya escrito: día, hora, sitio y repetición. El entrenador solo le da a guardar.
export function abrirEnGoogle({ dia, hora, sitio, zona }, ahora = Date.now(), id = CALENDARIO) {
  const d = new Date(`${hoyEnMadrid(ahora)}T12:00:00Z`);
  do d.setUTCDate(d.getUTCDate() + 1); while (diaDe(d.toISOString().slice(0, 10)) !== dia);
  const f = d.toISOString().slice(0, 10).replaceAll('-', '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: 'Grupo', dates: `${f}T${hora.replace(':', '')}00/${f}T${horaFin(hora).replace(':', '')}00`, ctz: 'Europe/Madrid', recur: 'RRULE:FREQ=WEEKLY', location: [sitio, zona, 'Madrid'].filter(Boolean).join(', '), details: `${CAPACIDAD} plazas`, ...(id ? { src: id } : {}) });
  return `https://calendar.google.com/calendar/render?${q}`;
}
