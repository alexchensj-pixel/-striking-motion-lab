import { useFrame, useThree } from '@react-three/fiber';
import { useState } from 'react';
import { anchorZ } from '../Scene/Camera/waypoints.js';
import { chapters } from '../Data/Content.js';
import {
  Room,
  Reels,
  Archive,
  Door,
} from '../Scene/Environment/blockouts.jsx';
import EntradaWorld from '../Scene/Environment/Entrada/EntradaWorld.jsx';
import BridgeHall from '../Scene/Environment/Bridge/BridgeHall.jsx';
import TransitionSpine from '../Scene/Environment/TransitionSpine.jsx';
import SpatialSpine from './SpatialSpine.jsx';

// Keep every original spatial room mounted throughout the camera journey.
// The original SML environment keeps these rooms alive so transitions never expose empty stretches.
const blockouts = {
  entrada: EntradaWorld,
  'asesoria-lab': Room,
  slot: Reels,
  'proof-chen': Archive,
  reserva: Door,
};

export default function MemoryEnvironment() {
  const { size, camera } = useThree();
  const [centerChapter, setCenterChapter] = useState(0);

  // Keep the current room and its neighbors mounted so transitions overlap,
  // instead of constructing all six chapter environments at the first frame.
  useFrame(() => {
    const z = camera.position.z;
    let nearest = 0;
    let nearestDistance = Infinity;
    for (let i = 0; i < chapters.length; i += 1) {
      const distance = Math.abs(z - anchorZ(i));
      if (distance < nearestDistance) {
        nearest = i;
        nearestDistance = distance;
      }
    }
    setCenterChapter((current) => current === nearest ? current : nearest);
  });

  const portrait = size.width / Math.max(1, size.height) < 0.8;
  const backdropFloorY = portrait ? -0.9 : 0;
  return (
    <>
      <gridHelper args={[300, 150, '#1b2233', '#0e1320']} position={[0, backdropFloorY, -200]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, backdropFloorY - 0.02, -200]}>
        {/* Subdividido: un plano de 300 m con solo 2 triángulos que cruzan el plano cercano y el lejano de la cámara hace que algunas GPU móviles (iOS) descarten medio triángulo y dejen un hueco negro en pantalla. */}
        <planeGeometry args={[300, 300, 60, 60]} />
        <meshStandardMaterial color="#07090d" roughness={1} />
      </mesh>
      {/* Monumental industrial hall: Entrada â Character Select. */}
      <BridgeHall transitionOnly />
      {/* A real architectural connector now closes the former empty gap: Character Select â training lab. */}
      <TransitionSpine />
      {/* Nave estructural continua: conecta fÃ­sicamente todas las estancias del recorrido. */}
      <SpatialSpine />
      {chapters.map(({ id }, index) => {
        if (Math.abs(index - centerChapter) > 1) return null;
        const Blockout = blockouts[id];
        if (!Blockout) return null;
        return (
          <group key={id} position={[0, 0, anchorZ(index)]}>
            <Blockout />
          </group>
        );
      })}
    </>
  );
}
