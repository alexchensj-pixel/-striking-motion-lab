// ALMACÉN DE GRUPOS (Netlify Blobs). Lo comparten la API pública (netlify/functions/grupos.mjs) y el panel del entrenador (mi-sml-me.mjs).
import { getStore } from '@netlify/blobs';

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
    fijas: () => lista('fijas'), guardarFijas: (f) => guardar('fijas', f), // gente que ya viene cada semana: { 'metro-sabado': 2 }
  };
}
