// BARRIOS de Madrid, con el distrito de cada uno. Mucha gente sabe su barrio y no su distrito: escribe «Las Tablas» y la web sabe que es Fuencarral-El Pardo.
// Lo usan el buscador de grupos y el servidor, que coloca en el mapa los sitios que el entrenador escribe en su calendario (server/agenda.js).
import { ZONAS } from './Grupos.js';

const POR_DISTRITO = {
  centro: 'Sol, Malasaña, Chueca, Lavapiés, La Latina, Embajadores, Palacio, Cortes, Justicia, Universidad, Ópera, Barrio de las Letras, Gran Vía, Plaza de España',
  arganzuela: 'Acacias, Chopera, Delicias, Imperial, Legazpi, Atocha, Palos de la Frontera, Méndez Álvaro, Pirámides, Madrid Río, Matadero, Parque Tierno Galván',
  retiro: 'Pacífico, Adelfas, Estrella, Ibiza, Jerónimos, Niño Jesús, Sainz de Baranda, Conde de Casal, Parque de Roma, Parque del Retiro',
  salamanca: 'Goya, Recoletos, Lista, Guindalera, Fuente del Berro, Castellana, Diego de León, Manuel Becerra, Núñez de Balboa, Parque de las Avenidas, Parque Eva Perón',
  chamartin: 'Prosperidad, El Viso, Hispanoamérica, Nueva España, Ciudad Jardín, Plaza de Castilla, Pío XII, Santiago Bernabéu, Concha Espina, Alfonso XIII, Parque de Berlín',
  tetuan: 'Cuatro Caminos, Bellas Vistas, Castillejos, Almenara, Valdeacederas, Berruguete, Estrecho, Alvarado, Azca, Ventilla, Parque Rodríguez Sahagún',
  chamberi: 'Almagro, Arapiles, Gaztambide, Ríos Rosas, Trafalgar, Vallehermoso, Quevedo, Alonso Martínez, Islas Filipinas, Parque Santander',
  fuencarral: 'Las Tablas, Montecarmelo, Mirasierra, Barrio del Pilar, Peñagrande, Arroyofresno, El Pardo, La Paz, Valverde, Fuentelarreina, Tres Olivos, Begoña, La Vaguada, Herrera Oria, Lacoma, El Goloso',
  moncloa: 'Argüelles, Aravaca, Ciudad Universitaria, Valdezarza, Valdemarín, El Plantío, Casa de Campo, Príncipe Pío, Parque del Oeste, Templo de Debod, Dehesa de la Villa, Puerta de Hierro, Moncloa',
  latina: 'Aluche, Campamento, Cuatro Vientos, Las Águilas, Lucero, Puerta del Ángel, Los Cármenes, Batán, Laguna, Empalme, Alto de Extremadura',
  carabanchel: 'Abrantes, Buenavista, Comillas, Opañel, Puerta Bonita, San Isidro, Vista Alegre, Oporto, Marqués de Vadillo, Urgel, Carabanchel Alto, Carabanchel Bajo, PAU de Carabanchel, Pan Bendito, Eugenia de Montijo',
  usera: 'Almendrales, Moscardó, Orcasitas, Orcasur, Pradolongo, San Fermín, Zofío, Caja Mágica',
  'puente-vallecas': 'Entrevías, Numancia, Nueva Numancia, Palomeras, Portazgo, San Diego, Buenos Aires, Alto del Arenal, El Pozo, Cerro del Tío Pío, Vallecas',
  'villa-vallecas': 'Ensanche de Vallecas, Vallecas Villa, Santa Eugenia, La Gavia, Las Suertes, Congosto, Valdecarros',
  moratalaz: 'Artilleros, Fontarrón, Horcajo, Marroquina, Media Legua, Pavones, Vinateros',
  vicalvaro: 'Valdebernardo, Valderrivas, El Cañaveral, Los Berrocales, Los Ahijones, Puerta de Arganda, San Cipriano',
  'ciudad-lineal': 'Pueblo Nuevo, Quintana, Ventas, La Concepción, El Carmen, San Pascual, San Juan Bautista, Colina, Atalaya, Costillares, Arturo Soria, Ascao, La Elipa, Parque Calero',
  hortaleza: 'Sanchinarro, Valdebebas, Manoteras, Canillas, Pinar del Rey, La Piovera, Palomas, Apóstol Santiago, Mar de Cristal, Pinar de Chamartín, Virgen del Cortijo, Conde de Orgaz, Encinar de los Reyes',
  villaverde: 'Villaverde Alto, Villaverde Bajo, San Cristóbal, Butarque, Los Rosales, Los Ángeles, Ciudad de los Ángeles, Marconi',
  metropolitano: 'San Blas, Canillejas, Simancas, Hellín, Amposta, Arcos, Las Rosas, Las Musas, Rejas, El Salvador, Suanzes, García Noblejas, Torre Arias, Ciudad Pegaso, Estadio Metropolitano, Quinta de los Molinos',
  barajas: 'Alameda de Osuna, Barajas Pueblo, Corralejos, Timón, El Capricho, Parque Juan Carlos I, Campo de las Naciones',
};
// Cada nombre que se puede escribir, con su distrito. Los distritos también: «Retiro», «Carabanchel»…
export const BARRIOS = ZONAS.flatMap((z) => [{ nombre: z.nombre, zona: z.id }, ...POR_DISTRITO[z.id].split(', ').filter((n) => n !== z.nombre).map((nombre) => ({ nombre, zona: z.id }))]);

export const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const LISTA = BARRIOS.map((b) => ({ ...b, clave: sinTildes(b.nombre) }));

// Lo que sale al escribir: primero lo que empieza igual y luego lo que lleva una palabra que empieza así.
export function buscarBarrios(texto, cuantos = 6) {
  const q = sinTildes(texto);
  if (q.length < 2) return [];
  const empieza = LISTA.filter((b) => b.clave.startsWith(q));
  return [...empieza, ...LISTA.filter((b) => !empieza.includes(b) && ` ${b.clave}`.includes(` ${q}`))].slice(0, cuantos).map(({ nombre, zona }) => ({ nombre, zona }));
}
// El barrio que se nombra dentro de una frase («Polideportivo La Elipa, Madrid»). Si hay varios, el nombre más largo.
export function barrioEn(texto) {
  const frase = ` ${sinTildes(texto)} `;
  return LISTA.filter((b) => frase.includes(` ${b.clave} `)).sort((a, b) => b.clave.length - a.clave.length)[0] ?? null;
}
