// QUÉ SE VE DE FONDO EN CADA PUNTO DE LA PÁGINA: el pasillo vacío, a oscuras, que avanza con el dedo. Solo cuentas, sin navegador:
// se prueba en server/pelicula.test.mjs.
export const FOTOGRAMAS = 48;   // dibujos del pasillo (scripts/pelicula/anime.py): el último empalma con el primero
export const LUZ = .68;         // a media luz, detrás de los textos (en pantallas grandes, menos: proyector.js)
const VUELTA = 1500;            // píxeles de página por cada vuelta

// El fotograma que toca a la altura de página y (que baja de cero cuando el iPhone rebota por arriba).
export const fotograma = (y) => ((((y / VUELTA) * FOTOGRAMAS) % FOTOGRAMAS) + FOTOGRAMAS) % FOTOGRAMAS;
