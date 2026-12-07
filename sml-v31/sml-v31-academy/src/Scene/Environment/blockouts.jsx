import { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, BufferAttribute, Color, EdgesGeometry, MathUtils } from 'three';
import { useStore } from '../../App/store.js';
import { disciplines } from '../../Data/Disciplines.js';
import { getCharactersReveal, scrollState, isExploreActive } from '../Transitions/scrollState.js';
import Fighter from './Fighter.jsx';
import RosterGroup from './RosterGroup.jsx';
import ModeStations from './ModeStations.jsx';
import { CELL, cellX, layoutK, portraitAmount, exploreLayoutAspect } from './cells.js';
import { ROOM, PLATFORM, roomEdgeTone, platformEdgeTone } from './Room/roomSpec.js';
import RoomArchitecture from './Room/RoomArchitecture.jsx';
import LabGear from './Room/LabGear.jsx';
import FinishedFloor from './Floor/FinishedFloor.jsx';
import { getFloorGain } from './Floor/floorGain.js';
import Door from './Door/Door.jsx';
import { StageFrame, PlinthDetail } from './Stage/StageArchitecture.jsx';
import SelectionMachine from './Machine/SelectionMachine.jsx';
import HybridRack from './Slot/HybridRack.jsx';
import SlotHall from './Slot/SlotHall.jsx';
import { getArchiveGain } from './Machine/machineGain.js';
import { getRoomGain } from './Room/roomGain.js';
import ArchiveArchitecture from './Archive/ArchiveArchitecture.jsx';
import { ARCHIVE, slabX } from './Archive/archiveSpec.js';
import { stepBlend, stepOf, ARCHIVE_STATION_SLABS } from '../Camera/waypoints.js';

// Aristas luminosas de cada estancia (WireBox). Ya NO son el blockout: cada volumen tiene su cuerpo, material y luz por dentro
// (Room/, Stage/, Archive/, Floor/, Door/) y estas líneas quedan como el filo exterior de su arquitectura, con la misma
// posición y proporción de siempre.
export const WireBox = forwardRef(function WireBox(
  { size = [1, 1, 1], position = [0, 0, 0], color = '#4a5a7a', opacity = 0.8, tone },
  ref
) {
  const geo = useMemo(() => new BoxGeometry(...size), [size.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  // `tone` (opcional): función (p, q) → [tp, tq] con el brillo relativo (0..1) de los dos extremos de cada arista.
  // Las MISMAS 12 aristas, solo con intensidad distinta según su función (estructural / profundidad / suelo). Sin
  // `tone` el comportamiento es exactamente el de siempre (Reels, Archive, etc. no cambian).
  const toned = useMemo(() => {
    if (!tone) return null;
    const e = new EdgesGeometry(geo);
    const pos = e.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 2) {
      const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
      const q = [pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)];
      const [tp, tq] = tone(p, q, size);
      col.set([tp, tp, tp], i * 3);
      col.set([tq, tq, tq], (i + 1) * 3);
    }
    e.setAttribute('color', new BufferAttribute(col, 3));
    return e;
  }, [geo, tone]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <lineSegments position={position} geometry={toned ?? undefined}>
      {!toned && <edgesGeometry args={[geo]} />}
      <lineBasicMaterial ref={ref} color={color} transparent opacity={opacity} vertexColors={!!toned} />
    </lineSegments>
  );
});

// 03 — consulta / laboratorio: las MISMAS dos cajas de siempre (marco 16 × 5 × 22 y plataforma 4 × 1 × 1,6; cotas en
// Room/roomSpec.js, idénticas a las anteriores). Sus líneas siguen aquí, con intensidad distinta según su función;
// el volumen, los materiales y la luz los aporta RoomArchitecture por dentro de esas mismas aristas.
export function Room() {
  // Las aristas de la sala se apagan con la MISMA ganancia que su cuerpo (getRoomGain): fuera de la 03 no quedan marcos flotando.
  const mats = useRef([]);
  const lastGain = useRef(null);
  useFrame(() => {
    const g = getRoomGain();
    // Once fully faded out, stop updating hidden-room materials every frame.
    if (g === 0 && lastGain.current === 0) return;
    lastGain.current = g;
    // La plataforma de la máquina respira con la cámara: más viva cuando se asienta en un módulo, más tenue mientras planea al siguiente.
    const { e } = stepBlend(scrollState.segments['asesoria-lab'] ?? 0, 5);
    const pulse = 1 - 4 * e * (1 - e);
    mats.current.forEach((m, i) => {
      if (!m) return;
      m.opacity = (i === 1 ? 0.6 + 0.4 * pulse : 1) * 0.9 * g;
    });
  });
  return (
    <group>
      <WireBox ref={(el) => (mats.current[0] = el)} size={ROOM.size} position={ROOM.position} color="#7186a8" opacity={0} tone={roomEdgeTone} />
      <WireBox ref={(el) => (mats.current[1] = el)} size={PLATFORM.size} position={PLATFORM.position} color="#7186a8" opacity={0} tone={platformEdgeTone} />
      <RoomArchitecture />
      {/* Centro del laboratorio: sacos bajo las luminarias de x = ±6 (el tapiz de entrenamiento va pintado en el suelo, Room/roomPaint.js) */}
      <LabGear />
      {/* Máquina de selección (5 módulos) sobre la plataforma: Machine/ */}
      <SelectionMachine />
    </group>
  );
}

