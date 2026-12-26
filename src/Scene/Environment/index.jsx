import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { anchorZ } from '../Camera/waypoints.js';
import { chapters } from '../../Data/Content.js';
import { scrollState } from '../Transitions/scrollState.js';
import { Pillars, Room, Reels, Archive, Door } from './blockouts.jsx';
import EntradaWorld from './Entrada/EntradaWorld.jsx';
import BridgeHall from './Bridge/BridgeHall.jsx';

// La nave Bridge es la siguiente experiencia, no parte del primer encuadre.
// Se monta al acercarse al final de Entrada para que su foto y sus dos vídeos no
// compitan con la carga inicial. Una vez preparada, permanece montada para que
// volver atrás/adelante no reinicie la escena ni altere la continuidad visual.
function DeferredBridgeHall() {
  const [shouldMount, setShouldMount] = useState(false);

  useFrame(() => {
    if (shouldMount) return;
    const introProgress = scrollState.segments['entrada'] ?? 0;
    if (introProgress >= 0.9) setShouldMount(true);
  });

  return shouldMount ? <BridgeHall transitionOnly /> : null;
}
// BridgeHall (Environment/Bridge/) es el recinto 3D del Bridge (Tyson / McGregor, foto de la nave). No es un capÃ­tulo: se monta una sola vez,
// en coordenadas de mundo, y solo es visible durante el tramo del umbral HOME â EXPLORE que ocupa el Bridge (ver su useFrame).

const blockouts = {
  'entrada': EntradaWorld, // Escena 01 real (corredor, portales, tÃ­tulo 3Dâ¦) â ver Environment/Entrada/
  'character-select': Pillars,
  'asesoria-lab': Room,
  'slot': Reels,
  'proof-chen': Archive,
  'reserva': Door,
};

// Suelo/retÃ­cula globales de los blockouts 02â06. Empiezan DESPUÃS del corredor de la Escena 01 (Z â¤ -50),
// que trae su propio suelo tÃ©cnico: asÃ­ la retÃ­cula 2 m Ã 2 m no se superpone a las lÃ­neas mÃ©tricas del corredor.
export default function Environment() {
  return (
    <>
      <gridHelper args={[300, 150, '#1b2233', '#0e1320']} position={[0, 0, -200]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -200]}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#07090d" roughness={1} />
      </mesh>
      <DeferredBridgeHall />
      {chapters.map((c, i) => {
        const B = blockouts[c.id];
        return (
          <group key={c.id} position={[0, 0, anchorZ(i)]}>
            <B />
          </group>
        );
      })}
    </>
  );
}
