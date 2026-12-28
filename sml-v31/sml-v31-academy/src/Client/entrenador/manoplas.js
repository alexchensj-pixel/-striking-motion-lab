// El entrenador con las manoplas, en 3D: el mismo muñeco de las lecciones, vestido de negro y de frente a quien entrena.
// Aquí solo se dibuja. Dónde va cada mano lo dice guion.js, y cuándo, motor.js.
import * as THREE from 'three';
import { HUESOS, REPOSO, direccion, figura, geometria, pide, reflejos } from '../../Muneco/escena.js';
import { movimiento } from '../../Muneco/movimiento.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const H = (n) => HUESOS.indexOf(n);
const REP = Object.fromEntries(HUESOS.map((n, i) => [n, V(...REPOSO[i])]));
const base = (a, b) => { const y = b.clone().addScaledVector(a, -b.dot(a)).normalize(); return new THREE.Matrix4().makeBasis(a, y, a.clone().cross(y)); };
const giroDe = (a, b, a0, b0) => new THREE.Quaternion().setFromRotationMatrix(base(a, b).multiply(base(a0, b0).transpose()));
const CAMPO = 42; // lo que abarca la vista, en grados, de arriba abajo

// Un brazo: del hombro a la muñeca, con el codo hacia `polo`. Si no llega, se queda estirado hacia allí.
function brazo(lado, hombro, meta, polo) {
  const h0 = REP[`upperarm_${lado}`], c0 = REP[`lowerarm_${lado}`], m0 = REP[`hand_${lado}`], a = h0.distanceTo(c0), b = c0.distanceTo(m0);
  const k = meta.clone().sub(hombro), n = Math.min(Math.max(k.length(), Math.abs(a - b) + 1e-3), (a + b) * 0.985); k.normalize();
  const x = (a * a - b * b + n * n) / (2 * n), alto = Math.sqrt(Math.max(0, a * a - x * x)), p = polo.clone().addScaledVector(k, -polo.dot(k)).normalize();
  const codo = hombro.clone().addScaledVector(k, x).addScaledVector(p, alto), mano = hombro.clone().addScaledVector(k, n);
  const d1 = codo.clone().sub(hombro).normalize(), d2 = mano.clone().sub(codo).normalize(), nn = d1.clone().cross(d2).normalize();
  const e1 = c0.clone().sub(h0).normalize(), e2 = m0.clone().sub(c0).normalize(), n0 = e1.clone().cross(e2).normalize();
  return { codo, mano, arriba: giroDe(d1, nn, e1, n0), abajo: giroDe(d2, nn, e2, n0), hacia: d2 };
}

