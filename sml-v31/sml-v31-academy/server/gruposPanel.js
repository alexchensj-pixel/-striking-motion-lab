// PANEL DEL ENTRENADOR · grupos: quién empieza cada día, quién busca grupo en cada barrio y cuánta gente fija tiene cada grupo.
// Lleva nombres y contactos: solo sale por su panel privado (server/miSml.js), nunca por la API pública.
import { claveDe, plazasDe, vale } from './demand.js';
import { diaNombre, fechaLarga, frecuenciaNombre, grupoActivo, GRUPOS_ACTIVOS, horaFin, relojMadrid, zonaNombre } from '../src/Data/Grupos.js';

const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const enLista = (dias) => mayuscula(new Intl.ListFormat('es').format(dias.map((d) => diaNombre(d).toLowerCase())));
const juntar = (lista, clave) => [...lista.reduce((m, e) => m.set(clave(e), [...(m.get(clave(e)) ?? []), e]), new Map()).entries()];
const persona = (e, pide) => ({ envio: e.envio, nombre: e.nombre, contacto: e.contacto, ...(pide ? { pide } : {}) });

export async function verGrupos(almacen, ahora = Date.now()) {
  const [registros, fijas] = await Promise.all([almacen.leer(), almacen.fijas()]);
  const hoy = relojMadrid(ahora).slice(0, 10);
  const envios = new Map(); // un envío = una persona, aunque haya marcado varios días
  registros.filter(vale).forEach((r) => { const e = envios.get(r.envio) ?? { ...r, dias: [] }; e.dias.push(r.dia); envios.set(r.envio, e); });
  const todos = [...envios.values()];
  return {
    clases: juntar(todos.filter((e) => e.grupo && e.empieza >= hoy), claveDe).map(([id, gente]) => {
      const [{ grupo, empieza, hora, zona }] = gente;
      const g = grupoActivo(grupo);
      return { id, orden: `${empieza}T${hora}`, titulo: `${mayuscula(fechaLarga(empieza))}, de ${hora} a ${horaFin(hora)}`, detalle: [g?.ubicacion ?? zonaNombre(zona), g && `${gente.length} de ${plazasDe(g, fijas)} plazas`].filter(Boolean).join(' · '), personas: gente.map((e) => persona(e)) };
    }).sort((a, b) => a.orden.localeCompare(b.orden)),
    zonas: juntar(todos.filter((e) => !e.grupo), (e) => e.zona).map(([zona, gente]) => ({
      id: zona, titulo: `Buscan grupo en ${zonaNombre(zona)}`, detalle: `${gente.length} ${gente.length === 1 ? 'persona' : 'personas'}`,
      personas: gente.map((e) => persona(e, [`${enLista(e.dias)} a las ${e.hora}`, frecuenciaNombre(e.frecuencia), e.sitio].filter(Boolean).join(' · '))),
    })).sort((a, b) => b.personas.length - a.personas.length),
    fijas: GRUPOS_ACTIVOS.filter((g) => g.estado === 'abierto').map((g) => ({ id: g.id, sitio: g.ubicacion, cuando: `${g.diasTexto} · ${g.hora}`, fijas: g.capacidad - plazasDe(g, fijas), capacidad: g.capacidad })),
  };
}

// { quitar: envio } → esa persona sale y su plaza vuelve a la web. { grupo, fijas } → cuánta gente viene ya cada semana.
// Devuelve la lista al día, o null si el cambio no tiene sentido (ya no estaba, grupo cerrado, número raro).
export async function cambiarGrupos({ quitar, grupo, fijas } = {}, almacen, ahora = Date.now()) {
  if (quitar) {
    const registros = await almacen.leer();
    const quedan = registros.filter((r) => r.envio !== quitar);
    if (quedan.length === registros.length) return null;
    await almacen.escribir(quedan);
  } else {
    const g = grupoActivo(grupo);
    if (!g || !Number.isInteger(fijas) || fijas < 0 || fijas > g.capacidad) return null;
    await almacen.guardarFijas({ ...(await almacen.fijas()), [g.id]: fijas });
  }
  return verGrupos(almacen, ahora);
}