// 04 — ENTRENAMIENTO: la máquina de frecuencia (instrumento opcional) en la misma nave que la 03
const SLOT_FLOOR_GAIN = () => getFloorGain('asesoria-lab', 'slot', 'proof-chen');
export function Reels() {
  // SLOT = PLAN HÍBRIDO: el bastidor de huecos (Slot/HybridRack.jsx) sustituye a la máquina de cinco módulos.
  // Esta instancia era exclusiva de la Scene 04; la máquina de la 03 (<SelectionMachine /> en Room) no se toca.
  return (
    <group>
      {/* Suelo pulido (mismo material que el archivo): la 04 ya no flota sobre la retícula desnuda */}
      <FinishedFloor gain={SLOT_FLOOR_GAIN} size={[40, 36]} poolZ={1} seed={404} />
      {/* La misma nave que la 03: techo con lineales + marco del fondo + cornisas, pegados al fondo de la sala (Slot/SlotHall.jsx) */}
      <SlotHall />
      <HybridRack />
    </group>
  );
}

// 05 — Sobre Chen: exposición. Son los MISMOS nueve volúmenes (misma medida, misma posición, mismo color base); lo que cambia
// es su función: la luz selectiva sigue la estación activa (la misma que lee ProofChen.jsx) y tres de ellos ganan una superficie
// oscura para dar profundidad detrás del contenido. El resto queda como arquitectura silenciosa. Sin geometría nueva en el mapa.
const ARCHIVE_N = ARCHIVE.n;
// Estación (0 Chen · 1 Trayectoria · 2 Alumnos · 3 Siguiente paso) → volúmenes que se iluminan.
const ARCHIVE_FOCUS = ARCHIVE_STATION_SLABS; // mismas estaciones que la cámara y el contenido (Camera/waypoints.js)
const ARCHIVE_SURFACE = [1, 3, 6]; // volúmenes con plano oscuro (foto · trayectoria · reseña principal)
const ARCHIVE_BASE = new Color('#5a6a8a');
const ARCHIVE_HI = new Color('#a9bddd');

export function Archive() {
  // Se apaga fuera de su tramo (getArchiveGain): antes se veía desde la 04.
  const mats = useRef([]);
  const surf = useRef([]);
  const w = useRef(new Float32Array(ARCHIVE_N)); // énfasis suavizado de cada volumen (0..1)
  const lastGain = useRef(null);
  useFrame(() => {
    const g = getArchiveGain();
    // The first zero-gain frame clears opacity; subsequent hidden frames do no work.
    if (g === 0 && lastGain.current === 0) return;
    lastGain.current = g;
    const p = scrollState.segments['proof-chen'] ?? 0;
    const focus = ARCHIVE_FOCUS[stepOf(p, ARCHIVE_FOCUS.length)];
    for (let i = 0; i < ARCHIVE_N; i++) {
      w.current[i] += ((focus.includes(i) ? 1 : 0) - w.current[i]) * 0.12;
      const m = mats.current[i];
      if (m) {
        m.opacity = (0.3 + 0.55 * w.current[i]) * g;
        m.color.copy(ARCHIVE_BASE).lerp(ARCHIVE_HI, w.current[i]);
      }
    }
    ARCHIVE_SURFACE.forEach((vi, k) => {
      const m = surf.current[k];
      if (m) m.opacity = (0.5 + 0.2 * w.current[vi]) * g;
    });
  });
  return (
    <group>
      {/* Cuerpo, material, luz y suelo de los MISMOS nueve volúmenes (Archive/): las líneas de abajo son sus aristas exteriores */}
      <ArchiveArchitecture weights={w} />
      {Array.from({ length: ARCHIVE_N }, (_, i) => (
        <WireBox key={i} ref={(el) => (mats.current[i] = el)} size={ARCHIVE.size} position={[slabX(i), ARCHIVE.y, 0]} color="#5a6a8a" opacity={0} />
      ))}
      {ARCHIVE_SURFACE.map((vi, k) => (
        <mesh key={vi} position={[slabX(vi), ARCHIVE.y, 0]} renderOrder={-1}>
          <boxGeometry args={[0.19, 3.98, 2.98]} />
          <meshBasicMaterial ref={(el) => (surf.current[k] = el)} color="#07090d" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// 06 — umbral final: ver Door/Door.jsx (aro de acero con filo luminoso y suelo pulido).
export { Door };
