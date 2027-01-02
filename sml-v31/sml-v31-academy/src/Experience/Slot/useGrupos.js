// LOS GRUPOS, pedidos una sola vez para la tarjeta de precios, el buscador y el formulario: lo que cambia en uno se ve en los otros.
import { useEffect, useSyncExternalStore } from 'react';
import { cargarDemanda } from '../../Data/gruposApi.js';
import { llavesGuardadas, ponerAlDia } from '../../Data/misPlazas.js';

const AL_PRINCIPIO = { clases: null, combinaciones: [], fallo: false }; // clases null = cargando
let estado = AL_PRINCIPIO;
const oyentes = new Set();
const escuchar = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
const poner = (nuevo) => { estado = { ...estado, ...nuevo }; oyentes.forEach((f) => f()); };

async function cargar() {
  const llaves = llavesGuardadas();
  try {
    const d = await cargarDemanda(llaves);
    ponerAlDia(llaves, d.mias);
    poner({ clases: d.clases, combinaciones: d.combinaciones, fallo: false });
  } catch { poner({ fallo: true }); }
}
// Si ya se están pidiendo, se espera a que lleguen y se piden otra vez: quien acaba de apuntarse tiene que ver su plaza.
let enCurso = null;
let siguiente = null;
export function recargarGrupos() {
  if (!enCurso) { enCurso = cargar().finally(() => { enCurso = null; }); return enCurso; }
  siguiente ??= enCurso.then(() => { siguiente = null; return recargarGrupos(); });
  return siguiente;
}

// `pedir`: se cargan al hacer falta y cada vez que la persona vuelve a la pestaña.
export function useGrupos(pedir = false) {
  const g = useSyncExternalStore(escuchar, () => estado, () => AL_PRINCIPIO);
  useEffect(() => {
    if (!pedir) return undefined;
    recargarGrupos();
    window.addEventListener('focus', recargarGrupos);
    return () => window.removeEventListener('focus', recargarGrupos);
  }, [pedir]);
  return g;
}
