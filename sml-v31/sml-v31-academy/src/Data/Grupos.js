// GRUPALES · buscador de grupos. Etiquetas y geometría del mapa. NO contiene demanda: la demanda solo viene de la API (gruposApi.js).
// Las claves (zonas, días, horas, frecuencias) coinciden con server/demand.js. Los grupos abiertos tampoco están aquí: salen de Google Calendar.
export const grupos = {
  titulo: 'GRUPO REDUCIDO',
  linea: 'Hasta 4 personas · grupos compatibles',
  texto: 'Los grupos se forman por zona, disponibilidad y frecuencia.',
  intro: 'Elige tu barrio. Si ya hay grupo, te apuntas aquí mismo. Si no, me dices cuándo puedes: con 3 personas lo abro y te aviso yo.',
  cta: 'CONSULTAR DISPONIBILIDAD',
  verPlanes: 'Ver precios',
  cargando: 'Consultando los horarios…',
  sinHorarios: 'No se han podido cargar los horarios.',
  sinAbiertos: 'Ahora mismo no hay ningún grupo abierto. Elige tu barrio aquí debajo: con 3 personas lo abro.',
  listaK: 'Grupos que se están formando',
  activosK: 'Grupo abierto',
  mapaK: 'Elige tu barrio',
  mapaAyuda: 'El punto naranja marca los barrios con un grupo ya abierto.',
  buscar: 'Escribe tu barrio: Malasaña, Las Tablas…',
  sinBarrio: 'No lo encuentro. Elige en el mapa el distrito que te pille más cerca.',
  individualT: '¿Prefieres no esperar?',
  individual: 'Una sesión individual, en tu barrio, el día y a la hora que elijas: 35 €.',
  individualCta: 'Ver horas libres',
  vacioZona: 'Todavía no hay grupo en esta zona. Dime cuándo puedes: con 3 personas lo abro y te aviso yo.',
  noHorarioT: '¿No encuentras tu horario?',
  noHorario: 'Dime tu barrio, qué días puedes y a qué hora. Con 3 personas que coincidan abro el grupo y te aviso yo, con el día y el sitio.',
  proponer: 'Proponer mi disponibilidad',
  unirme: 'Unirme a este grupo',
  apuntarme: 'Apuntarme',
  espera: 'Apuntarme en lista de espera',
  diaK: '¿Qué día empiezas?',
  precio: 'Son 15 € la clase. Ahora no pagas nada. Si después coges el mes, tu primera clase ya cuenta y pagas solo la diferencia.',
  material: 'Trae ropa cómoda y agua. El material lo llevo yo.',
  sinDias: 'Ahora mismo no quedan plazas en los próximos días. Elige otro grupo o dime cuándo puedes.',
  privacidad: 'Tus datos son privados: nunca aparecen en el mapa. Solo los usa SML para contactarte.',
  consent: 'Acepto que SML use mis datos para contactarme sobre este grupo. Más información en la',
  consentEnlace: 'Política de Privacidad',
  consentError: 'Necesitamos tu consentimiento para contactarte. Marca la casilla para continuar.',
  errorCarga: 'Ahora mismo no puedo ver quién más busca grupo en tu zona.',
  reintentar: 'Reintentar',
};

export const ZONAS = [
  { id: 'villaverde', nombre: 'Villaverde' },
  { id: 'villa-vallecas', nombre: 'Villa de Vallecas' },
  { id: 'carabanchel', nombre: 'Carabanchel' },
  { id: 'usera', nombre: 'Usera' },
  { id: 'puente-vallecas', nombre: 'Puente de Vallecas' },
  { id: 'latina', nombre: 'Latina' },
  { id: 'arganzuela', nombre: 'Arganzuela' },
  { id: 'vicalvaro', nombre: 'Vicálvaro' },
  { id: 'moratalaz', nombre: 'Moratalaz' },
  { id: 'retiro', nombre: 'Retiro' },
  { id: 'centro', nombre: 'Centro' },
  { id: 'ciudad-lineal', nombre: 'Ciudad Lineal' },
  { id: 'metropolitano', nombre: 'San Blas-Canillejas' },
  { id: 'moncloa', nombre: 'Moncloa-Aravaca' },
  { id: 'salamanca', nombre: 'Salamanca' },
  { id: 'chamberi', nombre: 'Chamberí' },
  { id: 'chamartin', nombre: 'Chamartín' },
  { id: 'tetuan', nombre: 'Tetuán' },
  { id: 'barajas', nombre: 'Barajas' },
  { id: 'hortaleza', nombre: 'Hortaleza' },
  { id: 'fuencarral', nombre: 'Fuencarral-El Pardo' },
];
export const zonaNombre = (id) => ZONAS.find((z) => z.id === id)?.nombre ?? id;

