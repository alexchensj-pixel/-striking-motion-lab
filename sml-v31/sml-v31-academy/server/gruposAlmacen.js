// ALMACÉN DE GRUPOS (Netlify Blobs). Lo comparten la API pública (netlify/functions/grupos.mjs) y el panel del entrenador (mi-sml-me.mjs).
import { getStore } from '@netlify/blobs';
import { deRespaldo, leerAgenda } from './agenda.js';

export function almacenGrupos() {
  const store = getStore('sml-grupos');
  // Lectura al momento: con la normal, una solicitud recién guardada puede tardar un minuto en verse y la siguiente la borraría.
  const lista = async (clave) => {
    const leer = (opciones) => store.get(clave, { type: 'json', ...opciones });
    return (await leer({ consistency: 'strong' }).catch((error) => { if (error?.name !== 'BlobsConsistencyError') throw error; return leer(); })) ?? [];
  };
  const guardar = (clave, valor) => store.setJSON(clave, valor);
  return {
    lista, guardar,
    leer: () => lista('solicitudes'), escribir: (r) => guardar('solicitudes', r),
    horas: () => lista('horas'), guardarHoras: (h) => guardar('horas', h), // quien no encuentra hora para su sesión individual
    fijas: () => lista('fijas'), guardarFijas: (f) => guardar('fijas', f), // gente que ya viene cada semana: { 'metro-domingo': 2 }
    // Los grupos abiertos, del calendario del entrenador. `alMomento`: sin esperar los minutos que vale la copia (al apuntarse y en su panel).
    clases: (ahora = Date.now(), alMomento = false) => leerAgenda({ leer: () => store.get('calendario', { type: 'json' }), guardar: (c) => guardar('calendario', c) }, { ahora, ...(alMomento ? { fresca: 0 } : {}) }),
  };
}

// Para la sesión privada: las clases de los grupos, que son horas en las que el entrenador ya está ocupado. Si algo falla, se puede reservar igual.
export async function clasesDeGrupo() {
  try { return await almacenGrupos().clases(); }
  catch (error) { console.error('grupos: sin almacén para mirar el calendario', error?.name || 'desconocido'); return deRespaldo(); }
}
