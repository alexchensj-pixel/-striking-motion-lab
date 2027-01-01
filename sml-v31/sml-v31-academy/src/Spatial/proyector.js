import { LARGO, entre, plano, tunel } from './guionPelicula.js';

// EL PROYECTOR. Pone en el fondo el dibujo que toca según dónde esté la página (guionPelicula.js). No es un vídeo: avanza con el dedo,
// funciona en modo de ahorro de batería y solo tiene abiertos los fotogramas de alrededor, para no llenar la memoria del teléfono.
const DONDE = { alta: '/pelicula/v4/', ancha: '/pelicula/v4/' }; // de pie para el teléfono, apaisada para el ordenador
const NEGRO = '#06070a';
const ORDEN = ['bruma', 'golpe', 'portada', 'ocho', 'saludo']; // de dos en dos, y antes lo que antes se ve: con mala cobertura, el golpe ya está cuando llegas. Las dos últimas, solo si la persona baja
export const APAISADA = '(min-aspect-ratio: 82/100)'; // la misma medida que usan la foto de la portada y los estilos
// Grano de película: puntos claros y oscuros casi transparentes. Quita el aire de ordenador y los escalones en los negros (inmersiva.css lo pone encima de la imagen).
const grano = (N = 192) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), d = g.createImageData(c.width = N, c.height = N);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() + Math.random() + Math.random() - 1.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v) * 170; }
  g.putImageData(d, 0, 0); return `url(${c.toDataURL()})`;
};
const arribaDe = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; }; // sin contar las transformaciones

