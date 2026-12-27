// MIS PLAZAS. Quien se apunta a un grupo lleva su plaza en su propio móvil: al volver a la web ve su día y puede cambiarlo o dejarlo libre.
// Solo guarda la clase y la llave de esa plaza; ni nombre ni contacto. Cada cambio avisa con el evento «sml:plazas».
import { claseDe } from './Grupos.js';

const CLAVE = 'sml-mis-plazas';
let enMemoria = '[]'; // si el navegador no deja guardar, sirve durante la visita

export function leerPlazas() {
  let texto = enMemoria;
  try { texto = window.localStorage.getItem(CLAVE) ?? enMemoria; } catch { /* sin almacenamiento */ }
  try { return JSON.parse(texto).map(({ llave, clase }) => ({ llave, clase: claseDe(clase) })).filter((p) => p.llave && p.clase); } catch { return []; }
}
export function guardarPlazas(plazas) {
  enMemoria = JSON.stringify(plazas.map(({ llave, clase }) => ({ llave, clase: clase.id })));
  try { window.localStorage.setItem(CLAVE, enMemoria); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new Event('sml:plazas'));
}

// Desde el calendario del móvil: «/?plaza=metro-sabado|2027-01-02|llave». Guarda la plaza, limpia la dirección y devuelve la clase.
export function plazaDelEnlace() {
  const enlace = new URLSearchParams(window.location.search).get('plaza');
  if (enlace === null) return null;
  window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  const [grupo, dia, llave] = enlace.split('|');
  const clase = claseDe(`${grupo}|${dia}`);
  if (!clase || !llave) return null;
  guardarPlazas([...leerPlazas().filter((p) => p.clase.id !== clase.id), { llave, clase }]);
  return clase;
}
