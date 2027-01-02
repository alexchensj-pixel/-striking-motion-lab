// HORAS LIBRES de la sesión individual, siempre en hora de Madrid. Las usan el calendario (Calendly.jsx) y «¿No encuentras un horario que te encaje?» (OtraHora.jsx).
export const MADRID = "Europe/Madrid";
export const DIA = 86_400_000;
const MAX_TRAMO = 31 * DIA; // lo máximo que Calendly devuelve de una vez
const formato = (opciones) => { const f = new Intl.DateTimeFormat("es-ES", { timeZone: MADRID, ...opciones }); return (fecha) => f.format(fecha); };
export const mesTexto = formato({ month: "long", year: "numeric" });
export const diaTexto = formato({ weekday: "long", day: "numeric", month: "long" });
export const horaTexto = formato({ hour: "2-digit", minute: "2-digit", hour12: false });
export const claveDia = (() => { const f = new Intl.DateTimeFormat("en-CA", { timeZone: MADRID, year: "numeric", month: "2-digit", day: "2-digit" }); return (fecha) => f.format(fecha); })();
export const mediodia = (clave) => new Date(`${clave}T12:00:00Z`); // a mediodía el cambio de hora no mueve el día
export const cuando = (iso) => `${diaTexto(new Date(iso)).replace(",", "")} a las ${horaTexto(new Date(iso))}`;

async function pedir(desde, hasta, signal) {
  const response = await fetch(`/api/calendly/availability?start=${encodeURIComponent(new Date(desde).toISOString())}&end=${encodeURIComponent(new Date(hasta).toISOString())}`, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("calendario");
  return (await response.json()).collection || [];
}
// Todo lo que hay entre dos fechas, de una vez y siempre desde ahora.
export async function cargar(inicio, fin, signal) {
  const tramos = [];
  for (let t = Math.max(inicio.getTime(), Date.now() + 60_000); t < fin.getTime(); t += MAX_TRAMO) tramos.push(pedir(t, Math.min(t + MAX_TRAMO, fin.getTime()), signal));
  return (await Promise.all(tramos)).flat()
    .filter((x) => x.status === "available" && new Date(x.start_time) > new Date())
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
}
// Cada día con sus horas: { iso, texto: «19:00», hora: 19 }.
export function porDia(libres) {
  const dias = new Map();
  libres.forEach(({ start_time: iso }) => { const fecha = new Date(iso), dia = claveDia(fecha), texto = horaTexto(fecha); dias.set(dia, [...(dias.get(dia) || []), { iso, texto, hora: Number(texto.slice(0, 2)) }]); });
  return dias;
}
// Calendly ofrece una hora cada 15 minutos. De entrada se enseña la primera libre de cada hora.
export const unaPorHora = (horas) => horas.filter((h, i) => i === 0 || h.hora !== horas[i - 1].hora);
