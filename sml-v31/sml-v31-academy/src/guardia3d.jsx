import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import './guardia3d.css';

const GREY = '#aeb4bb';
const RED = '#d71935';
const DARK = '#171a20';

function Ellipsoid({ position=[0,0,0], scale=[1,1,1], color=GREY, roughness=.72, rotation=[0,0,0] }) {
  return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
    <sphereGeometry args={[1, 28, 22]} /><meshStandardMaterial color={color} roughness={roughness} metalness={.02}/>
  </mesh>;
}
function Segment({ a, b, radius, color=GREY }) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = end.clone().sub(start);
  const meshRef = useRef();
  const midpoint = start.clone().add(end).multiplyScalar(.5);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), direction.clone().normalize());
  return <mesh ref={meshRef} position={midpoint.toArray()} quaternion={quaternion} castShadow>
    <capsuleGeometry args={[radius, Math.max(.02,direction.length()-radius*2), 8, 16]}/>
    <meshStandardMaterial color={color} roughness={.68}/>
  </mesh>;
}
function Glove({ side=1 }) {
  return <group rotation={[0,0,side*.08]}>
    <Ellipsoid position={[0,-.015,.035]} scale={[.135,.17,.16]} color={RED} roughness={.42}/>
    <mesh position={[0,-.15,.025]} rotation={[0,0,side*.04]} castShadow><cylinderGeometry args={[.092,.105,.12,20]}/><meshStandardMaterial color="#9f1027" roughness={.48}/></mesh>
    <Ellipsoid position={[0,.035,.15]} scale={[.095,.09,.07]} color="#ee4056"/>
  </group>;
}
function Arm({ side, shoulder, elbow, wrist }) {
  return <group ref={shoulder} position={[side*.34,1.43,0]}>
    <Ellipsoid scale={[.17,.18,.17]}/>
    <Segment a={[0,-.05,0]} b={[side*.035,-.37,.015]} radius={.105}/>
    <group ref={elbow} position={[side*.035,-.39,.015]}>
      <Ellipsoid scale={[.105,.105,.105]}/>
      <Segment a={[0,-.04,0]} b={[side*.015,-.34,.075]} radius={.085}/>
      <group ref={wrist} position={[side*.015,-.37,.08]}><Glove side={side}/></group>
    </group>
  </group>;
}
function Leg({ side, hip, knee }) {
  return <group ref={hip} position={[side*.18,.55,0]}>
    <Ellipsoid scale={[.17,.2,.17]}/>
    <Segment a={[0,-.08,0]} b={[side*.015,-.48,.015]} radius={.125}/>
    <group ref={knee} position={[side*.015,-.49,.015]}>
      <Ellipsoid scale={[.105,.11,.11]}/>
      <Segment a={[0,-.05,0]} b={[0,-.43,.035]} radius={.09}/>
      <Ellipsoid position={[0,-.49,.13]} scale={[.105,.07,.2]} color="#969da5"/>
      <Ellipsoid position={[0,-.49,.27]} scale={[.11,.055,.12]} color="#969da5"/>
    </group>
  </group>;
}
function Fighter({ yaw, move, playing, speed, phaseProgress }) {
  const root=useRef(), torso=useRef(), leftShoulder=useRef(), rightShoulder=useRef(), leftElbow=useRef(), rightElbow=useRef(), leftWrist=useRef(), rightWrist=useRef(), leftHip=useRef(), rightHip=useRef(), leftKnee=useRef(), rightKnee=useRef();
  const smooth=(ref,axis,target,dt,k=10)=>{if(ref.current)ref.current.rotation[axis]=THREE.MathUtils.damp(ref.current.rotation[axis],target,k,dt)};
  useFrame((state,dt)=>{
    if(!root.current)return;
    const step=dt*speed;
    root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,yaw,5,dt);
    const t=state.clock.elapsedTime*speed;
    root.current.position.y=-1.05+(playing?Math.sin(t*5)*.018:0);
    let ls=[-.55,0,.1],rs=[-.55,0,-.1],le=[-1.05,0,0],re=[-1.05,0,0],lw=[0,0,0],rw=[0,0,0],lh=[0,0,0],rh=[0,0,0],lk=[0,0,0],rk=[0,0,0],twist=0,lean=0;
    if((playing||!playing)&&(move==='jab'||move==='cross')){
      const cycle=playing?(t%1.35)/1.35:phaseProgress;
      const phase=cycle<.18?0:cycle<.48?1:cycle<.58?2:3;
      const keys=move==='jab'?
        [{arm:-.55,elbow:-1.05,twist:0,lean:0},{arm:-.16,elbow:-.12,twist:-.12,lean:.015},{arm:-.12,elbow:-.08,twist:-.14,lean:.01},{arm:-.55,elbow:-1.05,twist:0,lean:0}]:
        [{arm:-.55,elbow:-1.05,twist:0,lean:0},{arm:.20,elbow:-.12,twist:.34,lean:-.015},{arm:.24,elbow:-.08,twist:.4,lean:-.01},{arm:-.55,elbow:-1.05,twist:0,lean:0}];
      const bounds=[0,.18,.48,.58,1];
      const segment=Math.min(3,phase);
      const a=keys[segment],b=keys[Math.min(3,segment+1)];
      const u=THREE.MathUtils.smoothstep((cycle-bounds[segment])/(bounds[segment+1]-bounds[segment]),0,1);
      const v=(x,y)=>THREE.MathUtils.lerp(x,y,u);
      if(move==='jab'){ls[0]=v(a.arm,b.arm);le[0]=v(a.elbow,b.elbow);lw[0]=v(-.02,-.1);twist=v(a.twist,b.twist);lean=v(a.lean,b.lean);}
      else {rs[0]=v(a.arm,b.arm);re[0]=v(a.elbow,b.elbow);rw[0]=v(-.02,-.1);twist=v(a.twist,b.twist);lean=v(a.lean,b.lean);}
    }
    if(move==='hook'||move==='slip'||move==='lowkick'){
      const cycle=playing?(t%1.5)/1.5:phaseProgress;
      const phase=cycle<.2?0:cycle<.55?1:cycle<.68?2:3;
      const bounds=[0,.2,.55,.68,1],u=THREE.MathUtils.smoothstep((cycle-bounds[phase])/(bounds[phase+1]-bounds[phase]),0,1);
      const lerp=(a,b)=>THREE.MathUtils.lerp(a,b,u);
      const stages=move==='hook'?[[0,0,0,0],[.22,-.62,-.28,.04],[.28,-.55,-.34,.03],[0,0,0,0]]:move==='slip'?[[0,0,0,0],[-.12,-.15,-.2,-.12],[-.18,-.22,-.26,-.16],[0,0,0,0]]:[[0,0,0,0],[-.3,.28,-.1,-.04],[-.72,1.05,-.15,-.06],[0,0,0,0]];
      const a=stages[phase],b=stages[Math.min(3,phase+1)];
      if(move==='hook'){ls[1]=lerp(a[0],b[0]);le[0]=lerp(-1.05,-.62);twist=lerp(a[2],b[2]);lean=lerp(a[3],b[3]);}
      if(move==='slip'){twist=lerp(a[2],b[2]);lean=lerp(a[3],b[3]);ls[0]=lerp(-.55,-.72);rs[0]=lerp(-.55,-.72);}
      if(move==='lowkick'){rh[0]=lerp(a[0],b[0]);rk[0]=lerp(a[1],b[1]);twist=lerp(a[2],b[2]);lean=lerp(a[3],b[3]);}
    }
    smooth(leftShoulder,'x',ls[0],step);smooth(leftShoulder,'y',ls[1],step);smooth(leftShoulder,'z',ls[2],step);
    smooth(rightShoulder,'x',rs[0],step);smooth(rightShoulder,'y',rs[1],step);smooth(rightShoulder,'z',rs[2],step);
    smooth(leftElbow,'x',le[0],step);smooth(rightElbow,'x',re[0],step);smooth(leftWrist,'x',lw[0],step);smooth(rightWrist,'x',rw[0],step);
    smooth(leftHip,'x',lh[0],step);smooth(rightHip,'x',rh[0],step);smooth(leftKnee,'x',lk[0],step);smooth(rightKnee,'x',rk[0],step);
    smooth(torso,'y',twist,step,6);smooth(torso,'z',lean,step,6);
  });
  return <group ref={root} position={[0,-1.05,0]}>
    <group ref={torso}>
      {/* Shorts and pelvis */}
      <Ellipsoid position={[0,.53,0]} scale={[.34,.24,.22]} color={RED}/>
      <mesh position={[0,.47,.005]} castShadow><boxGeometry args={[.62,.24,.39]}/><meshStandardMaterial color={RED} roughness={.78}/></mesh>
      <mesh position={[0,.665,.006]}><boxGeometry args={[.66,.055,.42]}/><meshStandardMaterial color="#f04a5e" roughness={.7}/></mesh>
      {/* Torso silhouette: waist, rib cage, chest, abs */}
      <Ellipsoid position={[0,.94,0]} scale={[.245,.36,.17]}/>
      <Ellipsoid position={[0,1.22,0]} scale={[.34,.3,.19]}/>
      <Ellipsoid position={[-.16,1.28,.045]} scale={[.19,.15,.15]}/>
      <Ellipsoid position={[.16,1.28,.045]} scale={[.19,.15,.15]}/>
      <Ellipsoid position={[-.105,.94,.145]} scale={[.095,.13,.045]}/><Ellipsoid position={[.105,.94,.145]} scale={[.095,.13,.045]}/>
      <Ellipsoid position={[-.105,.76,.14]} scale={[.09,.09,.04]}/><Ellipsoid position={[.105,.76,.14]} scale={[.09,.09,.04]}/>
      <Ellipsoid position={[0,1.48,0]} scale={[.085,.15,.09]}/>
      {/* Faceless head */}
      <Ellipsoid position={[0,1.78,0]} scale={[.17,.235,.16]}/>
      <Ellipsoid position={[0,1.61,.015]} scale={[.12,.075,.12]}/>
      <Arm side={-1} shoulder={leftShoulder} elbow={leftElbow} wrist={leftWrist}/>
      <Arm side={1} shoulder={rightShoulder} elbow={rightElbow} wrist={rightWrist}/>
    </group>
    <Leg side={-1} hip={leftHip} knee={leftKnee}/><Leg side={1} hip={rightHip} knee={rightKnee}/>
    <mesh position={[0,-1.06,.02]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.82,48]}/><meshBasicMaterial color={RED} transparent opacity={.12}/></mesh>
  </group>;
}

