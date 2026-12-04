import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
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
  const loaded = useLoader(GLTFLoader, '/models/fighter-base.glb');
  const model = useMemo(() => {
    const clone = cloneSkinned(loaded.scene);
    clone.traverse((obj) => {
      if (obj.isSkinnedMesh || obj.isMesh) {
        obj.castShadow = true; obj.receiveShadow = true;
        if (obj.material) {
          obj.material = obj.material.clone();
          obj.material.color = new THREE.Color('#b7bdc5');
          obj.material.roughness = .68; obj.material.metalness = 0;
        }
      }
    });
    const bones = {};
    clone.traverse((obj) => { if (obj.isBone) bones[obj.name] = obj; });
    clone.userData.fighterBones = bones;
    // Gloves are attached to the rig's real wrist joints, not floating beside the hands.
    for (const side of ['L','R']) {
      const wrist = bones[`wrist.${side}`]; if (!wrist) continue;
      const glove = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1,28,22), new THREE.MeshStandardMaterial({color:'#c91e38',roughness:.48}));
      shell.scale.set(.105,.135,.145); shell.position.set(0,-.015,.105); shell.castShadow=true; glove.add(shell);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.072,.082,.105,24),new THREE.MeshStandardMaterial({color:'#861326',roughness:.55}));
      cuff.position.set(0,-.12,.005); glove.add(cuff); wrist.add(glove);
    }
    return clone;
  }, [loaded]);
  const root = useRef();
  useFrame((state, dt) => {
    if (!root.current) return;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y,yaw,5,dt);
    const bones=model.userData.fighterBones||{};
    const t=THREE.MathUtils.clamp(phaseProgress,0,.999);
    const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
    const pulse=(a,b,c,d,x)=>x<a?0:x<b?smooth(a,b,x):x<c?1:x<d?1-smooth(c,d,x):0;
    const mix=(a,b,x)=>THREE.MathUtils.lerp(a,b,THREE.MathUtils.clamp(x,0,1));
    const pose=(frames,x)=>{
      if(x<=frames[0][0]) return frames[0][1];
      for(let i=1;i<frames.length;i++) if(x<=frames[i][0]) return mix(frames[i-1][1],frames[i][1],smooth(frames[i-1][0],frames[i][0],x));
      return frames[frames.length-1][1];
    };
    const set=(name,axis,value,k=16)=>{
      const b=bones[name]; if(!b) return;
      if(!b.userData.restRotation) b.userData.restRotation=b.rotation.clone();
      b.rotation[axis]=THREE.MathUtils.damp(b.rotation[axis],b.userData.restRotation[axis]+value,k,dt);
    };
    const jab=move==='jab',cross=move==='cross',hook=move==='hook',slip=move==='slip',kick=move==='lowkick';
    // Return every controlled joint to its neutral reference before applying the selected technique.
    for(const s of ['L','R']){
      const sign=s==='L'?-1:1;
      set(`upperarm01.${s}`,'z',sign*.34); set(`upperarm01.${s}`,'x',-.30);
      set(`lowerarm01.${s}`,'x',-1.18); set(`upperarm02.${s}`,'z',sign*.06);
      set(`lowerarm02.${s}`,'x',-.10);
      set(`upperleg01.${s}`,'x',0); set(`upperleg01.${s}`,'z',0);
      set(`lowerleg01.${s}`,'x',0); set(`foot.${s}`,'z',0);
    }
    for(const [bone,axis] of [['spine03','y'],['spine04','y'],['spine03','z'],['spine04','z'],['pelvis','y']]) set(bone,axis,0);
    if(jab||cross||hook){
      const lead=jab?'L':'R'; const sign=lead==='L'?-1:1;
      const extension=pose([[0,0],[.16,0],[.34,1],[.55,1],[.76,0],[1,0]],t);
      const shoulder=hook?-.70:(jab?-.92:.82);
      const elbow=hook?-.72:-.16;
      set(`upperarm01.${lead}`,'z',mix(sign*.34,sign*shoulder,extension));
      set(`upperarm01.${lead}`,'x',mix(-.30,hook?-.22:-.52,extension));
      set(`lowerarm01.${lead}`,'x',mix(-1.18,elbow,extension));
      if(hook){set('spine03','y',.22*extension);set('spine04','y',.18*extension);}
      if(cross){set('spine03','y',.36*extension);set('spine04','y',.24*extension);set('pelvis','y',.18*extension);set('upperleg01.L','z',-.10*extension);set('foot.L','z',-.12*extension);}
      if(jab){set('spine03','y',-.06*extension);set('upperarm01.R','z',.34);}
    }
    if(slip){
      const evade=pose([[0,0],[.22,0],[.43,1],[.60,1],[.82,0],[1,0]],t);
      const side=t<.5?1:-1;
      set('spine03','z',.24*side*evade);set('spine04','z',.18*side*evade);
      set('spine03','y',.10*side*evade);set('pelvis','y',.05*side*evade);
      set('upperleg01.L','x',-.08*evade);set('upperleg01.R','x',-.08*evade);
    }
    if(kick){
      const chamber=pose([[0,0],[.16,0],[.30,1],[.43,1],[.62,0],[1,0]],t);
      const strike=pose([[0,0],[.30,0],[.42,1],[.55,1],[.72,0],[1,0]],t);
      const recover=pose([[0,0],[.54,0],[.70,1],[.86,1],[1,0]],t);
      // Rear-leg low kick: chamber, hip-driven swing/extension, then active recoil to stance.
      set('upperleg01.R','x',-.48*chamber-.78*strike+.18*recover);
      set('upperleg01.R','z',-.20*chamber-.38*strike);
      set('lowerleg01.R','x',-1.02*chamber-.12*strike+.55*recover);
      set('upperleg01.L','x',-.10*strike); set('upperleg01.L','z',-.12*strike);
      set('foot.L','z',-.16*strike); set('spine03','z',-.14*strike);
      set('spine04','y',.14*strike); set('pelvis','y',.16*strike);
    }
  });
  return <group ref={root} position={[0,-.9,0]}><primitive object={model}/></group>;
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
  const normalizedMove=requestedMove==='low-kick'?'lowkick':requestedMove;
  const allowedMoves=['guard','jab','cross','hook','slip','lowkick'];
  const [yaw,setYaw]=useState(0),[move,setMove]=useState(allowedMoves.includes(normalizedMove)?normalizedMove:'guard'),[playing,setPlaying]=useState(Boolean(allowedMoves.includes(normalizedMove)&&normalizedMove!=='guard')),[speed,setSpeed]=useState(1),[phaseProgress,setPhaseProgress]=useState(0);
  const choose=(v)=>{setMove(v);setPhaseProgress(0);setPlaying(v!=='guard')};
  useEffect(()=>{if(!playing)return;const duration=move==='lowkick'?2.15:move==='guard'?2.4:1.55;const timer=window.setInterval(()=>setPhaseProgress(v=>(v+.1*speed/duration)%1),100);return()=>window.clearInterval(timer)},[playing,speed,move]);
  const phaseNames=move==='lowkick'?['Preparar base','Cargar y girar','Impacto','Recuperar guardia']:['Preparación','Ejecución','Punto clave','Recuperación'];
  return <main className={`lab3d${embedMode?' is-embed':''}`}><header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · FIGHTER 01</small></header>
    <section className="labintro"><p>01 / COMBAT SPORTS · 3D LAB</p><h1>Movement <em>Lab</em></h1><p>Un personaje 3D reutilizable para estudiar posiciones y trayectorias. Prototipo visual: valida cada gesto técnico antes de utilizarlo como referencia didáctica.</p></section>
    <section className="viewer"><Canvas camera={{position:[0,.72,5.15],fov:36}} dpr={[1,1.5]} shadows><color attach="background" args={['#08090c']}/><ambientLight intensity={1.45}/><directionalLight position={[3,5,4]} intensity={2.25} castShadow/><directionalLight position={[-3,2,-2]} intensity={.75} color="#aab7ca"/><pointLight position={[-2,1,2]} intensity={.55} color={RED}/><gridHelper args={[8,24,'#252a32','#15191f']} position={[0,-.92,0]}/><Fighter yaw={yaw} move={move} playing={playing} speed={speed} phaseProgress={phaseProgress}/></Canvas><div className="viewerlabel">FIGHTER MODEL · INTERACTIVE 3D VIEW</div></section>
    <nav className="labcontrols"><button onClick={()=>setYaw(0)}>Frontal</button><button onClick={()=>setYaw(Math.PI/2)}>Perfil</button><button onClick={()=>setYaw(Math.PI)}>Espalda</button><button onClick={()=>setYaw(Math.PI*1.5)}>3/4</button></nav>
    <nav className="labcontrols movecontrols">{[['guard','Guardia'],['jab','Jab'],['cross','Cross'],['hook','Hook'],['slip','Esquiva'],['lowkick','Low kick']].map(([id,label])=><button key={id} className={move===id?'accent':''} onClick={()=>choose(id)}>{label}</button>)}<button onClick={()=>setPlaying(v=>!v)}>{playing?'Pausar':'Reproducir'}</button><button onClick={()=>{setPhaseProgress(0);setPlaying(true)}}>Reiniciar</button></nav>
    {move!=='guard'&&<section className="phaseguide"><strong>SECUENCIA DEL MOVIMIENTO</strong><div className="phasegrid">{phaseNames.map((name,i)=><button key={name} className={!playing&&Math.min(3,Math.floor(phaseProgress*4))===i?'phaseactive':''} onClick={()=>{setPlaying(false);setPhaseProgress([.08,.32,.58,.82][i])}}>{`0${i+1} · ${name}`}</button>)}</div><label className="phase-scrub">Fase <strong>{phaseNames[Math.min(3,Math.floor(phaseProgress*4))]}</strong><input aria-label="Posición del movimiento" type="range" min="0" max="0.999" step="0.005" value={phaseProgress} onChange={e=>{setPlaying(false);setPhaseProgress(Number(e.target.value))}}/></label><p>Selecciona una fase o desplaza el control para inspeccionar la pose. Reproduce para recorrer el ciclo.</p></section>}
    <section className="speedcontrol"><label htmlFor="speed">Velocidad <strong>{speed.toFixed(1)}×</strong></label><input id="speed" type="range" min="0.25" max="1.5" step="0.05" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></section>
    <section className="technique-card"><div className="technique-head"><span>FICHA TÉCNICA · BORRADOR DE ENTRENADOR</span><strong>{TECHNIQUE_NOTES[move].title}</strong></div><h2>{TECHNIQUE_NOTES[move].focus}</h2><div className="technique-columns"><div><h3>Qué observar</h3><ul>{TECHNIQUE_NOTES[move].watch.map(x=><li key={x}>{x}</li>)}</ul></div><div><h3>Errores a vigilar</h3><ul>{TECHNIQUE_NOTES[move].errors.map(x=><li key={x}>{x}</li>)}</ul></div></div><p className="coach-review"><strong>Revisión del entrenador:</strong> {TECHNIQUE_NOTES[move].coach}</p><small>Contenido orientativo pendiente de validación técnica. No es una prescripción biomecánica universal.</small></section>
    <section className="academy-links"><div className="academy-links-head"><div><span>MI SML ACADEMY · TEMARIO REAL</span><h2>Continúa aprendiendo</h2><p>Accede directamente a las lecciones que alimentan este laboratorio. El contenido se conserva en Academy y el laboratorio funciona como apoyo visual.</p></div><a href="/academia?view=program">Ver Academy ↗</a></div><div className="academy-lesson-grid">{ACADEMY_LESSONS.map((item,index)=><a className="academy-lesson" key={item.title} href={`/academia?lesson=${encodeURIComponent(item.title)}`}><span>{String(index+1).padStart(2,'0')} · {item.module}</span><strong>{item.title}</strong><small>{item.detail}</small><em>Abrir lección ↗</em></a>)}</div><p className="academy-links-note">La esquiva no figura como lección independiente en el temario actual; su referencia más cercana es «Los desplazamientos». No se presenta como si el curso ya incluyera una lección específica.</p></section>
    <section className="labnote"><strong>Personaje base · Fighter 01</strong><p>Modelo humano riggeado de base anatómica CC0 (Innerscene / MakeHuman), con rostro liso y guantes de boxeo; sin geometría de pantalón superpuesta. Los movimientos actuales son poses articuladas de demostración; son poses iniciales sobre el esqueleto importado y todavía requieren validación técnica del entrenador.</p></section>
    <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
