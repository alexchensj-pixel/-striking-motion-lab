import { FOTOGRAMAS, LUZ, fotograma } from './guionPelicula.js';

// EL PROYECTOR. Pone en el fondo el dibujo del pasillo que toca según dónde esté la página (guionPelicula.js). No es un vídeo: avanza con el dedo,
// funciona en modo de ahorro de batería y solo tiene abiertos los fotogramas de alrededor, para no llenar la memoria del teléfono.
const DONDE = { alta: '/pelicula/v5/', ancha: '/pelicula/v5/' }; // de pie para el teléfono, apaisada para el ordenador
const NEGRO = '#06070a';
export const APAISADA = '(min-aspect-ratio: 82/100)'; // la misma medida que usan la imagen fija y los estilos
// Grano de película: puntos claros y oscuros casi transparentes. Quita el aire de ordenador y los escalones en los negros (inmersiva.css lo pone encima de la imagen).
const grano = (N = 192) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), d = g.createImageData(c.width = N, c.height = N);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() + Math.random() + Math.random() - 1.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v) * 170; }
  g.putImageData(d, 0, 0); return `url(${c.toDataURL()})`;
};

export function proyecta(lienzo) {
  const raiz = document.documentElement, g = lienzo.getContext('2d', { alpha: false });
  const sinPelicula = () => { raiz.dataset.cine = 'no'; };
  if (!g || !window.Worker || !window.createImageBitmap || navigator.connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { sinPelicula(); return () => { delete raiz.dataset.cine; }; }

  const forma = window.matchMedia(APAISADA).matches ? 'ancha' : 'alta', luz = forma === 'ancha' ? .5 : LUZ;
  raiz.style.setProperty('--grano', grano());
  const maquina = new Worker(new URL('./proyector.worker.js', import.meta.url), { type: 'module' });
  const hay = new Set(), abiertos = new Map(); // fotogramas descargados, fotogramas listos para dibujar
  let turno = 0, antes = 0, visto = null, quieta = 0, cuadro = 0, y = window.scrollY, sube = 1, vivo = true;

  const mide = () => {
    const nitidez = Math.min(window.devicePixelRatio || 1, 3), W = Math.min(Math.round(lienzo.clientWidth * nitidez), forma === 'alta' ? 1080 : 1920);
    const alto = Math.round(W * lienzo.clientHeight / lienzo.clientWidth);
    if (lienzo.width !== W || lienzo.height !== alto) { lienzo.width = W; lienzo.height = alto; visto = null; }
  };

  // Cuánto hay de un fotograma a otro, por el camino corto: después del último va el primero.
  const salto = (d) => (Math.abs(d) <= FOTOGRAMAS / 2 ? d : d - Math.sign(d) * FOTOGRAMAS);
  // El fotograma abierto más cercano. Nunca se funden dos: las líneas saldrían dobles.
  const cual = (f) => [...abiertos.keys()].reduce((mejor, i) => (mejor === null || Math.abs(salto(i - f)) < Math.abs(salto(mejor - f)) ? i : mejor), null);
  const pon = (i) => {
    const imagen = abiertos.get(i), W = lienzo.width, H = lienzo.height, escala = Math.max(W / imagen.width, H / imagen.height);
    const w = imagen.width * escala, h = imagen.height * escala;
    g.globalAlpha = 1; g.drawImage(imagen, (W - w) / 2, (H - h) / 2, w, h);
    g.globalAlpha = 1 - luz; g.fillStyle = NEGRO; g.fillRect(0, 0, W, H);
  };

  // Pide que se abran los fotogramas de alrededor (más hacia donde va el dedo); los demás se cierran.
  const pide = (f) => {
    const lista = [...hay].map((i) => [salto((i - f) * sube), i]).sort((a, b) => a[0] - b[0]), k = lista.filter(([d]) => d < 0).length;
    const quiero = lista.slice(Math.max(0, k - 3), k + 9).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).map(([, i]) => i);
    abiertos.forEach((imagen, i) => { if (!quiero.includes(i)) { imagen.close(); abiertos.delete(i); } });
    maquina.postMessage({ pide: quiero.filter((i) => !abiertos.has(i)).map((i) => ['bruma', i]) });
  };

  const dibuja = (t) => {
    turno = vivo && !document.hidden ? requestAnimationFrame(dibuja) : 0;
    const dt = antes ? Math.min(.1, (t - antes) / 1000) : .016, ahora = window.scrollY; if (dt <= 0) return;
    antes = t; cuadro += 1;
    if (Math.abs(ahora - y) > .5) { sube = ahora > y ? 1 : -1; quieta = 0; } else quieta += dt;
    y = ahora;
    if (quieta > .5 && cuadro % 2) return; // con el dedo quieto, a media velocidad: la batería lo agradece
    const bajado = y >= window.innerHeight * .34; // sobre la primera pantalla, la cabecera de ordenador va sin barra (inmersiva.css)
    if (bajado !== ('bajado' in raiz.dataset)) raiz.toggleAttribute('data-bajado', bajado);
    const f = fotograma(y);
    if (cuadro % 3 === 0) pide(f);
    const i = cual(f); if (i === null || i === visto) return; visto = i;
    pon(i); raiz.dataset.cine = 'si';
  };

  maquina.onmessage = ({ data }) => {
    if (data.foto) { abiertos.get(data.i)?.close(); abiertos.set(data.i, data.foto); if (data.i === visto) visto = null; return; }
    if (data.hay !== undefined) hay.add(data.hay);
    else if (data.fallo && !raiz.dataset.cine) sinPelicula();
  };
  maquina.onerror = () => { if (!raiz.dataset.cine) sinPelicula(); };

  const arranca = () => { if (vivo && !turno && !document.hidden) { antes = 0; turno = requestAnimationFrame(dibuja); } };
  const mira = new ResizeObserver(mide); mira.observe(lienzo);
  maquina.postMessage({ toma: 'bruma', url: `${DONDE[forma]}${forma}-bruma.sml` });
  mide(); arranca(); document.addEventListener('visibilitychange', arranca);
  return () => {
    vivo = false; cancelAnimationFrame(turno); mira.disconnect(); maquina.terminate();
    document.removeEventListener('visibilitychange', arranca);
    abiertos.forEach((imagen) => imagen.close()); delete raiz.dataset.cine; delete raiz.dataset.bajado;
  };
}