export function proyecta(lienzo) {
  const raiz = document.documentElement, g = lienzo.getContext('2d', { alpha: false });
  const sinPelicula = () => { raiz.dataset.cine = 'no'; };
  if (!g || !window.Worker || !window.createImageBitmap || navigator.connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { sinPelicula(); return () => { delete raiz.dataset.cine; }; }

  const forma = window.matchMedia(APAISADA).matches ? 'ancha' : 'alta';
  raiz.style.setProperty('--grano', grano());
  const maquina = new Worker(new URL('./proyector.worker.js', import.meta.url), { type: 'module' });
  const hay = {}, abiertos = {}, pedidas = new Set(); // por toma: fotogramas descargados, fotogramas listos para dibujar
  let m = null, turno = 0, antes = 0, visto = '', quieta = 0, cuadro = 0, bajando = 0, falta = '', vivo = true;
  const ahora = { toma: null, f: 0, luz: 0, y: window.scrollY, sube: 1, prisa: 0 };
  let empieza = 0; // la foto de la página es el primer dibujo: la película arranca justo ahí
  const foto = document.querySelector('.hero-cartel img'), seEnciende = () => !!foto?.getAnimations?.().some((a) => a.playState === 'running');

  const baja = (toma) => { if (pedidas.has(toma)) return; pedidas.add(toma); bajando += 1; hay[toma] = []; abiertos[toma] = new Map(); maquina.postMessage({ toma, url: `${DONDE[forma]}${forma}-${toma}.sml` }); };
  const sigue = (cuantas) => { const t = bajando < 2 && ORDEN.slice(0, cuantas).find((x) => !pedidas.has(x)); if (t) baja(t); };
  const mide = () => {
    const H = window.innerHeight, en = (s) => { const el = document.querySelector(s); return el && el.offsetParent && !el.closest('.opcional') ? el : null; };
    const inicio = en('#inicio'), camino = en('#camino'), ocho = en('.dato--sesiones'), reserva = en('#reserva-content');
    if (!inicio || !camino) return;
    const menu = window.matchMedia('(min-width: 761px)').matches && document.querySelector('.topbar'); // en pantallas grandes va fijo arriba y tapa un trozo
    m = { alto: H, menu: menu && getComputedStyle(menu).position === 'fixed' ? menu.offsetHeight : 0, bruma: forma === 'ancha' ? .5 : undefined, hero: arribaDe(inicio) + inicio.offsetHeight, camino: arribaDe(camino),
      ocho: ocho && { top: arribaDe(ocho), alto: ocho.offsetHeight }, reserva: reserva && { top: arribaDe(reserva), hueco: parseFloat(getComputedStyle(reserva).marginTop) || 0 } };
    const nitidez = Math.min(window.devicePixelRatio || 1, 3), W = Math.min(Math.round(lienzo.clientWidth * nitidez), forma === 'alta' ? 1080 : 1920);
    const alto = Math.round(W * lienzo.clientHeight / lienzo.clientWidth);
    if (lienzo.width !== W || lienzo.height !== alto) { lienzo.width = W; lienzo.height = alto; visto = ''; }
  };

  // El último dibujo abierto que ya toca. Nunca se funden dos: las líneas saldrían dobles. Cambia de golpe, como en los dibujos animados.
  const cual = (toma, f) => {
    const a = abiertos[toma]; if (!a?.size) return null;
    const n = LARGO[toma]; let bajo = null, sobre = null;
    for (const i of a.keys()) {
      const d = toma === 'bruma' ? ((f - i) % n + n) % n : f - i; // en el túnel, antes del primero va el último
      if (d >= -.001) { if (!bajo || d < bajo.d) bajo = { i, d }; } else if (!sobre || -d < sobre.d) sobre = { i, d: -d };
    }
    return (bajo && (!sobre || bajo.d <= 2 || bajo.d <= sobre.d) ? bajo : sobre).i;
  };
  // respira: entre 0 y 1, para que no se quede congelado mientras no tocas nada
  const pon = (toma, f, i, respira) => {
    const imagen = abiertos[toma].get(i), W = lienzo.width, H = lienzo.height, escala = Math.max(W / imagen.width, H / imagen.height);
    const ancla = forma === 'ancha' ? .5 : { portada: 0, golpe: .4, ocho: .5, saludo: 0, bruma: .5 }[toma];
    const cerca = { golpe: 1 + (forma === 'alta' ? .75 : .12) * entre(f, 27, 35) ** 1.4, portada: 1 + .05 * entre(ahora.y / m.alto) + .014 * respira, saludo: 1 + .012 * respira }[toma] || 1; // el guante acaba tapándolo todo
    const w = imagen.width * escala, h = imagen.height * escala, x = (W - w) / 2, y = (H - h) * ancla, cx = W / 2, cy = y + h * (toma === 'golpe' ? .64 : .47);
    const chata = Math.max(0, m.menu / m.alto - .12); // teléfono tumbado: el menú ocupa más
    const hueco = ({ ocho: .4 + chata * 5, saludo: Math.min(1, .75 + chata * 3.6) }[toma] || 0) * m.menu * H / m.alto; // debajo del menú: que no corte el 8 ni la cabeza
    g.globalAlpha = 1; if (hueco) { g.fillStyle = NEGRO; g.fillRect(0, 0, W, H); }
    g.drawImage(imagen, cx + (x - cx) * cerca, cy + (y - cy) * cerca + hueco, w * cerca, h * cerca);
  };

  // Pide que se abran los fotogramas de alrededor (más hacia donde va el dedo) y los primeros de lo que viene; los demás se cierran.
  const alrededor = (t, f, delante, detras) => { // de los que ya han llegado, los más cercanos primero
    const n = LARGO[t], va = ahora.sube, lejos = (i) => { const d = (i - f) * va; return t !== 'bruma' || Math.abs(d) <= n / 2 ? d : d - Math.sign(d) * n; }; // en el túnel, después del último va el primero
    const lista = (hay[t] || []).map((i) => [lejos(i), i]).sort((a, b) => a[0] - b[0]), k = lista.filter(([d]) => d < 0).length;
    return lista.slice(Math.max(0, k - detras), k + delante).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).map(([, i]) => i);
  };
  const pide = (toma, f) => {
    const quiero = new Set(), lista = [], H = m.alto, y = ahora.y, va = ahora.sube;
    const mete = (t, i) => { if (quiero.has(t + i) || !hay[t]?.includes(i)) return; quiero.add(t + i); if (!abiertos[t].has(i)) lista.push([t, i]); };
    const todos = toma === 'portada' ? 99 : 0; alrededor(toma, f, todos || 9, todos || 3).forEach((i) => mete(toma, i));
    if (!todos && toma !== 'bruma') for (let i = 8; i < LARGO[toma]; i += 24) mete(toma, i); // unos pocos repartidos, por si se salta de golpe
    [.5, .9].forEach((lejos) => { const q = plano(y + va * H * lejos, m); if (q.toma !== toma) alrededor(q.toma, q.f, 5, 1).forEach((i) => mete(q.toma, i)); });
    Object.entries(abiertos).forEach(([t, mapa]) => mapa.forEach((imagen, i) => { if (!quiero.has(t + i)) { imagen.close(); mapa.delete(i); } }));
    maquina.postMessage({ pide: lista });
  };

  const dibuja = (t) => {
    turno = vivo && !document.hidden ? requestAnimationFrame(dibuja) : 0;
    if (!m) return;
    const dt = antes ? Math.min(.1, (t - antes) / 1000) : .016, y = window.scrollY; if (dt <= 0) return;
    antes = t; cuadro += 1;
    if (Math.abs(y - ahora.y) > .5) { ahora.sube = y > ahora.y ? 1 : -1; quieta = 0; } else quieta += dt;
    ahora.prisa += (Math.abs(y - ahora.y) / dt - ahora.prisa) * (1 - Math.exp(-dt * 12)); ahora.y = y;
    if (quieta > .5 && cuadro % 2) return; // con el dedo quieto, a media velocidad: la batería lo agradece
    sigue(y > 40 ? 5 : 3);
    let p = ahora.prisa > 7000 ? tunel(y, .4, m.bruma) : plano(y, m); const seg = empieza ? (t - empieza) / 1000 : 0, faltaba = falta;
    falta = p.toma !== 'bruma' && !hay[p.toma]?.length && (empieza || p.toma !== 'portada') ? p.toma : ''; // aún no ha llegado: mientras, el túnel (y el 8, escrito: inmersiva.css)
    if (falta) { baja(falta); p = tunel(y, p.luz, m.bruma); }
    if (falta !== faltaba) raiz.dataset.falta = falta;
    const otra = p.toma !== ahora.toma;
    if (otra || p.toma === 'bruma' || p.toma === 'portada' || Math.abs(p.f - ahora.f) > LARGO[p.toma] / 3) ahora.f = p.f; else ahora.f += (p.f - ahora.f) * (1 - Math.exp(-dt * 16)); // sigue al dedo con un poco de peso
    ahora.luz = empieza ? ahora.luz + (p.luz - ahora.luz) * (1 - Math.exp(-dt * 18)) : p.luz; if (otra) ahora.luz = faltaba ? 0 : Math.min(ahora.luz, p.luz);
    if (otra) raiz.dataset.escena = p.toma; // los estilos recogen los botones flotantes mientras actúa
    ahora.toma = p.toma;
    if (cuadro % 3 === 0 || otra) pide(p.toma, ahora.f);
    if (!empieza && y < 40 && seEnciende()) return; // primero se encienden los tubos en la foto; luego entra la película, en el mismo fotograma
    const i = cual(p.toma, ahora.f); if (i === null && p.luz > .02 && !visto) return;
    const respira = p.vivo && empieza ? .5 - .5 * Math.cos((p.toma === 'portada' ? seg : t / 1000) * 1.15) : 0;
    const firma = i === null ? 'nada' : `${p.toma}${i}|${p.toma === 'golpe' ? ahora.f.toFixed(2) : ''}|${ahora.luz.toFixed(2)}|${respira.toFixed(3)}|${p.toma === 'portada' ? y : ''}`; if (firma === visto) return; visto = firma;
    g.globalAlpha = 1;
    if (i === null || ahora.luz < .004) { g.fillStyle = NEGRO; g.fillRect(0, 0, lienzo.width, lienzo.height); return; }
    pon(p.toma, ahora.f, i, respira);
    if (ahora.luz < .996) { g.globalAlpha = 1 - ahora.luz; g.fillStyle = NEGRO; g.fillRect(0, 0, lienzo.width, lienzo.height); }
    if (!empieza) { empieza = t; raiz.dataset.cine = 'si'; }
  };

  maquina.onmessage = ({ data }) => {
    if (data.foto) { const a = abiertos[data.toma]; a.get(data.i)?.close(); a.set(data.i, data.foto); visto = ''; return; }
    if (data.hay !== undefined) { if (!hay[data.toma].includes(data.hay)) hay[data.toma].push(data.hay); }
    else if (data.fin) bajando -= 1;
    else if (data.fallo && !raiz.dataset.cine) sinPelicula();
  };
  maquina.onerror = () => { if (!raiz.dataset.cine) sinPelicula(); };

  const arranca = () => { if (vivo && !turno && !document.hidden) { antes = 0; turno = requestAnimationFrame(dibuja); } };
  const mira = new ResizeObserver(mide); mira.observe(document.getElementById('contenido')); mira.observe(lienzo);
  mide(); arranca(); document.addEventListener('visibilitychange', arranca); window.addEventListener('sml:recorrido', mide);
  return () => {
    vivo = false; cancelAnimationFrame(turno); mira.disconnect(); maquina.terminate();
    document.removeEventListener('visibilitychange', arranca); window.removeEventListener('sml:recorrido', mide);
    Object.values(abiertos).forEach((a) => a.forEach((imagen) => imagen.close())); delete raiz.dataset.cine; delete raiz.dataset.escena; delete raiz.dataset.falta;
  };
}
