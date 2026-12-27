// GRUPALES · buscador de grupos. Etiquetas y geometría del mapa. NO contiene demanda: la demanda solo viene de la API (gruposApi.js).
// Las claves (zonas, días, horas, frecuencias) coinciden con server/demand.js.
export const grupos = {
  titulo: 'GRUPO REDUCIDO',
  linea: 'Hasta 4 personas · grupos compatibles',
  texto: 'Los grupos se forman por zona, disponibilidad y frecuencia.',
  intro: 'Elige tu barrio. Si ya hay grupo, me preguntas por la plaza. Si no, dejas tu disponibilidad y lo formamos cuando coincidas con otras personas.',
  cta: 'CONSULTAR DISPONIBILIDAD',
  verPlanes: 'Ver precios',
  listaK: 'Personas que buscan grupo',
  activosK: 'Grupos activos · plazas disponibles',
  demandaK: 'Demanda de la zona',
  mapaK: 'Elige tu barrio',
  mapaAyuda: 'Los puntos naranjas marcan los grupos que ya están abiertos.',
  vacioZona: 'Todavía no hay grupo en esta zona. Deja tu disponibilidad y lo formamos cuando coincidas con otras personas.',
  noHorarioT: '¿No encuentras tu horario?',
  noHorario: 'Dime tu barrio, qué días puedes y a qué hora. Cuando coincidas con otras personas, formamos el grupo.',
  proponer: 'PROPONER MI DISPONIBILIDAD',
  unirme: 'UNIRME A ESTE GRUPO',
  preguntarPlaza: 'Preguntar plaza ↗',
  espera: 'APUNTARME EN LISTA DE ESPERA',
  avisoT: 'Guardado. Falta un paso.',
  aviso: 'Mándame este mensaje, ya está escrito, y te contesto por WhatsApp. El grupo se confirma cuando lo hablemos.',
  avisoCta: 'Enviar por WhatsApp ↗',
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
export const GRUPOS_ACTIVOS = [
  { id: 'metro-sabado', zona: 'metropolitano', dia: 'sabado', hora: '10:00', frecuencia: 1, capacidad: 4, estado: 'abierto', ubicacion: 'Estadio Metropolitano', diasTexto: 'Sábados' },
  { id: 'metro-domingo', zona: 'metropolitano', dia: 'domingo', hora: '10:00', frecuencia: 1, capacidad: 4, estado: 'abierto', ubicacion: 'Estadio Metropolitano', diasTexto: 'Domingos' },
  { id: 'roma-sabado', zona: 'retiro', dia: 'sabado', hora: '11:00', frecuencia: 1, capacidad: 4, estado: 'abierto', ubicacion: 'Parque de Roma · Sainz de Baranda', diasTexto: 'Sábados' },
  { id: 'roma-domingo', zona: 'retiro', dia: 'domingo', hora: '11:00', frecuencia: 1, capacidad: 4, estado: 'abierto', ubicacion: 'Parque de Roma · Sainz de Baranda', diasTexto: 'Domingos' },
];
// Los mismos grupos, juntos por sitio y hora: «Sábados y domingos · 10:00». Es lo que se lee en la tarjeta sin abrir el mapa.
export const gruposPorSitio = Object.values(GRUPOS_ACTIVOS.filter((g) => g.estado === 'abierto').reduce((sitios, g) => {
  const clave = `${g.ubicacion}|${g.hora}`;
  (sitios[clave] ??= { ubicacion: g.ubicacion, hora: g.hora, dias: [] }).dias.push(g.diasTexto);
  return sitios;
}, {})).map(({ dias, ...g }) => ({ ...g, cuando: `${[dias[0], ...dias.slice(1).map((d) => d.toLowerCase())].join(' y ')} · ${g.hora}` }));
