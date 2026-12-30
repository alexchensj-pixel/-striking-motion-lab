// MIS PLAZAS. Quien se apunta a un grupo lleva su plaza en su propio móvil: al volver a la web ve su día y puede cambiarlo o dejarlo libre.
// Solo guarda la clase y la llave de esa plaza; ni nombre ni contacto. Cada cambio avisa con el evento «sml:plazas».
import { useMemo, useSyncExternalStore } from 'react';
import { relojMadrid } from './Grupos.js';

const CLAVE = 'sml-mis-plazas';
let enMemoria = '[]'; // si el navegador no deja guardar, sirve durante la visita
const guardado = () => { try { return window.localStorage.getItem(CLAVE) ?? enMemoria; } catch { return enMemoria; } };
const abrir = (texto) => { try { return JSON.parse(texto).filter((p) => p?.llave && p.clase?.id); } catch { return []; } };
function guardar(plazas) {
  enMemoria = JSON.stringify(plazas);
  try { window.localStorage.setItem(CLAVE, enMemoria); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new Event('sml:plazas'));
}

export const guardarPlaza = (plaza) => guardar([...abrir(guardado()).filter((p) => p.llave !== plaza.llave && p.clase.id !== plaza.clase.id), plaza]);
export const soltarPlaza = (llave) => guardar(abrir(guardado()).filter((p) => p.llave !== llave));

// Lo que dice el servidor manda: `mias` son las que siguen siendo suyas, con su clase tal como está ahora en el calendario del entrenador.
export const llavesGuardadas = () => abrir(guardado()).map((p) => p.llave);
export function ponerAlDia(preguntadas, mias) {
  const antes = guardado();
  const quedan = abrir(antes).flatMap((p) => (preguntadas.includes(p.llave) ? mias.filter((m) => m.llave === p.llave) : [p]));
  if (JSON.stringify(quedan) !== antes) guardar(quedan);
}

// Las que aún no han empezado, por orden de fecha.
const escuchar = (hacer) => { window.addEventListener('sml:plazas', hacer); return () => window.removeEventListener('sml:plazas', hacer); };
export function usePlazas() {
  const texto = useSyncExternalStore(escuchar, guardado, () => '[]');
  return useMemo(() => {
    const ahora = relojMadrid(Date.now());
    return abrir(texto).filter((p) => `${p.clase.fecha}T${p.clase.hora}` > ahora && p.clase.ubicacion).sort((a, b) => `${a.clase.fecha}${a.clase.hora}`.localeCompare(`${b.clase.fecha}${b.clase.hora}`));
  }, [texto]);
}

// Desde el calendario del móvil o desde un aviso del entrenador: «/?plaza=grupo|2027-01-02|llave».
// Guarda la llave, limpia la dirección y la devuelve; su clase se sabe al preguntar por ella (ponerAlDia).
export function plazaDelEnlace() {
  const enlace = new URLSearchParams(window.location.search).get('plaza');
  if (enlace === null) return null;
  window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  const [grupo, dia, llave] = enlace.split('|');
  if (!grupo || !/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '') || !/^[\w-]{8,60}$/.test(llave ?? '')) return null;
  if (!llavesGuardadas().includes(llave)) guardarPlaza({ llave, clase: { id: `${grupo}|${dia}` } });
  return llave;
}
