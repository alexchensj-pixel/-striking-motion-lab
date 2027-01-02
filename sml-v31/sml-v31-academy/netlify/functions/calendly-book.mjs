// POST /api/calendly/book → crea la reserva en Calendly. Calendly manda la confirmación al correo del cliente.
import { clasesDeGrupo } from '../../server/gruposAlmacen.js';
import { API, cuerpo, diagnostico, enlaces, OCUPADA, rechazo, sinGrupo, sobraLaNota, validar } from '../../server/reserva.mjs';

const json = (status, data) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Método no permitido.' });
  const token = Netlify.env.get('CALENDLY_API_TOKEN');
  if (!token) return json(503, { codigo: 'calendly', error: 'La conexión de reservas no está configurada.' });

  let body;
  try { body = await request.json(); } catch { return json(400, { codigo: 'datos', error: 'Solicitud no válida.' }); }
  // Trampa antispam: si viene rellena, no se reserva nada.
  if (String(body?.website || '').trim()) return json(202, { ok: true });
  const datos = validar(body);
  if (datos.error) return json(400, { codigo: 'datos', error: datos.error });
  // La página puede llevar un rato abierta y el entrenador haber puesto un grupo a esa hora.
  if (!sinGrupo(datos.start, await clasesDeGrupo())) return json(409, OCUPADA);

  const pedir = async (contenido) => {
    const response = await fetch(`${API}/invitees`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(contenido) });
    return { ok: response.ok, status: response.status, payload: await response.json().catch(() => ({})) };
  };

  let respuesta;
  let sinNota = false; // la reserva entra, pero sin el sitio ni el teléfono: la web se lo dice al cliente
  try {
    respuesta = await pedir(cuerpo(datos));
    if (!respuesta.ok && sobraLaNota(respuesta.status, respuesta.payload)) { sinNota = true; respuesta = await pedir(cuerpo(datos, '')); }
  } catch (error) {
    console.error('[calendly-book] Sin conexión con Calendly', { error_name: typeof error?.name === 'string' ? error.name.slice(0, 80) : 'Error' });
    return json(502, { codigo: 'calendly', error: 'No se ha podido confirmar la reserva desde aquí.' });
  }

  if (!respuesta.ok) {
    // El motivo técnico se queda en el registro y en `diagnostic`; el cliente lee una frase normal.
    const motivo = diagnostico(respuesta.status, respuesta.payload);
    console.error('[calendly-book] Calendly rechazó la reserva', motivo);
    return json(respuesta.status >= 500 ? 502 : respuesta.status, { ...rechazo(respuesta.status, respuesta.payload), diagnostic: { provider: 'Calendly', ...motivo } });
  }
  return json(201, { ok: true, sinNota, ...enlaces(respuesta.payload) });
};
