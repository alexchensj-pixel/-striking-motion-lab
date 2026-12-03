import React, { useMemo, useRef, useState } from 'react';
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
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          obj.material = obj.material.clone();
          obj.material.color = new THREE.Color('#aeb4bb');
          obj.material.roughness = .78;
          obj.material.metalness = 0;
        }
      }
    });
    const bones = {};
    clone.traverse((obj) => { if (obj.isBone) bones[obj.name] = obj; });
    clone.userData.fighterBones = bones;

    // Matte, featureless shell hides facial detail while preserving the rigged head silhouette.
    const headShell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 32),
      new THREE.MeshStandardMaterial({ color: '#aeb4bb', roughness: .8, metalness: 0 })
    );
    headShell.name = 'faceless-head-shell';
    headShell.position.set(0, 1.66, .018);
    headShell.scale.set(.145, .19, .145);
    headShell.castShadow = true;
    clone.add(headShell);

    // Red Muay Thai shorts: waistband and two shaped legs.
    const red = new THREE.MeshStandardMaterial({ color: '#c91632', roughness: .42, metalness: .02 });
    const trim = new THREE.MeshStandardMaterial({ color: '#f04a5e', roughness: .38, metalness: .02 });
    const waistband = new THREE.Mesh(new THREE.CylinderGeometry(.235, .255, .105, 40), trim);
    waistband.position.set(0, .91, 0); waistband.castShadow = true; clone.add(waistband);
    const shortsBody = new THREE.Mesh(new THREE.CylinderGeometry(.25, .31, .31, 40, 1, false), red);
    shortsBody.position.set(0, .755, 0); shortsBody.castShadow = true; clone.add(shortsBody);
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.145, .175, .29, 28), red);
      leg.position.set(side * .145, .625, 0); leg.castShadow = true; clone.add(leg);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(.155, .012, 8, 28), trim);
      cuff.rotation.x = Math.PI / 2; cuff.position.set(side * .145, .48, 0); clone.add(cuff);
    }

    // Boxing gloves are attached to the actual wrist bones.
    for (const side of ['L', 'R']) {
      const wrist = bones[`wrist.${side}`];
      if (!wrist) continue;
      const glove = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 22), red);
      body.scale.set(.105, .135, .145); body.position.set(0, -.015, .105); body.castShadow = true; glove.add(body);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.072, .082, .105, 24), new THREE.MeshStandardMaterial({ color: '#8f1025', roughness: .5 }));
      cuff.position.set(0, -.12, .005); cuff.castShadow = true; glove.add(cuff);
      glove.name = `boxing-glove-${side}`;
      wrist.add(glove);
    }
    return clone;
  }, [loaded]);

  const root = useRef();
  useFrame((state, dt) => {
    if (!root.current) return;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, yaw, 5, dt);
    const bones = model.userData.fighterBones || {};
    const t = state.clock.elapsedTime * speed;
    const cycle = playing ? (t % (move === 'lowkick' ? 1.5 : 1.35)) / (move === 'lowkick' ? 1.5 : 1.35) : phaseProgress;
    const phase = cycle < .18 ? 0 : cycle < .48 ? 1 : cycle < .62 ? 2 : 3;
    const smooth = THREE.MathUtils.smoothstep(cycle, [0,.18,.48,.62][phase], [ .18,.48,.62,1 ][phase]);
    const blend = (a,b) => THREE.MathUtils.lerp(a,b,smooth);
    const setBone = (name, axis, target, k=9) => {
      const bone = bones[name];
      if (!bone) return;
      if (!bone.userData.restRotation) bone.userData.restRotation = bone.rotation.clone();
      const rest = bone.userData.restRotation;
      bone.rotation[axis] = THREE.MathUtils.damp(bone.rotation[axis], rest[axis] + target, k, dt);
    };
    const resetNames = ['upperarm01.L','upperarm01.R','lowerarm01.L','lowerarm01.R','spine03','spine04','upperleg01.L','upperleg01.R','lowerleg01.L','lowerleg01.R'];
    resetNames.forEach(n => { ['x','y','z'].forEach(a => setBone(n,a,0)); });

    // The animation is a first-pass pose study; trainer validation is still required.
    const jab = move === 'jab', cross = move === 'cross', hook = move === 'hook', slip = move === 'slip', kick = move === 'lowkick';
    const lead = jab || hook ? 'L' : 'R';
    for (const side of ['L','R']) {
      setBone(`upperarm01.${side}`,'z',side==='L'?-0.82:0.82);
      setBone(`upperarm01.${side}`,'x',-.42);
      setBone(`lowerarm01.${side}`,'x',-1.12);
    }
    if (jab || cross || hook) {
      const arm = jab ? [-.02,-.88,-.95,0][phase] : cross ? [0,.22,.38,0][phase] : [0,-.52,-.65,0][phase];
      const elbow = hook ? [-.8,-.72,-.72,-.8][phase] : [-1.15,-.18,-.12,-1.15][phase];
      setBone(`upperarm01.${lead}`,'z',lead==='L'?-arm:arm);
      setBone(`upperarm01.${lead}`,'x',jab||cross?-.48:-.12);
      setBone(`lowerarm01.${lead}`,'x',elbow);
      setBone('spine03','y',cross?blend(0,.32):hook?blend(0,.28):0);
      setBone('spine04','y',cross?blend(0,.22):hook?blend(0,.18):0);
    }
    if (slip) {
      setBone('spine03','z',blend(0,.2)); setBone('spine04','z',blend(0,.14));
      setBone('spine03','y',blend(0,.16));
    }
    if (kick) {
      setBone('upperleg01.R','x',blend(0,-.78));
      setBone('upperleg01.R','z',blend(0,-.18));
      setBone('lowerleg01.R','x',blend(0,-.92));
      setBone('spine03','z',blend(0,-.12));
    }
  });
  return <group ref={root} position={[0,-.9,0]}>
    <primitive object={model} />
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
  const normalizedMove=requestedMove==='low-kick'?'lowkick':requestedMove;
  const allowedMoves=['guard','jab','cross','hook','slip','lowkick'];
  const [yaw,setYaw]=useState(0),[move,setMove]=useState(allowedMoves.includes(normalizedMove)?normalizedMove:'guard'),[playing,setPlaying]=useState(Boolean(allowedMoves.includes(normalizedMove)&&normalizedMove!=='guard')),[speed,setSpeed]=useState(1),[phaseProgress,setPhaseProgress]=useState(0);
  const choose=(v)=>{setMove(v);setPhaseProgress(0);setPlaying(v!=='guard')};
  return <main className={`lab3d${embedMode?' is-embed':''}`}><header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · FIGHTER 01</small></header>
    <section className="labintro"><p>01 / COMBAT SPORTS · 3D LAB</p><h1>Movement <em>Lab</em></h1><p>Un personaje 3D reutilizable para estudiar posiciones y trayectorias. Prototipo visual: valida cada gesto técnico antes de utilizarlo como referencia didáctica.</p></section>
    <section className="viewer"><Canvas camera={{position:[0,.72,5.15],fov:36}} dpr={[1,1.5]} shadows><color attach="background" args={['#08090c']}/><ambientLight intensity={1.45}/><directionalLight position={[3,5,4]} intensity={2.25} castShadow/><directionalLight position={[-3,2,-2]} intensity={.75} color="#aab7ca"/><pointLight position={[-2,1,2]} intensity={.55} color={RED}/><gridHelper args={[8,24,'#252a32','#15191f']} position={[0,-.92,0]}/><Fighter yaw={yaw} move={move} playing={playing} speed={speed} phaseProgress={phaseProgress}/></Canvas><div className="viewerlabel">FACeless FIGHTER · INTERACTIVE 3D VIEW</div></section>
    <nav className="labcontrols"><button onClick={()=>setYaw(0)}>Frontal</button><button onClick={()=>setYaw(Math.PI/2)}>Perfil</button><button onClick={()=>setYaw(Math.PI)}>Espalda</button><button onClick={()=>setYaw(Math.PI*1.5)}>3/4</button></nav>
    <nav className="labcontrols movecontrols">{[['guard','Guardia'],['jab','Jab'],['cross','Cross'],['hook','Hook'],['slip','Esquiva'],['lowkick','Low kick']].map(([id,label])=><button key={id} className={move===id?'accent':''} onClick={()=>choose(id)}>{label}</button>)}<button onClick={()=>setPlaying(v=>!v)}>{playing?'Pausar':'Reproducir'}</button></nav>
    {move!=='guard'&&<section className="phaseguide"><strong>SECUENCIA DEL MOVIMIENTO</strong><div className="phasegrid">{['Preparación','Ejecución','Punto clave','Recuperación'].map((name,i)=><button key={name} className={!playing&&Math.min(3,Math.floor(phaseProgress*4))===i?'phaseactive':''} onClick={()=>{setPlaying(false);setPhaseProgress([.08,.32,.58,.82][i])}}>{`0${i+1} · ${name}`}</button>)}</div><label className="phase-scrub">Fase <strong>{['Preparación','Ejecución','Punto clave','Recuperación'][Math.min(3,Math.floor(phaseProgress*4))]}</strong><input aria-label="Posición del movimiento" type="range" min="0" max="0.999" step="0.005" value={phaseProgress} onChange={e=>{setPlaying(false);setPhaseProgress(Number(e.target.value))}}/></label><p>Selecciona una fase o desplaza el control para inspeccionar la pose. Reproduce para recorrer el ciclo.</p></section>}
    <section className="speedcontrol"><label htmlFor="speed">Velocidad <strong>{speed.toFixed(1)}×</strong></label><input id="speed" type="range" min="0.25" max="1.5" step="0.05" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></section>
    <section className="technique-card"><div className="technique-head"><span>FICHA TÉCNICA · BORRADOR DE ENTRENADOR</span><strong>{TECHNIQUE_NOTES[move].title}</strong></div><h2>{TECHNIQUE_NOTES[move].focus}</h2><div className="technique-columns"><div><h3>Qué observar</h3><ul>{TECHNIQUE_NOTES[move].watch.map(x=><li key={x}>{x}</li>)}</ul></div><div><h3>Errores a vigilar</h3><ul>{TECHNIQUE_NOTES[move].errors.map(x=><li key={x}>{x}</li>)}</ul></div></div><p className="coach-review"><strong>Revisión del entrenador:</strong> {TECHNIQUE_NOTES[move].coach}</p><small>Contenido orientativo pendiente de validación técnica. No es una prescripción biomecánica universal.</small></section>
    <section className="academy-links"><div className="academy-links-head"><div><span>MI SML ACADEMY · TEMARIO REAL</span><h2>Continúa aprendiendo</h2><p>Accede directamente a las lecciones que alimentan este laboratorio. El contenido se conserva en Academy y el laboratorio funciona como apoyo visual.</p></div><a href="/academia?view=program">Ver Academy ↗</a></div><div className="academy-lesson-grid">{ACADEMY_LESSONS.map((item,index)=><a className="academy-lesson" key={item.title} href={`/academia?lesson=${encodeURIComponent(item.title)}`}><span>{String(index+1).padStart(2,'0')} · {item.module}</span><strong>{item.title}</strong><small>{item.detail}</small><em>Abrir lección ↗</em></a>)}</div><p className="academy-links-note">La esquiva no figura como lección independiente en el temario actual; su referencia más cercana es «Los desplazamientos». No se presenta como si el curso ya incluyera una lección específica.</p></section>
    <section className="labnote"><strong>Personaje base · Fighter 01</strong><p>Modelo humano riggeado de base anatómica CC0 (Innerscene / MakeHuman), con shell facial liso, guantes y pantalón rojos. Los movimientos actuales son poses articuladas de demostración; son poses iniciales sobre el esqueleto importado y todavía requieren validación técnica del entrenador.</p></section>
    <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