const TECHNIQUE_NOTES={
 guard:{title:'Guardia',focus:'Postura de referencia',watch:['Alineación cómoda de cabeza y tronco','Manos en posición protectora','Base estable sin bloquear las rodillas'],errors:['Tensión excesiva en hombros','Base demasiado estrecha o rígida'],coach:'Ajustar la guardia a la persona, distancia y disciplina antes de fijarla como modelo.'},
 jab:{title:'Jab',focus:'Golpe recto con mano adelantada',watch:['Trayectoria directa hacia el objetivo','La mano contraria mantiene protección','Recuperar la mano sin perder la base'],errors:['Bajar la mano que protege','Sobreextender el codo','Perder equilibrio al alcanzar'],coach:'Revisar distancia, orientación del puño y retorno según la guardia utilizada.'},
 cross:{title:'Cross',focus:'Golpe recto con mano atrasada',watch:['Coordinación entre apoyo, cadera y tronco','Trayectoria alineada hacia el objetivo','Recuperación de la guardia y la base'],errors:['Rotar solo el brazo','Dejar atrás la recuperación','Desplazar el peso sin control'],coach:'La secuencia y el pivote dependen de la postura y del estilo; validar con el entrenador.'},
 hook:{title:'Hook',focus:'Golpe curvo',watch:['Distancia y ángulo antes de iniciar','Brazo y tronco coordinados','Controlar el equilibrio durante el giro'],errors:['Abrir demasiado el codo','Girar sin base estable'],coach:'Definir variante, altura y distancia antes de aprobar una ejecución de referencia.'},
 slip:{title:'Esquiva',focus:'Desplazamiento defensivo de cabeza y tronco',watch:['Mantener visión del oponente','Desplazamiento compacto y equilibrado','Preparar la salida o respuesta'],errors:['Inclinarse excesivamente','Cruzar los pies','Perder la referencia visual'],coach:'La dirección y amplitud dependen del golpe que se evita y de la distancia.'},
 lowkick:{title:'Low kick',focus:'Patada baja',watch:['Distancia y colocación del apoyo','Coordinación de cadera y pierna','Recuperar la base después del contacto'],errors:['Perder equilibrio','Golpear sin preparar distancia','Quedarse sin recuperación defensiva'],coach:'Especificar pierna, objetivo, superficie de contacto y variante antes de validar.'}
};
const ACADEMY_LESSONS=[
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'La guardia',detail:'Base, equilibrio y protección'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Los desplazamientos',detail:'Moverse sin perder la base'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Jab (puño adelantado)',detail:'Velocidad, distancia y retorno'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Cross (directo trasero)',detail:'Impulso y rotación coordinada'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Crochet (hook)',detail:'Trayectoria curva y pivote'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Low kick (patada baja)',detail:'Tibia, cadera y trayectoria'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Middle kick (patada media)',detail:'Rotación y contrapeso'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Rodillas',detail:'Proyección de cadera y entrada'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Frontales / Teep',detail:'Control de distancia y empuje'},
 {module:'02 · Movilidad para patear',title:'Movilidad de cadera para patear',detail:'Movilidad específica de cadera'},
 {module:'03 · Práctica e integración técnica',title:'Sincronización de apoyos y rotación',detail:'Coordinar apoyos y rotación'},
 {module:'03 · Práctica e integración técnica',title:'Rutina técnica en solitario',detail:'Integración de práctica individual'},
 {module:'03 · Práctica e integración técnica',title:'Transferencia de fuerza y escalera avanzada',detail:'Transferencia de fuerza y progresión'}
];

