import React, { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import CameraRig from '../Scene/Camera/index.jsx';
import Lighting from '../Scene/Lighting/index.jsx';
import Environment from './MemoryEnvironment.jsx';
import Luchador from './Luchador.jsx';
import { seguirScroll } from './seguimientoScroll.js';

// One persistent SML 3D world. Camera progress is driven only by the scroll (seguimientoScroll.js).
export default function LegacyWorld() {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  useEffect(() => seguirScroll(), []);
  return (
    <div className="world" aria-hidden="true">
      <Canvas shadows={!mobile} dpr={mobile ? [1, 1.75] : [1, 1.5]} camera={{ fov: 50, near: 0.1, far: 220, position: [0, 1.6, 0] }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}>
        <color attach="background" args={['#050608']} />
        <fog attach="fog" args={['#050608', 12, 75]} />
        <CameraRig />
        <Luchador movil={mobile} />
        <Suspense fallback={null}><Lighting /><Environment /></Suspense>
      </Canvas>
    </div>
  );
}
