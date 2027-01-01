// QUÉ SE VE EN CADA PUNTO DE LA PÁGINA. Solo cuentas, sin navegador: se prueba en server/pelicula.test.mjs.
// La película tiene tres escenas —el golpe, el 8 y el guante que te ofrece— y el mismo túnel, a oscuras, que las une.
// Regla: donde hay texto, el túnel a media luz; donde actúa el luchador, no hay texto encima. De una a otra se pasa por negro.
// Dibujos de cada toma (scripts/pelicula/anime.py).
export const LARGO = { portada: 1, bruma: 48, golpe: 36, ocho: 53, saludo: 13 };
const BRUMA = .68;           // luz del túnel detrás de los textos (en pantallas grandes, m.bruma la baja)
const VUELTA = 1500;         // píxeles de página por cada vuelta del túnel (empieza donde acaba)

export const entre = (x, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const suave = (x, a, b) => { const k = entre(x, a, b); return k * k * (3 - 2 * k); };
// Recta a trozos: [[x, valor], …]
export const ritmo = (x, puntos) => {
  if (x <= puntos[0][0]) return puntos[0][1];
  for (let i = 1; i < puntos.length; i += 1) { const [x0, v0] = puntos[i - 1], [x1, v1] = puntos[i]; if (x <= x1) return v0 + (v1 - v0) * (x - x0) / (x1 - x0); }
  return puntos.at(-1)[1];
};

// El túnel, a la altura de página y. También es lo que se ve si la página pasa volando (al tocar «Reservar» desde arriba): las escenas no dan destellos.
export const tunel = (y, luz = 1, base = BRUMA) => ({ toma: 'bruma', f: ((y / VUELTA) * LARGO.bruma) % LARGO.bruma, luz: base * luz });

// m = { alto, hero: fin de la portada, camino: dónde empieza lo siguiente, ocho: {top, alto} | null, reserva: {top, hueco} | null }  (todo en píxeles de la página)
export function plano(y, m) {
  const H = m.alto, bruma = (luz) => tunel(y, luz, m.bruma);

  // 1 · La portada: el luchador, en guardia. Al bajar se apaga y lo que queda de portada se lee sobre el túnel.
  const s = (y - (m.hero - H)) / H;            // 0: el final de la portada toca el borde de abajo; 1: el de arriba
  const libre = (m.camino - m.hero) / H;       // cuánta pantalla hay sin textos
  if (s < .55 || libre < .8) {
    const larga = m.hero > H * 1.35, fin = larga ? .34 : 1e9;
    if (y < H * fin && s < .3) return { toma: 'portada', f: 0, luz: larga ? 1 - suave(y, H * .06, H * .32) : 1 - suave(s, .05, .3), vivo: true };
    if (s < .55 || y < m.camino) return bruma(larga ? suave(y, H * .36, H * .66) * (1 - suave(s, .34, .54)) : 0);
  }
  // 2 · El golpe: cuando el último texto ya se va por arriba, espera al fondo, abre la guardia y el guante llena la pantalla.
  if (s < libre + .12 && libre >= .8) {
    const k = libre / 1.6;
    return { toma: 'golpe', f: ritmo(s, [[.55, 0], [.95 * k, 9], [1.08 * k, 13], [1.34 * k, 27], [1.56 * k, 35]]), luz: suave(s, .55, .72) * (1 - suave(s, 1.58 * k, 1.7 * k)) };
  }

  // 3 · El 8 de luz, con la patada delante. Ocupa la pantalla entera mientras pasa su bloque.
  if (m.ocho && m.ocho.alto > H * 1.3) {
    const d = (y - m.ocho.top) / H, fin = m.ocho.alto / H - 1; // entre 0 y fin, el bloque llena la pantalla
    if (d > -.72 && d < -.46) return bruma(1 - suave(d, -.72, -.47));
    if (d >= -.46 && d < fin + .16) return { toma: 'ocho', f: ritmo(d, [[-.46, 0], [-.16, 8], [.36, 21.6], [.42, 23.4], [.58, 28], [.74, 36], [fin + .1, 52]]), luz: suave(d, -.46, -.26) * (1 - suave(d, fin - .12, fin + .14)) };
    if (d >= fin + .16 && d < fin + .6) return bruma(suave(d, fin + .16, fin + .6)); // lo siguiente ya se lee sobre el túnel
  }
  // 4 · El saludo: a la puerta del calendario te ofrece el guante.
  if (m.reserva && m.reserva.hueco > H * .8) {
    const d = (y - (m.reserva.top - m.reserva.hueco)) / H, fin = m.reserva.hueco / H - 1; // en 0 acaba de salir por arriba el texto anterior; en fin asoma por abajo la reserva
    if (d > -.76 && d < -.5) return bruma(1 - suave(d, -.76, -.51));
    if (d >= -.5 && d < fin + .36) return { toma: 'saludo', f: ritmo(d, [[-.5, 0], [.06, 1], [fin * .5, 12]]), luz: suave(d, -.5, -.26) * (1 - suave(d, fin + .08, fin + .34)), vivo: d > fin * .5 };
    if (d >= fin + .36 && d < fin + .76) return bruma(suave(d, fin + .36, fin + .76));
  }
  return bruma(suave(y, m.camino - H * .86, m.camino - H * .38));
}