const dibujo = (ancho, alto, reves, pinta) => { const c = document.createElement('canvas'); c.width = ancho; c.height = alto; const g = c.getContext('2d'); if (reves) { g.translate(ancho, 0); g.scale(-1, 1); } pinta(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const marca = (g, px, x, y) => { g.font = `900 ${px}px "Barlow Condensed"`; g.textAlign = 'left'; x -= g.measureText('S/ML').width / 2; for (const l of 'S/ML') { g.fillStyle = l === '/' ? '#e85a24' : '#e8e6e0'; g.fillText(l, x, y); x += g.measureText(l).width; } };
const caraDe = (brilla, reves) => dibujo(512, 512, reves, (g) => {
  g.fillStyle = brilla ? '#000' : '#1b1c1f'; g.fillRect(0, 0, 512, 512);
  if (!brilla) { const r = g.createRadialGradient(256, 240, 30, 256, 256, 260); r.addColorStop(0, 'rgba(70,72,78,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }
  const aro = (k, ancho, color) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, e = 2 / 2.6; g.lineTo(256 + 256 * k * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** e, 256 + 256 * k * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** e); } g.closePath(); g.stroke(); };
  aro(0.86, brilla ? 26 : 11, '#e85a24'); if (!brilla) aro(0.78, 2, 'rgba(255,255,255,.18)');
  g.fillStyle = brilla ? '#e85a24' : '#e8e6e0'; g.beginPath(); g.arc(256, 282, brilla ? 46 : 26, 0, Math.PI * 2); g.fill(); if (!brilla) marca(g, 92, 256, 178);
});
// La manopla: una almohadilla redondeada, algo curvada hacia quien pega. Primero la cara y después el dorso.
function almohadilla(a = 0.104, b = 0.128, g = 0.03, curva = 0.03) {
  const P = [], U = [], I = [], nr = 40, na = 72, e = 2 / 2.6, s = (v, p) => Math.sign(v) * Math.abs(v) ** p;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) {
    const f = Math.PI / 2 - Math.PI * i / nr, t = j / na * Math.PI * 2, r = Math.abs(Math.cos(f)) ** 0.62, z = s(Math.sin(f), 0.62), x = r * s(Math.cos(t), e), y = r * s(Math.sin(t), e);
    P.push(x * a * (0.9 + 0.13 * y - 0.05 * y * y), y * b, z * g + curva * (x * x * 0.8 + y * y)); U.push(x / 2 + 0.5, y / 2 + 0.5);
  }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const k = i * (na + 1) + j; I.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals();
  q.addGroup(0, nr / 2 * na * 6, 0); q.addGroup(nr / 2 * na * 6, nr / 2 * na * 6, 1); return q;
}

// Camiseta negra pintada sobre el cuerpo, con las mangas a medio brazo y la marca en el pecho.
function vestido(reves) {
  const piel = new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.56, vertexColors: true }); const logo = dibujo(512, 256, reves, (g) => marca(g, 230, 256, 208));
  piel.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { ho: { value: REP.upperarm_l }, ej: { value: REP.lowerarm_l.clone().sub(REP.upperarm_l).normalize() }, logo: { value: logo } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; varying vec3 vNR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position; vNR = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; varying vec3 vNR; uniform vec3 ho; uniform vec3 ej; uniform sampler2D logo; float tela_;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 q = vec3(abs(vR.x), vR.y, vR.z); float s_ = dot(q - ho, ej); float an = fwidth(s_) + 0.0015;
        float cuello = 1.505 - 0.35 * max(0.0, 0.07 - abs(vR.x)) * step(0.0, vNR.z); float ac = fwidth(vR.y) + 0.0015;
        float br = smoothstep(0.196, 0.204, q.x) * step(1.0, vR.y); tela_ = (1.0 - br * smoothstep(0.135 - an, 0.135 + an, s_)) * (1.0 - smoothstep(cuello - ac, cuello + ac, vR.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.019, 0.023), tela_);
        float borde = br * smoothstep(0.121 - an, 0.121 + an, s_) * tela_; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.10, 0.018), borde * 0.9);
        vec2 l_ = (vR.xy - vec2(0.0, 1.315)) / vec2(0.21, 0.105) + 0.5; vec4 c_ = texture2D(logo, clamp(l_, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, c_.rgb * 0.8, c_.a * 0.95 * step(0.15, vNR.z) * step(0.0, l_.x) * step(l_.x, 1.0) * step(0.0, l_.y) * step(l_.y, 1.0));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.82, tela_);');
  };
  piel.shadowSide = THREE.BackSide; return { piel, logo }; // si no, la piel se hace sombra a sí misma
}