function App(){
  const params=new URLSearchParams(window.location.search);
  const embedMode=params.get('embed')==='1';
  const requestedMove=params.get('move');
  const allowedMoves=['guard','jab','cross','hook','slip','lowkick'];
  const [yaw,setYaw]=useState(0),[move,setMove]=useState(allowedMoves.includes(requestedMove)?requestedMove:'guard'),[playing,setPlaying]=useState(Boolean(allowedMoves.includes(requestedMove)&&requestedMove!=='guard')),[speed,setSpeed]=useState(1),[phaseProgress,setPhaseProgress]=useState(0);
  const choose=(v)=>{setMove(v);setPhaseProgress(0);setPlaying(v!=='guard')};
  return <main className={`lab3d${embedMode?' is-embed':''}`}><header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · FIGHTER 01</small></header>
    <section className="labintro"><p>01 / COMBAT SPORTS · 3D LAB</p><h1>Movement <em>Lab</em></h1><p>Un personaje 3D reutilizable para estudiar posiciones y trayectorias. Prototipo visual: valida cada gesto técnico antes de utilizarlo como referencia didáctica.</p></section>
    <section className="viewer"><Canvas camera={{position:[0,1.1,5.25],fov:36}} dpr={[1,1.5]} shadows><color attach="background" args={['#08090c']}/><ambientLight intensity={1.45}/><directionalLight position={[3,5,4]} intensity={2.25} castShadow/><directionalLight position={[-3,2,-2]} intensity={.75} color="#aab7ca"/><pointLight position={[-2,1,2]} intensity={.55} color={RED}/><gridHelper args={[8,24,'#252a32','#15191f']} position={[0,-1.08,0]}/><Fighter yaw={yaw} move={move} playing={playing} speed={speed} phaseProgress={phaseProgress}/></Canvas><div className="viewerlabel">FACeless FIGHTER · INTERACTIVE 3D VIEW</div></section>
    <nav className="labcontrols"><button onClick={()=>setYaw(0)}>Frontal</button><button onClick={()=>setYaw(Math.PI/2)}>Perfil</button><button onClick={()=>setYaw(Math.PI)}>Espalda</button><button onClick={()=>setYaw(Math.PI*1.5)}>3/4</button></nav>
    <nav className="labcontrols movecontrols">{[['guard','Guardia'],['jab','Jab'],['cross','Cross'],['hook','Hook'],['slip','Esquiva'],['lowkick','Low kick']].map(([id,label])=><button key={id} className={move===id?'accent':''} onClick={()=>choose(id)}>{label}</button>)}<button onClick={()=>setPlaying(v=>!v)}>{playing?'Pausar':'Reproducir'}</button></nav>
    {move!=='guard'&&<section className="phaseguide"><strong>SECUENCIA DEL MOVIMIENTO</strong><div className="phasegrid">{['Preparación','Ejecución','Punto clave','Recuperación'].map((name,i)=><button key={name} className={!playing&&Math.min(3,Math.floor(phaseProgress*4))===i?'phaseactive':''} onClick={()=>{setPlaying(false);setPhaseProgress([.08,.32,.58,.82][i])}}>{`0${i+1} · ${name}`}</button>)}</div><label className="phase-scrub">Fase <strong>{['Preparación','Ejecución','Punto clave','Recuperación'][Math.min(3,Math.floor(phaseProgress*4))]}</strong><input aria-label="Posición del movimiento" type="range" min="0" max="0.999" step="0.005" value={phaseProgress} onChange={e=>{setPlaying(false);setPhaseProgress(Number(e.target.value))}}/></label><p>Selecciona una fase o desplaza el control para inspeccionar la pose. Reproduce para recorrer el ciclo.</p></section>}
    <section className="speedcontrol"><label htmlFor="speed">Velocidad <strong>{speed.toFixed(1)}×</strong></label><input id="speed" type="range" min="0.25" max="1.5" step="0.05" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></section>
    <section className="technique-card"><div className="technique-head"><span>FICHA TÉCNICA · BORRADOR DE ENTRENADOR</span><strong>{TECHNIQUE_NOTES[move].title}</strong></div><h2>{TECHNIQUE_NOTES[move].focus}</h2><div className="technique-columns"><div><h3>Qué observar</h3><ul>{TECHNIQUE_NOTES[move].watch.map(x=><li key={x}>{x}</li>)}</ul></div><div><h3>Errores a vigilar</h3><ul>{TECHNIQUE_NOTES[move].errors.map(x=><li key={x}>{x}</li>)}</ul></div></div><p className="coach-review"><strong>Revisión del entrenador:</strong> {TECHNIQUE_NOTES[move].coach}</p><small>Contenido orientativo pendiente de validación técnica. No es una prescripción biomecánica universal.</small></section>
    <section className="academy-links"><div className="academy-links-head"><div><span>MI SML ACADEMY · TEMARIO REAL</span><h2>Continúa aprendiendo</h2><p>Accede directamente a las lecciones que alimentan este laboratorio. El contenido se conserva en Academy y el laboratorio funciona como apoyo visual.</p></div><a href="/academia?view=program">Ver Academy ↗</a></div><div className="academy-lesson-grid">{ACADEMY_LESSONS.map((item,index)=><a className="academy-lesson" key={item.title} href={`/academia?lesson=${encodeURIComponent(item.title)}`}><span>{String(index+1).padStart(2,'0')} · {item.module}</span><strong>{item.title}</strong><small>{item.detail}</small><em>Abrir lección ↗</em></a>)}</div><p className="academy-links-note">La esquiva no figura como lección independiente en el temario actual; su referencia más cercana es «Los desplazamientos». No se presenta como si el curso ya incluyera una lección específica.</p></section>
    <section className="labnote"><strong>Personaje base · Fighter 01</strong><p>Modelo estilizado sin rostro, anatomía simplificada, guantes y pantalón rojos. Los movimientos actuales son poses articuladas de demostración; no representan todavía una ejecución biomecánica validada ni sustituyen un rig profesional con deformación de piel.</p></section>
    <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
