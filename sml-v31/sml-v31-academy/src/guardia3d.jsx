import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import './guardia3d.css';

const SKIN = '#b8a18e';
const GLOVE = '#df5a32';
const CLOTH = '#252b34';

function Capsule({ length, radius, color = SKIN, position = [0, -0.5, 0], rotation = [0, 0, 0] }) {
  return <mesh position={position} rotation={rotation} castShadow>
    <capsuleGeometry args={[radius, length, 8, 16]} />
    <meshStandardMaterial color={color} roughness={0.62} />
  </mesh>;
}
function Joint({ radius = 0.095 }) {
  return <mesh><sphereGeometry args={[radius, 20, 16]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>;
}
function Arm({ side, shoulderRef, elbowRef, wristRef }) {
  return <group ref={shoulderRef} position={[side * 0.31, 1.28, 0]}>
    <Joint radius={0.12} />
    <Capsule length={0.37} radius={0.105} position={[0, -0.22, 0]} rotation={[0, 0, side * -0.12]} />
    <group ref={elbowRef} position={[side * 0.035, -0.42, 0.015]}>
      <Joint radius={0.09} />
      <Capsule length={0.31} radius={0.082} position={[0, -0.17, 0.02]} />
      <group ref={wristRef} position={[0, -0.34, 0.04]}>
        <mesh position={[0, 0.02, 0.1]} rotation={[0.18, 0, side * 0.08]} castShadow>
          <boxGeometry args={[0.22, 0.25, 0.22]} />
          <meshStandardMaterial color={GLOVE} roughness={0.42} />
        </mesh>
      </group>
    </group>
  </group>;
}
function Leg({ side, hipRef, kneeRef }) {
  return <group ref={hipRef} position={[side * 0.17, 0.48, 0]}>
    <Capsule length={0.43} radius={0.115} position={[0, -0.25, 0]} color="#aeb5bd" />
    <group ref={kneeRef} position={[0, -0.49, 0.015]}>
      <Joint radius={0.09} />
      <Capsule length={0.42} radius={0.085} position={[0, -0.24, 0.015]} color="#aeb5bd" />
      <mesh position={[0, -0.48, 0.09]}>
        <capsuleGeometry args={[0.09, 0.2, 6, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
    </group>
  </group>;
}
function Fighter({ yaw, playing, move }) {
  const root = useRef();
  const torso = useRef();
  const leftShoulder = useRef(); const rightShoulder = useRef();
  const leftElbow = useRef(); const rightElbow = useRef();
  const leftWrist = useRef(); const rightWrist = useRef();
  const leftHip = useRef(); const rightHip = useRef();
  const leftKnee = useRef(); const rightKnee = useRef();
  const smooth = (ref, axis, target, dt, speed = 9) => { if (ref.current) ref.current.rotation[axis] = THREE.MathUtils.damp(ref.current.rotation[axis], target, speed, dt); };

  useFrame((state, dt) => {
    if (!root.current) return;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, yaw, 5, dt);
    const t = state.clock.elapsedTime;
    const bounce = playing ? Math.sin(t * 5) * 0.018 : 0;
    root.current.position.y = -1.05 + bounce;
    let ls = [-0.48, 0, 0], rs = [-0.48, 0, 0];
    let le = [-1.0, 0, 0], re = [-1.0, 0, 0];
    let lw = [0, 0, 0], rw = [0, 0, 0];
    let lh = [0, 0, 0], rh = [0, 0, 0];
    let lk = [0, 0, 0], rk = [0, 0, 0];
    let twist = 0;
    if (playing && move === 'jab') { ls[1] = -0.18; le[0] = -0.12; lw[0] = -0.08; }
    if (playing && move === 'cross') { rs[1] = 0.2; re[0] = -0.12; rw[0] = -0.08; twist = 0.16; }
    if (playing && move === 'lowkick') { rh[0] = -0.72; rk[0] = 0.95; twist = -0.12; }
    smooth(leftShoulder, 'x', ls[0], dt); smooth(leftShoulder, 'y', ls[1], dt);
    smooth(rightShoulder, 'x', rs[0], dt); smooth(rightShoulder, 'y', rs[1], dt);
    smooth(leftElbow, 'x', le[0], dt); smooth(rightElbow, 'x', re[0], dt);
    smooth(leftWrist, 'x', lw[0], dt); smooth(rightWrist, 'x', rw[0], dt);
    smooth(leftHip, 'x', lh[0], dt); smooth(rightHip, 'x', rh[0], dt);
    smooth(leftKnee, 'x', lk[0], dt); smooth(rightKnee, 'x', rk[0], dt);
    smooth(torso, 'y', twist, dt, 6);
  });

  return <group ref={root} position={[0, -1.05, 0]}>
    <group ref={torso}>
      <mesh position={[0, 1.03, 0]} scale={[0.34, 0.48, 0.2]} castShadow>
        <capsuleGeometry args={[0.55, 0.55, 8, 20]} /><meshStandardMaterial color="#aeb5bd" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.55, 0]} scale={[0.38, 0.22, 0.22]}>
        <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={CLOTH} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.47, 0]}><cylinderGeometry args={[0.09, 0.1, 0.18, 16]} /><meshStandardMaterial color={SKIN} /></mesh>
      <mesh position={[0, 1.78, 0]} castShadow><sphereGeometry args={[0.235, 28, 22]} /><meshStandardMaterial color={SKIN} roughness={0.65} /></mesh>
      <Arm side={-1} shoulderRef={leftShoulder} elbowRef={leftElbow} wristRef={leftWrist} />
      <Arm side={1} shoulderRef={rightShoulder} elbowRef={rightElbow} wristRef={rightWrist} />
    </group>
    <Leg side={-1} hipRef={leftHip} kneeRef={leftKnee} />
    <Leg side={1} hipRef={rightHip} kneeRef={rightKnee} />
    <mesh position={[0, -1.06, 0.02]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.78, 48]} /><meshBasicMaterial color="#df5a32" transparent opacity={0.13} /></mesh>
  </group>;
}
function App() {
  const [yaw, setYaw] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [move, setMove] = useState('guard');
  const selectMove = (value) => { setMove(value); setPlaying(value !== 'guard'); };
  return <main className="lab3d"><header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · RIG 01</small></header>
    <section className="labintro"><p>01 / BOXEO · FUNDAMENTOS</p><h1>Personaje <em>articulado</em></h1><p>Un mismo modelo humanoide con articulaciones jerárquicas. Las animaciones son prototipos de movimiento y requieren validación técnica antes de usarse como enseñanza.</p></section>
    <section className="viewer"><Canvas camera={{ position: [0, 1.15, 5.4], fov: 36 }} dpr={[1, 1.5]} shadows><color attach="background" args={['#0b0e12']} /><ambientLight intensity={1.35} /><directionalLight position={[3, 5, 4]} intensity={2.2} castShadow /><pointLight position={[-3, 1, 2]} intensity={0.7} color="#df5a32" /><gridHelper args={[8, 24, '#252b33', '#171c23']} position={[0, -1.08, 0]} /><Fighter yaw={yaw} playing={playing} move={move} /></Canvas><div className="viewerlabel">HUMANOIDE ARTICULADO · VISTA INTERACTIVA</div></section>
    <nav className="labcontrols"><button onClick={() => setYaw(0)}>Frontal</button><button onClick={() => setYaw(Math.PI / 2)}>Perfil</button><button onClick={() => setYaw(Math.PI)}>Espalda</button></nav>
    <nav className="labcontrols"><button className={move === 'guard' ? 'accent' : ''} onClick={() => selectMove('guard')}>Guardia</button><button className={move === 'jab' ? 'accent' : ''} onClick={() => selectMove('jab')}>Jab</button><button className={move === 'cross' ? 'accent' : ''} onClick={() => selectMove('cross')}>Cross</button><button className={move === 'lowkick' ? 'accent' : ''} onClick={() => selectMove('lowkick')}>Low kick</button><button onClick={() => setPlaying(v => !v)}>{playing ? 'Pausar' : 'Reproducir'}</button></nav>
    <section className="labnote"><strong>Arquitectura del personaje</strong><p>La figura comparte una jerarquía de articulaciones: tronco, hombros, codos, muñecas, caderas y rodillas. Ahora podemos desarrollar cada técnica como una secuencia reutilizable sobre el mismo rig. Los cuatro movimientos visibles son pruebas de articulación, no una ejecución biomecánica final.</p></section>
    <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>;
}

createRoot(document.getElementById('root')).render(<App />);