// `zurdo`: la imagen se da la vuelta en pantalla, así que los letreros se escriben al revés para que se lean bien. `baja()`: cuántos puntos hay que bajarlo para dejar sitio encima.
export async function montaEntrenador(lienzo, { zurdo = false, baja = () => 0 } = {}) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.86; render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;
  const [bin, guardia] = await Promise.all([pide('figura.bin'), pide('guardia.bin'), document.fonts?.load('900 90px "Barlow Condensed"', 'S/ML').catch(() => {})]);
  const escena = new THREE.Scene(), entorno = reflejos(render); escena.environment = entorno.texture; escena.environmentIntensity = 0.42;
  const mov = movimiento(figura, 'guardia', new Int16Array(guardia)); const DE_PIE = HUESOS.map((_, i) => { const [p, q] = mov.hueso(1, 0.42, i); return [V(p[0] + 0.022, p[1], p[2]), new THREE.Quaternion(...q)]; });
  const todo = new THREE.Group(); escena.add(todo); // gira entero cuando pivotas

  const { piel, logo } = vestido(zurdo), oscura = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.75, side: THREE.DoubleSide, vertexColors: true });
  const huesos = HUESOS.map(() => new THREE.Bone()), esqueleto = new THREE.Skeleton(huesos, REPOSO.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))); const cuerpo = new THREE.Group(); cuerpo.add(...huesos);
  for (const n of ['piel', 'tela', 'cinta']) { const m = new THREE.SkinnedMesh(geometria(bin, figura.piezas[n]), n === 'piel' ? piel : oscura); m.bind(esqueleto, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; cuerpo.add(m); }
  todo.add(cuerpo);

  const gm = almohadilla(), tm = caraDe(false, zurdo), te = caraDe(true, zurdo), dorso = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.55 }), vivo = new THREE.MeshStandardMaterial({ color: 0xe85a24, roughness: 0.5 });
  const bola = new THREE.SphereGeometry(1, 32, 20), anillo = new THREE.TorusGeometry(0.043, 0.013, 12, 40), tubo = new THREE.CapsuleGeometry(0.043, 0.085, 10, 28);
  const manopla = () => {
    const cara = new THREE.MeshStandardMaterial({ map: tm, roughness: 0.6, envMap: entorno.texture, envMapIntensity: 0.55, emissive: 0xffffff, emissiveMap: te, emissiveIntensity: 0 });
    const pieza = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; return x; };
    const g = new THREE.Group(), a = pieza(gm, [cara, dorso]), puno = pieza(bola, dorso), muneca = pieza(tubo, dorso); a.receiveShadow = true; puno.scale.set(0.062, 0.088, 0.044); puno.position.set(0, -0.016, -0.034); muneca.position.set(0, -0.064, -0.041); muneca.rotation.x = 0.14; g.add(a, puno, muneca); // la muñeca va de la mano al dorso: no se ve cortada desde ningún lado
    const correa = pieza(anillo, vivo); correa.scale.set(1, 1, 1.9); todo.add(g, correa); return { g, cara, correa };
  };
  const pads = { l: manopla(), r: manopla() };

  // clave a un lado, contraluz naranja al otro y un relleno suave
  const foco = (x, y, z, color, f) => { const l = new THREE.DirectionalLight(color, f); l.position.set(x, y, z); l.target.position.set(0, 1.3, 0); escena.add(l, l.target); return l; };
  const clave = foco(-1.9, 2.9, 2.3, 0xfff6ec, 3.9); foco(2.2, 1.9, -1.5, 0xff8a45, 4.6); foco(-2.0, 2.2, -1.9, 0xdcebff, 2.6); foco(1.6, 1.2, 2.6, 0xdfeaff, 0.55);
  clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.radius = 3; clave.shadow.bias = -0.0005; clave.shadow.normalBias = 0.02; Object.assign(clave.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: 0.5, far: 8 });
  const camara = new THREE.PerspectiveCamera(CAMPO, 1, 0.05, 30);

  const _p = V(0, 0, 0), _g = new THREE.Quaternion(), _e = new THREE.Euler(), ADELANTE = V(0, 0, 1);
  const TRONCO = { spine_01: 0.35, spine_02: 0.7, spine_03: 1, clavicle_l: 1, clavicle_r: 1, upperarm_l: 1, upperarm_r: 1, neck_01: 1, head: 1 }; // cuánto gira cada parte cuando gira el pecho
  let nitidez = Math.min(window.devicePixelRatio || 1, 2), ancho = 0, alto = 0, lentas = 0, antes = 0, vivo_ = true; render.setPixelRatio(nitidez);

  function pinta({ mano, normal, arriba, torso = 0, inclina = 0, ladea = 0, bota = 0, paso = 0, giro = 0, brillo, ojo, mira, rueda = 0 }) {
    if (!vivo_) return; const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    if (w !== ancho || h !== alto) { ancho = w; alto = h; render.setSize(w, h, false); camara.aspect = w / h; camara.setViewOffset(w, h, 0, -baja(), w, h); }
    // si el móvil no da para tanto, se dibuja con menos puntos antes que ir a tirones
    const ya = performance.now(), dt = ya - antes; antes = ya; if (dt < 250) { lentas = dt > 27 ? lentas + 1 : Math.max(0, lentas - 0.5); if (lentas > 40 && nitidez > 1) { nitidez = Math.max(1, nitidez - 0.5); lentas = 0; render.setPixelRatio(nitidez); render.setSize(w, h, false); } }
    // las piernas y el tronco salen de su guardia; el pecho se gira hacia quien entrena
    huesos.forEach((b, i) => { b.position.copy(DE_PIE[i][0]); b.position.y += bota; b.position.z += paso; b.quaternion.copy(DE_PIE[i][1]); });
    const cen = huesos[H('pelvis')].position.clone(), { x, y, z } = new THREE.Euler().setFromQuaternion(huesos[H('spine_03')].quaternion, 'YXZ');
    for (const [n, k] of Object.entries(TRONCO)) { const b = huesos[H(n)]; _g.setFromEuler(_e.set((inclina - x * 0.6) * k, (torso - y) * k, (ladea - z) * k, 'YXZ')); b.position.copy(_p.copy(b.position).sub(cen).applyQuaternion(_g).add(cen)); b.quaternion.premultiply(_g); }
    const cabeza = huesos[H('head')], c = new THREE.Euler().setFromQuaternion(cabeza.quaternion, 'YXZ'); cabeza.quaternion.setFromEuler(_e.set(0.06, c.y * 0.15, c.z * 0.3, 'YXZ')); huesos[H('neck_01')].quaternion.slerp(cabeza.quaternion, 0.5); // siempre te mira
    for (const l of ['l', 'r']) {
      const { g, cara, correa } = pads[l], no = V(...normal[l]).normalize(), up = V(...arriba[l]), ar = up.addScaledVector(no, -up.dot(no)).normalize();
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ar.clone().cross(no), ar, no)); cara.emissiveIntensity = brillo[l] * 1.5;
      const muneca = V(...mano[l]).addScaledVector(ar, -0.108).addScaledVector(no, -0.047), b = brazo(l, huesos[H(`upperarm_${l}`)].position, muneca, V(l === 'l' ? 1 : -1, -0.75, -0.2));
      g.position.set(...mano[l]).add(_p.copy(b.mano).sub(muneca)); // la manopla nunca se separa de la mano
      correa.position.copy(b.mano).addScaledVector(b.hacia, -0.004); correa.quaternion.setFromUnitVectors(ADELANTE, b.hacia);
      huesos[H(`upperarm_${l}`)].quaternion.copy(b.arriba); huesos[H(`lowerarm_${l}`)].position.copy(b.codo); huesos[H(`lowerarm_${l}`)].quaternion.copy(b.abajo); huesos[H(`hand_${l}`)].position.copy(b.mano); huesos[H(`hand_${l}`)].quaternion.copy(b.abajo);
    }
    todo.rotation.y = giro; camara.position.set(...ojo); camara.up.set(Math.sin(rueda), Math.cos(rueda), 0); camara.lookAt(_p.set(...mira));
    escena.updateMatrixWorld(); esqueleto.update(); render.render(escena, camara);
  }
  return { pinta, suelta() { vivo_ = false; escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); [tm, te, logo, entorno, esqueleto, clave.shadow.map].forEach((x) => x?.dispose?.()); render.dispose(); render.forceContextLoss?.(); } };
}
