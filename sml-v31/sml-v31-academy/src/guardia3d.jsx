import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import './guardia3d.css';

function Segment({ a, b, radius = 0.075, color = '#b7bdc5' }) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = useRef();
  return <mesh ref={mesh} position={start.clone().add(end).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), direction.clone().normalize())}>
    <cylinderGeometry args={[radius, radius, direction.length(), 16]} /><meshStandardMaterial color={color} roughness={.58} metalness={.12}/>
  </mesh>;
}
function Joint({ p, r=.105, color='#c9cdd2' }) { return <mesh position={p}><sphereGeometry args={[r,20,16]}/><meshStandardMaterial color={color} roughness={.55}/></mesh>; }
function Boxer({ yaw, playing }) {
  const rig = useRef();
  useFrame((state, dt) => { if (rig.current) { rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, yaw, 5, dt); if (playing) rig.current.position.y = .018 * Math.sin(state.clock.elapsedTime * 2.2); else rig.current.position.y = 0; } });
  const skin='#b8a18e', glove='#df5a32', shorts='#20262e';
  return <group ref={rig} position={[0,-1.05,0]}>
    {/* Draft anatomical mannequin: neutral guard silhouette, pending coach review. */}
    <mesh position={[0,1.05,0]} scale={[.34,.49,.19]}><capsuleGeometry args={[.55,.55,8,16]}/><meshStandardMaterial color="#aeb5bd" roughness={.65}/></mesh>
    <mesh position={[0,.52,0]} scale={[.37,.23,.22]}><boxGeometry args={[1,1,1]}/><meshStandardMaterial color={shorts}/></mesh>
    <Segment a={[-.16,.43,0]} b={[-.22,-.22,.02]} radius={.105}/><Segment a={[-.22,-.22,.02]} b={[-.28,-.88,.12]} radius={.075}/>
    <Segment a={[.16,.43,0]} b={[.22,-.22,-.02]} radius={.105}/><Segment a={[.22,-.22,-.02]} b={[.28,-.88,.12]} radius={.075}/>
    <Joint p={[-.22,-.22,.02]}/><Joint p={[.22,-.22,-.02]}/>
    <Segment a={[-.27,-.88,.12]} b={[-.31,-1.02,.25]} radius={.09} color={skin}/><Segment a={[.27,-.88,.12]} b={[.31,-1.02,.25]} radius={.09} color={skin}/>
    {/* Head and neck */}
    <Segment a={[0,1.43,0]} b={[0,1.57,0]} radius={.09} color={skin}/>
    <mesh position={[0,1.83,0]}><sphereGeometry args={[.235,24,20]}/><meshStandardMaterial color={skin} roughness={.6}/></mesh>
    {/* Guard arms bent in front of face; geometry is an illustrative first pass. */}
    <Segment a={[-.31,1.27,0]} b={[-.48,1.02,.13]} radius=.095/>
    <Segment a={[-.48,1.02,.13]} b={[-.28,1.43,.34]} radius=.078/>
    <Segment a={[.31,1.27,0]} b={[.48,1.02,.13]} radius=.095/>
    <Segment a={[.48,1.02,.13]} b={[.28,1.43,.34]} radius=.078/>
    <Joint p={[-.31,1.27,0]}/><Joint p={[.31,1.27,0]}/><Joint p={[-.48,1.02,.13]}/><Joint p={[.48,1.02,.13]}/>
    <mesh position={[-.28,1.49,.38]} rotation={[.15,0,-.12]}><boxGeometry args={[.23,.25,.19]}/><meshStandardMaterial color={glove} roughness={.4}/></mesh>
    <mesh position={[.28,1.49,.38]} rotation={[.15,0,.12]}><boxGeometry args={[.23,.25,.19]}/><meshStandardMaterial color={glove} roughness={.4}/></mesh>
    <mesh position={[0,-1.06,.02]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.78,48]}/><meshBasicMaterial color="#df5a32" transparent opacity={.13}/></mesh>
  </group>;
}
function App(){
 const [yaw,setYaw]=useState(0); const [playing,setPlaying]=useState(false);
 return <main className="lab3d"><header><a href="/">SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · PROTOTIPO 01</small></header>
 <section className="labintro"><p>01 / BOXEO · FUNDAMENTOS</p><h1>Guardia <em>base</em></h1><p>Primer modelo 3D articulado de trabajo. La postura es una representación inicial, pendiente de validación técnica del entrenador.</p></section>
 <section className="viewer"><Canvas camera={{position:[0,1.15,5.4],fov:36}} dpr={[1,1.5]}><color attach="background" args={['#0b0e12']}/><ambientLight intensity={1.35}/><directionalLight position={[3,5,4]} intensity={2.2}/><pointLight position={[-3,1,2]} intensity={.7} color="#df5a32"/><gridHelper args={[8,24,'#252b33','#171c23']} position={[0,-1.08,0]}/><Boxer yaw={yaw} playing={playing}/></Canvas>
 <div className="viewerlabel">MODELO 3D · VISTA INTERACTIVA</div></section>
 <nav className="labcontrols"><button onClick={()=>setYaw(0)}>Frontal</button><button onClick={()=>setYaw(Math.PI/2)}>Perfil</button><button onClick={()=>setYaw(Math.PI)}>Espalda</button><button className="accent" onClick={()=>setPlaying(v=>!v)}>{playing?'Pausar':'Reproducir'}</button></nav>
 <section className="labnote"><strong>Qué estamos validando</strong><p>Altura de las manos, posición de los codos, orientación del tronco, base y distribución del peso. Este prototipo todavía no representa una animación técnica completa ni debe utilizarse como referencia definitiva.</p></section>
 <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>
}

createRoot(document.getElementById('root')).render(<App/>);
