import { useEffect, useState } from 'react';
import { fechaLarga } from '../Data/Grupos.js';
import { noContarme } from '../Data/visita.js';

// PANEL DEL ENTRENADOR · cuánta gente llega a cada paso de la reserva y dónde se queda. Son cifras sueltas: no se sabe quién es nadie (server/visitas.js).
const FUENTES = { google: 'Google', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', whatsapp: 'WhatsApp', ia: 'ChatGPT y otras IA', directo: 'directas', interna: 'la Academia o Mi SML', otra: 'otras webs' };
const POCAS = 30; // con menos visitas, una frase con conclusiones engaña
const cuenta = (n, uno, varios) => n > 0 && `${n} ${n === 1 ? uno : varios}`;

export default function Visitas({ web }) {
  const [dias, setDias] = useState(28);
  useEffect(noContarme, []);
  const { visitas, movil, camino, sueltos, fuentes } = web[dias];
  const pasos = [['Entran en tu web', visitas], ['Llegan a los precios', camino.precios], ['Miran el calendario', camino.calendario], ['Eligen una hora', camino.hora], ['Reservan', camino.reserva]];
  // Que mucha gente entre y se vaya es lo normal en cualquier web: lo que cuenta es dónde se queda quien ya se ha interesado.
  const [pierde, donde] = [[camino.precios - camino.calendario, 'ven los precios y no llegan al calendario'], [camino.calendario - camino.hora, 'miran el calendario y no eligen hora'], [camino.hora - camino.reserva - sueltos.calendly, 'eligen hora y no terminan']].sort((a, b) => b[0] - a[0])[0];
  const aparte = [cuenta(sueltos.plaza, 'se apunta a un grupo', 'se apuntan a un grupo'), cuenta(sueltos.barrio, 'pide grupo en su barrio', 'piden grupo en su barrio'), cuenta(sueltos.otrahora, 'busca hora por sus días', 'buscan hora por sus días'), cuenta(sueltos.calendly, 'sigue en Calendly', 'siguen en Calendly'), cuenta(sueltos.sanblas, 'entra en la página de San Blas-Canillejas', 'entran en la página de San Blas-Canillejas')].filter(Boolean);

  return <section className="msml__section" aria-labelledby="msml-visitas-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">TU WEB</span><h2 id="msml-visitas-title">De la visita a la reserva</h2></div>
      <div className="msml__periodo" role="group" aria-label="Periodo">{[7, 28].map((n) => <button key={n} type="button" aria-pressed={dias === n} onClick={() => setDias(n)}>{n} días</button>)}</div></div>
    {!visitas ? <p className="msml__routine-help">Todavía no hay visitas en estos días. Saldrán aquí solas.</p> : <>
      <ol className="msml__camino">{pasos.map(([nombre, n]) => <li key={nombre}><span>{nombre}</span><b>{n}</b><i aria-hidden="true"><i style={{ width: `${Math.min(1, n / visitas) * 100}%` }} /></i></li>)}</ol>
      {visitas >= POCAS && pierde > 0 && <p><strong>Donde más se queda la gente:</strong> {pierde} {donde}.</p>}
      {sueltos.fallo > 0 && <p className="msml__apuntados-aviso">En {sueltos.fallo} {sueltos.fallo === 1 ? 'visita' : 'visitas'} la reserva ha dado error y no se ha guardado.</p>}
      <ul className="msml__camino-mas">
        <li>Vienen de: {fuentes.map(([f, n]) => `${FUENTES[f] ?? f} ${n}`).join(' · ')}</li>
        <li>Con el móvil: {movil} de {visitas}</li>
        {aparte.length > 0 && <li>Además: {aparte.join(' · ')}</li>}
        <li>{web.empieza && `Se cuenta desde el ${fechaLarga(web.empieza)}. `}Tus visitas desde este aparato no cuentan.</li>
      </ul>
    </>}
  </section>;
}
