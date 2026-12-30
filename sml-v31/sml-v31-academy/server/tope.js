// Cuántas preguntas al día puede hacerle al entrenador IA quien aprende a distancia. Se cuenta aparte de la conversación: borrarla no da más.
export const PREGUNTAS_AL_DIA = 20;
export async function apuntaPregunta(store, sub, ahora = new Date()) {
  const clave = `students/${encodeURIComponent(sub)}/uso.json`, dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora);
  const de = (o) => store.get(clave, { type: 'json', ...o }), antes = await de({ consistency: 'strong' }).catch((e) => { if (e?.name !== 'BlobsConsistencyError') throw e; return de(); });
  const van = antes?.dia === dia ? antes.van : 0; if (van >= PREGUNTAS_AL_DIA) return false;
  await store.setJSON(clave, { dia, van: van + 1 }); return true;
}
