// GET /api/calendly/availability?start=…&end=… → horas libres de la sesión privada (hasta 31 días por consulta).
// Calendly ya quita lo que el entrenador tiene en su Google Calendar; aquí se quitan además las clases de los grupos.
import { clasesDeGrupo } from '../../server/gruposAlmacen.js';
import { API, EVENTO, sinGrupo, tramo } from '../../server/reserva.mjs';

const json = (status, data) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (request) => {
  if (request.method !== 'GET') return json(405, { error: 'Método no permitido.' });
  // La clave de Calendly solo vive en el servidor.
  const token = Netlify.env.get('CALENDLY_API_TOKEN');
  if (!token) return json(503, { error: 'La conexión de reservas no está configurada.' });

  const url = new URL(request.url);
  const pedido = tramo(url.searchParams.get('start'), url.searchParams.get('end'));
  if (pedido.error) return json(400, { error: pedido.error });
  if (pedido.vacio) return json(200, { collection: [] });

  const params = new URLSearchParams({ event_type: EVENTO, start_time: pedido.start.toISOString(), end_time: pedido.end.toISOString() });
  try {
    const [response, clases] = await Promise.all([
      fetch(`${API}/event_type_available_times?${params}`, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }),
      clasesDeGrupo(),
    ]);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('[calendly-availability] Calendly respondió con error', { status: response.status });
      return json(response.status >= 500 ? 502 : response.status, { error: 'No se ha podido cargar el calendario.' });
    }
    return json(200, { collection: (payload.collection || []).filter((h) => sinGrupo(h.start_time, clases)).map(({ start_time, status }) => ({ start_time, status })) });
  } catch (error) {
    console.error('[calendly-availability] Sin conexión con Calendly', { error_name: typeof error?.name === 'string' ? error.name.slice(0, 80) : 'Error' });
    return json(502, { error: 'No se ha podido cargar el calendario.' });
  }
};
