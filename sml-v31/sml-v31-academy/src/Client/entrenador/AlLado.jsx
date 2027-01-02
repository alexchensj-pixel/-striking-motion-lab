import { useState } from 'react';
import { useGustos } from './gustos.js';
import SalaJuntos from './SalaJuntos.jsx';
import { calla, despierta } from './voz.js';

// El botón que abre una clase con su vídeo y el entrenador 3D a la vez. Sirve en «Fuerza» y dentro de la lección.
export default function AlLado({ clase, alLeccion, className, children, ...resto }) {
  const [gustos, gusto] = useGustos(), [abierta, setAbierta] = useState(false);
  return <><button type="button" className={className} {...resto} onClick={() => { calla(Boolean(gustos.callado)); despierta('Prepárate.'); setAbierta(true); }}>{children}</button>
    {abierta && <SalaJuntos clase={clase} zurdo={gustos.zurdo} callado={Boolean(gustos.callado)} alCallar={(callado) => gusto({ callado })} alCerrar={() => setAbierta(false)} alLeccion={alLeccion} />}</>;
}
