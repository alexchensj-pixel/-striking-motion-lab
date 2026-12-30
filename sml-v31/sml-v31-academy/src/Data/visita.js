// CUÁNTA GENTE LLEGA A CADA PASO DE LA RESERVA. El entrenador lo ve en su panel, en cifras sueltas (server/visitas.js).
// Sin cookies y sin guardar nada en el dispositivo de quien entra: el número de la visita solo existe mientras la página está abierta y no dice quién es nadie.
const pasos = new Set();
export const paso = (nombre) => { pasos.add(nombre); };

// El entrenador no se cuenta a sí mismo: su panel deja esta marca en el aparato con el que lo abre.
const MIO = 'sml-no-contar';
export const noContarme = () => { try { localStorage.setItem(MIO, '1'); } catch { /* sin permiso: se contará */ } };
const soyYo = () => { try { return Boolean(localStorage.getItem(MIO)); } catch { return false; } };

// De dónde viene: el nombre del sitio, nunca la dirección entera. «propia»: otra página de la web donde esa persona ya se ha contado; «interna»: una que no cuenta (la Academia, Mi SML).
const CUENTAN = ['', '/metodo', '/muay-thai-san-blas-canillejas'];
function origen() {
  const campana = new URLSearchParams(window.location.search).get('utm_source');
  if (campana) return campana;
  try {
    const { hostname, pathname } = new URL(document.referrer);
    if (hostname !== window.location.hostname) return hostname;
    return CUENTAN.includes(pathname.replace(/\/$/, '')) ? 'propia' : 'interna';
  } catch { return ''; }
}

// `bloques`: { paso: selector }. Cuentan cuando alguien se para un segundo en ellos; pasar de largo no.
export function contarVisita(bloques = {}) {
  if (navigator.webdriver || soyYo()) return undefined;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => (n % 36).toString(36)).join('');
  const de = origen();
  let vista = document.visibilityState === 'visible'; // una pestaña que nadie ha llegado a mirar no es una visita
  let mandados = -1;
  const mandar = () => {
    if (!vista || pasos.size === mandados) return;
    mandados = pasos.size;
    navigator.sendBeacon?.('/api/visitas', JSON.stringify({ id, de, pasos: [...pasos] }));
  };
  const alCambiar = () => { if (document.visibilityState === 'visible') vista = true; else mandar(); };
  const esperas = new Map();
  const ojo = new IntersectionObserver((cambios) => cambios.forEach(({ target, isIntersecting }) => {
    clearTimeout(esperas.get(target));
    if (isIntersecting) esperas.set(target, setTimeout(() => paso(target.dataset.paso), 1000));
  }), { rootMargin: '-45% 0px' });
  Object.entries(bloques).forEach(([nombre, selector]) => { const bloque = document.querySelector(selector); if (bloque) { bloque.dataset.paso = nombre; ojo.observe(bloque); } });
  document.addEventListener('visibilitychange', alCambiar);
  window.addEventListener('pagehide', mandar);
  return () => { ojo.disconnect(); esperas.forEach(clearTimeout); document.removeEventListener('visibilitychange', alCambiar); window.removeEventListener('pagehide', mandar); };
}
