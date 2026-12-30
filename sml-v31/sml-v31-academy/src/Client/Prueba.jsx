import { useState } from 'react';
import Sala from './entrenador/Sala.jsx';
import { minutos, prueba } from './entrenador/sesion.js';
import { despierta } from './entrenador/voz.js';

const RONDAS = prueba();
// Las manoplas sin cuenta: el primer combo del curso, en dos rondas. No guarda nada. `alSeguir`: lo que se le ofrece al acabar.
export default function Prueba({ abierta = false, children }) {
  const [sala, setSala] = useState(false), [hecha, setHecha] = useState(false), [callado, setCallado] = useState(false);
  return <>
    {hecha ? children : <button type="button" className={`msml__btn${abierta ? '' : ' msml__btn--ghost'}`} onClick={() => { despierta('Prepárate.'); setSala(true); }}>Probar las manoplas · {minutos(RONDAS)} min</button>}
    {sala && <Sala rondas={RONDAS} zurdo={false} callado={callado} alCallar={setCallado} alCerrar={() => setSala(false)} alApuntar={() => setHecha(true)} alGrabar={() => {}} luego={null} sesiones={0} />}
  </>;
}