export const DIAS = [
  ['lunes', 'Lunes', 'L'], ['martes', 'Martes', 'M'], ['miercoles', 'Miércoles', 'X'], ['jueves', 'Jueves', 'J'],
  ['viernes', 'Viernes', 'V'], ['sabado', 'Sábado', 'S'], ['domingo', 'Domingo', 'D'],
];
export const diaNombre = (id) => DIAS.find((d) => d[0] === id)?.[1] ?? id;
export const HORAS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`);
export const FRECUENCIAS = [[1, '1 día/semana'], [2, '2 días/semana'], [3, '3 días/semana']];
export const frecuenciaNombre = (n) => `${n} ${n === 1 ? 'día' : 'días'}/semana`;

// Un grupo son 4 personas como mucho, y con 3 ya se abre: así nadie espera de más y a cada clase no le falta gente.
export const CAPACIDAD = 4;
export const ABRE = 3;
export const enPlural = (dia) => `${diaNombre(dia).toLowerCase()}${/o$/.test(dia) ? 's' : ''}`; // «sábados», «lunes»
export const enLista = (cosas) => new Intl.ListFormat('es').format(cosas);
export const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const comoLlegar = (mapa) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapa)}`;

// Los grupos abiertos y sus clases los pone el entrenador en su calendario de Google (server/agenda.js) y llegan por la API (gruposApi.js).
// Una clase: { id, grupo, fecha, hora, fin, ubicacion, mapa, libres }. En `grupo` va lo de siempre; en la clase, lo de ese día, por si lo ha movido.
// Aquí, juntas por sitio, que es como se leen en la tarjeta: «Sábados y domingos · 11:00».
const orden = (g) => DIAS.findIndex(([id]) => id === g.dia);
export function porSitio(clases) {
  const sitios = new Map();
  clases.forEach((c) => {
    const s = sitios.get(c.grupo.ubicacion) ?? { ubicacion: c.grupo.ubicacion, zona: c.grupo.zona, clases: [], grupos: [] };
    s.clases.push(c);
    if (!s.grupos.some((g) => g.id === c.grupo.id)) s.grupos.push(c.grupo);
    sitios.set(s.ubicacion, s);
  });
  return [...sitios.values()].map((s) => {
    const porHora = new Map();
    [...s.grupos].sort((a, b) => orden(a) - orden(b)).forEach((g) => porHora.set(g.hora, [...(porHora.get(g.hora) ?? []), g.dias]));
    const cuando = [...porHora].map(([hora, dias]) => [mayuscula(enLista(dias.map((d) => d.toLowerCase()))), hora]);
    return { ...s, cuando: cuando.map((x) => x.join(cuando.length > 1 ? ' ' : ' · ')).join(' · ') };
  });
}

// FECHAS. Todo en hora de Madrid, esté donde esté quien mira la web.
const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const relojMadrid = (ms) => { const p = Object.fromEntries(partes.formatToParts(ms).map((x) => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
const HORA_MS = 36e5;
export const deMadrid = (local) => [1, 2].map((h) => Date.parse(`${local}:00Z`) - h * HORA_MS).find((ms) => Number.isFinite(ms) && relojMadrid(ms) === local); // invierno o verano
const fecha = (opciones) => { const f = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...opciones }); return (dia) => f.format(new Date(`${dia}T12:00:00Z`)).replace(',', ''); };
export const fechaLarga = fecha({ weekday: 'long', day: 'numeric', month: 'long' }); // «sábado 2 de enero»
export const fechaCorta = fecha({ weekday: 'short', day: 'numeric', month: 'short' }); // «sáb 2 ene»
export const diaDe = (dia) => DIAS[(new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7][0]; // «2027-01-02» → «sabado»
export const horaFin = (hora) => `${String(Number(hora.slice(0, 2)) + 1).padStart(2, '0')}${hora.slice(2)}`; // 60 minutos
