// Solo para las pruebas: un calendario como lo escribe Google (server/agenda.test.mjs y server/grupos.test.mjs).
const ZONA = ['BEGIN:VTIMEZONE', 'TZID:Europe/Madrid', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
const limpio = (t) => t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
const local = (t) => `;TZID=Europe/Madrid:${t.replace(/[-:]/g, '')}00`; // '2027-01-02T10:00'

// { uid, empieza, acaba, regla, quita, cambia, sitio, titulo, detalle, estado, lineas }
export const evento = ({ uid, empieza, acaba, regla, quita, cambia, sitio, titulo = 'Grupo', detalle, estado = 'CONFIRMED', lineas = [] }) => ['BEGIN:VEVENT',
  `DTSTART${local(empieza)}`, `DTEND${local(acaba)}`, regla && `RRULE:${regla}`, quita && `EXDATE${local(quita)}`, cambia && `RECURRENCE-ID${local(cambia)}`,
  `UID:${uid}@google.com`, 'DTSTAMP:20261228T090000Z', detalle && `DESCRIPTION:${limpio(detalle)}`, sitio && `LOCATION:${limpio(sitio)}`, `STATUS:${estado}`, `SUMMARY:${limpio(titulo)}`, ...lineas, 'END:VEVENT'].filter(Boolean);

export const calendarioIcs = (...eventos) => ['BEGIN:VCALENDAR', 'PRODID:-//Google Inc//Google Calendar 70.9054//EN', 'VERSION:2.0', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Grupos SML', 'X-WR-TIMEZONE:Europe/Madrid', ...ZONA, ...eventos.flat(), 'END:VCALENDAR', '']
  .map((l) => l.replace(/(.{74})(?=.)/g, '$1\r\n ')).join('\r\n');
