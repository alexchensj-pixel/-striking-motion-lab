// El mismo entrenador de las manoplas, ahora sin ellas y con guantes: hace el ejercicio a la vez que el vídeo. Aquí solo se dibuja; qué hace y cuándo lo dice ejercicios.js.
import * as THREE from 'three';
import { dibujosDe, figura, HUESOS, pide, reflejos, ropa, suelo } from '../../Muneco/escena.js';
import { cuerpo } from './cuerpo.js';
import { alOtroLado, ejercicio, EJERCICIOS } from './ejercicios.js';
import { montaHierros } from './hierros.js';
import { muneco, vestido } from './manoplas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, CAMPO = 24, SUBE = 9; // la cámara: lo que abarca y cuánto mira desde arriba, en grados
const OCUPA = { head: 0.15, hand_l: 0.19, hand_r: 0.19, lowerarm_l: 0.06, lowerarm_r: 0.06, spine_03: 0.18, pelvis: 0.19, calf_l: 0.08, calf_r: 0.08, foot_l: 0.09, foot_r: 0.09, ball_l: 0.11, ball_r: 0.11 };
const resuelve = cuerpo(figura);

// `guantes`: false para la fuerza, con las manos libres y su material.
export async function montaCompa(lienzo, { guantes = true } = {}) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.86; render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;
  const [bin, dibujos] = await Promise.all([pide('figura.bin'), dibujosDe(render), document.fonts?.load('900 90px "Barlow Condensed"', 'S/ML').catch(() => {})]);
  const escena = new THREE.Scene(), entorno = reflejos(render); escena.environment = entorno.texture; escena.environmentIntensity = 0.42;
  const { piel, logo } = vestido(false), oscura = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.75, side: THREE.DoubleSide, vertexColors: true });
  const suya = ropa(dibujos, entorno), alReves = ropa(dibujos, entorno, true); // el mismo guante con los colores cambiados: en un espejo, tu izquierda es la izquierda de la pantalla
  const figuras = [suya, alReves].map((r) => { const m = muneco(bin, { piel, tela: oscura, cinta: oscura, guante: r.guante, tira: r.tira }); m.grupo.visible = false; escena.add(m.grupo); return m; });
  const hierros = guantes ? null : montaHierros(escena); if (hierros) escena.traverse((o) => { if ([suya, alReves].some((r) => o.material && (o.material === r.guante || o.material === r.tira))) o.visible = false; });
  const piso = suelo(render, escena); escena.add(piso.plano);
  const metal = new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: 0.42, metalness: 0.5 }), cuero = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.6 });
  const barra = new THREE.Group(), rulo = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.62, 8, 24), cuero); rulo.rotation.z = Math.PI / 2; barra.add(rulo); for (const x of [-0.27, 0.27]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 16), metal); p.position.set(x, -0.5, 0); barra.add(p); } barra.traverse((o) => { o.castShadow = o.receiveShadow = true; }); escena.add(barra);

  const luces = new THREE.Group(); escena.add(luces); // giran con la cámara
  const foco = (x, y, z, color, f) => { const l = new THREE.DirectionalLight(color, f); l.position.set(x, y, z); l.target.position.set(0, 0.9, 0); luces.add(l, l.target); return l; };
  const clave = foco(-1.9, 2.9, 2.3, 0xfff6ec, 3.9); foco(2.2, 1.9, -1.5, 0xff8a45, 4.6); foco(-2.0, 2.2, -1.9, 0xdcebff, 2.6); foco(1.6, 1.2, 2.6, 0xdfeaff, 0.55);
  clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.radius = 3; clave.shadow.bias = -0.0005; clave.shadow.normalBias = 0.02; Object.assign(clave.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 8 });
  const camara = new THREE.PerspectiveCamera(CAMPO, 1, 0.05, 30), hechos = new Map();
  let vivo = true, este = null, otro = false, plano = null, nitidez = Math.min(window.devicePixelRatio || 1, 2), ancho = 0, alto = 0, lentas = 0, antes = 0; render.setPixelRatio(nitidez);

  // Tan cerca como se pueda sin que el movimiento entero se corte. La cámara no se mueve durante el ejercicio.
  function encuadra(w, h) {
    const a = este.mira * (otro ? -1 : 1) * RAD, s = otro !== este.gira ? -1 : 1, e = SUBE * RAD, T = Math.tan(CAMPO * RAD / 2) * 0.95, th = T * (w / h);
    const X = V(Math.cos(a), 0, Math.sin(a)), Z = V(-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), Y = Z.clone().cross(X);
    let ar = -9, ab = -9, de = -9, iz = -9; const p = V(0, 0, 0);
    for (const S of este.cuerpos) for (const [k, r] of Object.entries(OCUPA)) { p.copy(S[k].p); p.x *= s; const x = p.dot(X), y = p.dot(Y), z = p.dot(Z); ar = Math.max(ar, y + z * T + r); ab = Math.max(ab, -y + z * T + r); de = Math.max(de, x + z * th + r); iz = Math.max(iz, -x + z * th + r); }
    const lejos = Math.max((ar + ab) / (2 * T), (de + iz) / (2 * th)); plano = { X, Y, Z, x: (de - iz) / 2, y: (ar - ab) / 2, lejos };
    camara.aspect = w / h; camara.updateProjectionMatrix(); camara.position.copy(X).multiplyScalar(plano.x).addScaledVector(Y, plano.y); p.copy(camara.position); camara.position.addScaledVector(Z, lejos); camara.up.copy(Y); camara.lookAt(p);
    luces.rotation.y = escena.environmentRotation.y = -a; for (const r of [suya, alReves]) r.guante.envMapRotation.y = -a;
  }
  return {
    // `lado`: true para hacerlo con el otro lado (la otra pierna, la otra guardia o un zurdo).
    pon(id, lado = false) {
      if (!hechos.has(id)) hechos.set(id, { gira: false, ...EJERCICIOS[id], ...ejercicio(id, { resuelve }) }); este = hechos.get(id); otro = lado; ancho = 0; hierros?.pon(este, lado);
      figuras[0].grupo.visible = !este.colores; figuras[1].grupo.visible = Boolean(este.colores); barra.visible = Boolean(este.apoyo); if (este.apoyo) { const [x, y, z] = este.apoyo; barra.position.set(x * (otro ? -1 : 1), y, z); barra.children.slice(1).forEach((p) => { p.scale.y = y; p.position.y = -y / 2; }); }
    },
    pinta(q) { // `q`: el segundo por el que va el vídeo
      if (!vivo || !este) return; const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
      if (w !== ancho || h !== alto) { render.setSize(w, h, false); ancho = w; alto = h; encuadra(w, h); }
      // si el móvil no da para tanto, se dibuja con menos puntos antes que ir a tirones
      const ya = performance.now(), dt = ya - antes; antes = ya; if (dt < 250) { lentas = dt > 27 ? lentas + 1 : Math.max(0, lentas - 0.5); if (lentas > 40 && nitidez > 1) { nitidez = Math.max(1, nitidez - 0.5); lentas = 0; render.setPixelRatio(nitidez); render.setSize(w, h, false); } }
      const P = este.en(q, ya / 1000), S = resuelve(otro !== este.gira ? alOtroLado(P) : P), m = figuras[este.colores ? 1 : 0]; m.pon(S); hierros?.pinta(S, ((q % este.dura) + este.dura) % este.dura); luces.position.set(S.pelvis.p.x, 0, S.pelvis.p.z);
      escena.updateMatrixWorld(); m.esqueleto.update(); piso.sombra(S.pelvis.p.x, S.pelvis.p.z); render.render(escena, camara);
    },
    suelta() { vivo = false; escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); for (const r of [suya, alReves]) Object.values(r).forEach((m) => m.dispose()); piso.suelta(); [logo, entorno, ...figuras.map((f) => f.esqueleto), clave.shadow.map, ...dibujos].forEach((x) => x?.dispose?.()); render.dispose(); render.forceContextLoss(); },
  };
}
