// GRUPALES · buscador de grupos. Etiquetas y geometría del mapa. NO contiene demanda: la demanda solo viene de la API (gruposApi.js).
// Las claves (zonas, días, horas, frecuencias) coinciden con server/demand.js.
export const grupos = {
  titulo: 'GRUPO REDUCIDO',
  linea: 'Hasta 4 personas · grupos compatibles',
  texto: 'Los grupos se forman por zona, disponibilidad y frecuencia.',
  intro: 'Elige tu barrio. Si ya hay grupo, te apuntas aquí mismo. Si no, me dices cuándo puedes y te aviso yo cuando haya gente para formarlo.',
  cta: 'CONSULTAR DISPONIBILIDAD',
  verPlanes: 'Ver precios',
  listaK: 'Personas que buscan grupo',
  activosK: 'Grupos activos · plazas disponibles',
  demandaK: 'Demanda de la zona',
  mapaK: 'Elige tu barrio',
  mapaAyuda: 'Los puntos naranjas marcan los grupos que ya están abiertos.',
  vacioZona: 'Todavía no hay grupo en esta zona. Dime cuándo puedes y te aviso yo cuando haya gente para formarlo.',
  noHorarioT: '¿No encuentras tu horario?',
  noHorario: 'Dime tu barrio, qué días puedes y a qué hora. Cuando coincidas con otras personas, te aviso yo con el día y el sitio.',
  proponer: 'PROPONER MI DISPONIBILIDAD',
  unirme: 'UNIRME A ESTE GRUPO',
  apuntarme: 'APUNTARME',
  espera: 'APUNTARME EN LISTA DE ESPERA',
  diaK: '¿Qué día empiezas?',
  precio: 'Son 15 € la sesión. Ahora no pagas nada.',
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

// Horarios publicados y gestionados por el entrenador. No se deducen de las solicitudes.
// `ocupadas`: personas fijas que ya hay en el grupo, mientras el entrenador no ponga otra cosa en su panel; la web ofrece las plazas que quedan. `mapa`: lo que se abre en «Cómo llegar».
export const GRUPOS_ACTIVOS = [
  { id: 'metro-sabado', zona: 'metropolitano', dia: 'sabado', hora: '10:00', frecuencia: 1, capacidad: 4, ocupadas: 0, estado: 'abierto', ubicacion: 'Estadio Metropolitano', mapa: 'Estadio Metropolitano, Madrid', diasTexto: 'Sábados' },
  { id: 'metro-domingo', zona: 'metropolitano', dia: 'domingo', hora: '10:00', frecuencia: 1, capacidad: 4, ocupadas: 0, estado: 'abierto', ubicacion: 'Estadio Metropolitano', mapa: 'Estadio Metropolitano, Madrid', diasTexto: 'Domingos' },
  { id: 'roma-sabado', zona: 'retiro', dia: 'sabado', hora: '11:00', frecuencia: 1, capacidad: 4, ocupadas: 0, estado: 'abierto', ubicacion: 'Parque de Roma · Sainz de Baranda', mapa: 'Parque de Roma, Madrid', diasTexto: 'Sábados' },
  { id: 'roma-domingo', zona: 'retiro', dia: 'domingo', hora: '11:00', frecuencia: 1, capacidad: 4, ocupadas: 0, estado: 'abierto', ubicacion: 'Parque de Roma · Sainz de Baranda', mapa: 'Parque de Roma, Madrid', diasTexto: 'Domingos' },
];
export const grupoActivo = (id) => GRUPOS_ACTIVOS.find((g) => g.id === id && g.estado === 'abierto');
export const comoLlegar = (g) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g.mapa)}`;
// Los mismos grupos, juntos por sitio y hora: «Sábados y domingos · 10:00». Es lo que se lee en la tarjeta sin abrir el mapa.
export const gruposPorSitio = Object.values(GRUPOS_ACTIVOS.filter((g) => g.estado === 'abierto').reduce((sitios, g) => {
  const clave = `${g.ubicacion}|${g.hora}`;
  (sitios[clave] ??= { ubicacion: g.ubicacion, hora: g.hora, grupos: [] }).grupos.push(g);
  return sitios;
}, {})).map((s) => ({ ...s, cuando: `${s.grupos.map((g, i) => (i ? g.diasTexto.toLowerCase() : g.diasTexto)).join(' y ')} · ${s.hora}` }));

// FECHAS. Todo en hora de Madrid, esté donde esté quien mira la web.
const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const relojMadrid = (ms) => { const p = Object.fromEntries(partes.formatToParts(ms).map((x) => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
const HORA_MS = 36e5;
const fecha = (opciones) => { const f = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...opciones }); return (dia) => f.format(new Date(`${dia}T12:00:00Z`)).replace(',', ''); };
export const fechaLarga = fecha({ weekday: 'long', day: 'numeric', month: 'long' }); // «sábado 2 de enero»
export const fechaCorta = fecha({ weekday: 'short', day: 'numeric', month: 'short' }); // «sáb 2 ene»
export const horaFin = (hora) => `${String(Number(hora.slice(0, 2)) + 1).padStart(2, '0')}${hora.slice(2)}`; // 60 minutos

// «metro-sabado|2027-01-02» → esa clase, si el grupo sigue abierto y todavía no ha empezado.
export function claseDe(id, ahora = Date.now()) {
  const [g, dia] = String(id ?? '').split('|');
  const grupo = grupoActivo(g);
  return grupo && /^\d{4}-\d{2}-\d{2}$/.test(dia ?? '') && `${dia}T${grupo.hora}` > relojMadrid(ahora) ? { id: `${g}|${dia}`, grupo, fecha: dia } : null;
}

// Próximas clases de uno o varios grupos, con un día de margen para que dé tiempo a contar con quien se apunta.
export function proximasClases(lista, cuantas = 4, ahora = Date.now()) {
  const desde = relojMadrid(ahora + 24 * HORA_MS);
  const dia = new Date(`${relojMadrid(ahora).slice(0, 10)}T12:00:00Z`);
  const clases = [];
  for (let i = 0; clases.length < cuantas && i < 60; i += 1) {
    const f = dia.toISOString().slice(0, 10);
    const nombre = DIAS[(dia.getUTCDay() + 6) % 7][0];
    lista.forEach((g) => { if (g.dia === nombre && `${f}T${g.hora}` >= desde) clases.push({ id: `${g.id}|${f}`, grupo: g, fecha: f }); });
    dia.setUTCDate(dia.getUTCDate() + 1);
  }
  return clases.slice(0, cuantas);
}
