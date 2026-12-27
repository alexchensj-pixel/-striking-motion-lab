// Cada solicitud de grupo entra sola en el CRM de SML (Airtable, tabla «Contactos»), que es donde la ve el entrenador.
// Así el cliente termina en la web y no tiene que escribir a nadie.
// Regla: una ficha que ya existe NUNCA se cambia; solo se le añade una línea en «Notas».
import { CAPACIDAD } from './demand.js';
import { diaNombre, fechaLarga, frecuenciaNombre, grupoActivo, GRUPOS_ACTIVOS, relojMadrid, zonaNombre } from '../src/Data/Grupos.js';

const esMail = (c) => c.includes('@');
const nueve = (c) => c.replace(/\D/g, '').slice(-9);
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const enLista = (dias) => new Intl.ListFormat('es').format(dias.map((d) => diaNombre(d).toLowerCase()));
const comillas = (t) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const van = ({ dia, solicitudes: n }) => (n < 2 ? 'Es la primera persona en ese horario.' : `Ya son ${n}${n < CAPACIDAD ? ` de ${CAPACIDAD}` : ''} los ${diaNombre(dia).toLowerCase()}${/o$/.test(dia) ? 's' : ''}${n < CAPACIDAD ? '' : ': ya hay gente para el grupo'}.`);

// Lo que lee el entrenador en «Notas»: qué ha pedido, cuándo y dónde. También si después cambia de día o deja su plaza.
export function apunte(s) {
  const hoy = relojMadrid(Date.parse(s.fecha)).slice(0, 10).split('-').reverse().join('/');
  const g = GRUPOS_ACTIVOS.find((x) => x.id === s.grupo);
  const pide = g
    ? [s.deja ? `Deja libre su plaza del grupo de ${g.ubicacion}: no viene el ${fechaLarga(s.empieza)}.`
      : s.antes ? `Cambia de día en el grupo de ${g.ubicacion}: del ${fechaLarga(s.antes.empieza)} al ${fechaLarga(s.empieza)} a las ${g.hora}.`
        : `Se apunta al grupo de ${g.ubicacion}. Empieza el ${fechaLarga(s.empieza)} a las ${g.hora}.`,
      s.tarde && 'Avisa con menos de 24 h.']
    : [`Busca grupo en ${zonaNombre(s.zona)}: ${enLista(s.dias)} a las ${s.hora}, ${frecuenciaNombre(s.frecuencia)}.`,
      s.sitio && `Sitio que le viene bien: ${s.sitio}.`,
      s.mejor && van(s.mejor)];
  return [`Web, ${hoy}.`, ...pide, esMail(s.contacto) && `Email: ${s.contacto}`].filter(Boolean).join(' ');
}

// Ficha nueva. Los nombres de las opciones son los que ya tiene la tabla: no se crea ninguna.
// El email no va en «Email Mi SML»: ese campo da acceso a la zona de alumnos.
export function ficha(s) {
  const g = s.grupo && grupoActivo(s.grupo);
  return {
    Nombre: s.nombre,
    ...(esMail(s.contacto) ? {} : { 'Teléfono': s.contacto }),
    Zona: g ? g.ubicacion : zonaNombre(s.zona),
    Disponibilidad: g ? `${g.diasTexto} ${g.hora}` : `${mayuscula(enLista(s.dias))} ${s.hora}`,
    Notas: apunte(s),
    Origen: 'Web',
    Estado: 'Nuevo',
    Formato: 'Grupo reducido',
    Frecuencia: `${s.frecuencia}x semana`,
  };
}
const OPCIONES = ['Origen', 'Estado', 'Formato', 'Frecuencia'];

// Misma persona = mismo teléfono (nueve últimas cifras) o el email que ya consta en su ficha.
export const filtro = (contacto) => (esMail(contacto)
  ? `OR(LOWER({Email Mi SML}&'')='${comillas(contacto.toLowerCase())}',FIND('${comillas(contacto.toLowerCase())}',LOWER({Notas}&'')))`
  : `RIGHT(REGEX_REPLACE({Teléfono}&'','[^0-9]',''),9)='${nueve(contacto)}'`);

async function airtable(ruta, metodo = 'GET', campos) {
  const base = String(process.env.AIRTABLE_BASE_ID || '').trim();
  const token = String(process.env.AIRTABLE_TOKEN || '').trim();
  if (!base || !token) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const r = await fetch(`https://api.airtable.com/v0/${encodeURIComponent(base)}/Contactos${ruta}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(campos ? { body: JSON.stringify({ fields: campos }) } : {}),
    signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw Object.assign(new Error('Airtable'), { code: `AIRTABLE_HTTP_${r.status}`, status: r.status });
  return r.json();
}

// Devuelve 'nueva' o 'anotada'. Si Airtable no responde, lanza el error y quien llama la deja en la lista de pendientes.
export async function guardarEnCrm(s) {
  let ya = null;
  try {
    const q = new URLSearchParams({ filterByFormula: filtro(s.contacto), maxRecords: '1' });
    q.append('fields[]', 'Notas');
    ya = (await airtable(`?${q}`)).records?.[0] || null;
  } catch (error) {
    if (error.status !== 422) throw error; // si lo que falla es la búsqueda, mejor una ficha repetida que una solicitud perdida
  }
  if (ya) {
    const linea = apunte(s);
    const notas = String(ya.fields?.Notas ?? '').trimEnd();
    if (!notas.includes(linea)) await airtable(`/${encodeURIComponent(ya.id)}`, 'PATCH', { Notas: notas ? `${notas}\n\n${linea}` : linea });
    return 'anotada';
  }
  if (s.deja) return 'anotada'; // ya no hay ficha que anotar: no se crea una para alguien que no viene
  const campos = ficha(s);
  try { await airtable('', 'POST', campos); }
  catch (error) {
    // Alguna opción de la tabla ha cambiado de nombre: se guarda igual, solo con los textos.
    if (error.status !== 422) throw error;
    await airtable('', 'POST', Object.fromEntries(Object.entries(campos).filter(([k]) => !OPCIONES.includes(k))));
  }
  return 'nueva';
}
