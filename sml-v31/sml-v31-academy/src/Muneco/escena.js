// El muñeco en 3D: carga sus archivos (los hace scripts/muneco/web.py), lo mueve y lo dibuja sobre un fondo transparente.
// La pantalla y los botones están en guardia3d.jsx; las líneas, las marcas y los rótulos, en combat/render.js.
import * as THREE from 'three';
import figura from '../Assets/Muneco/figura.json';
import { movimiento } from './movimiento.js';

const ARCHIVOS = import.meta.glob(['../Assets/Muneco/*.bin', '../Assets/Muneco/*.webp'], { eager: true, query: '?url', import: 'default' });
const direccion = (nombre) => ARCHIVOS[`../Assets/Muneco/${nombre}`];
const { huesos: HUESOS, fps: FPS, reposo: REPOSO, centro: CENTRO, corrige: CORRIGE } = figura;
export const TECNICAS = figura.tecnicas;
export const LADO = { L: '#2f6fe0', R: '#d71935' }; // izquierda azul y derecha roja, como la leyenda
const N = HUESOS.length;
const RAD = Math.PI / 180;
const SOMBRA = 0.18; // lo más oscuro que llega a quedar un surco
const LADO_SOMBRA = 3.8; // metros
// Lo que abulta cada parte alrededor de su hueso: para que nada quede fuera de la imagen.
const BULTO = { head: 0.15, hand: 0.10, lowerarm: 0.05, upperarm: 0.09, thigh: 0.12, calf: 0.07, foot: 0.05, ball: 0.10 };
const ABULTA = HUESOS.map((h) => BULTO[h.replace(/_[lr]$/, '')] || 0);

const trae = async (nombre) => { // van comprimidos: pesan un 40 % menos
  const r = await fetch(direccion(nombre));
  if (!r.ok) throw new Error(nombre);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
const guardados = new Map(); // cada archivo se pide una vez
const pide = (nombre) => {
  if (!guardados.has(nombre)) guardados.set(nombre, trae(nombre).catch((e) => { guardados.delete(nombre); throw e; }));
  return guardados.get(nombre);
};

function geometria(bin, { sitio, puntos, caras, corrige, origen, tam }) {
  let p = sitio;
  const lee = (Tipo, cuantos) => { const a = new Tipo(bin, p, cuantos); p += a.byteLength; return a; };
  const pos = Float32Array.from(lee(Uint16Array, puntos * 3), (v, i) => v / 65535 * tam + origen[i % 3]);
  const uv = Float32Array.from(lee(Uint16Array, puntos * 2), (v) => v / 8192);
  const caras_ = lee(Uint16Array, caras * 3);
  const normales = Float32Array.from(lee(Int8Array, puntos * 3), (v) => v / 127);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.BufferAttribute(normales, 3));
  g.setIndex(new THREE.BufferAttribute(caras_, 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(lee(Uint8Array, puntos * 4), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(lee(Uint8Array, puntos * 4), 4, true));
  const tapado = lee(Uint8Array, puntos); // 255: nada cerca que le quite luz
  g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: puntos * 3 }, (_, i) => SOMBRA + (1 - SOMBRA) * tapado[Math.floor(i / 3)] / 255), 3));
  if (corrige) { // las correcciones de codos, rodillas y ropa: cuánto se mueve cada punto con cada una
    const quien = lee(Uint16Array, corrige), cuanto = lee(Int8Array, corrige * 3 * CORRIGE.length);
    g.morphTargetsRelative = true;
    g.morphAttributes.position = CORRIGE.map((_, c) => {
      const a = new Int8Array(puntos * 3);
      quien.forEach((i, j) => { for (let x = 0; x < 3; x++) a[i * 3 + x] = cuanto[(c * corrige + j) * 3 + x]; });
      return new THREE.BufferAttribute(a, 3);
    });
  }
  return g;
}

// Cuatro paneles de luz, como los focos de los vídeos: principal a un lado, contraluz naranja y contraluz frío. Dan los brillos de los guantes.
function reflejos(render) {
  const cuarto = new THREE.Scene();
  const panel = (x, y, z, ancho, alto, color, fuerza) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); cuarto.add(m);
  };
  cuarto.background = new THREE.Color(0x0a0b0e);
  panel(-3.0, 2.2, 1.6, 1.5, 1.5, 0xfff4ea, 22);
  panel(2.4, 0.4, 3.4, 3, 3, 0xc6ddff, 0.55);
  panel(2.6, 1.0, -2.0, 1.1, 2.6, 0xff954f, 20);
  panel(-2.0, 1.8, -2.4, 1.1, 1.8, 0xd6e6ff, 9);
  const pmrem = new THREE.PMREMGenerator(render);
  const luz = pmrem.fromScene(cuarto, 0.03);
  pmrem.dispose();
  cuarto.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return luz;
}

// La sombra en el suelo: se mira el muñeco desde debajo del suelo, en negro, y se difumina.
function suelo(render, escena) {
  const PX = 256;
  const nueva = () => new THREE.WebGLRenderTarget(PX, PX);
  const a = nueva(), b = nueva();
  const camara = new THREE.OrthographicCamera(-LADO_SOMBRA / 2, LADO_SOMBRA / 2, LADO_SOMBRA / 2, -LADO_SOMBRA / 2, 0.01, 1.9);
  camara.position.y = -0.015; camara.rotation.x = Math.PI / 2;
  const negro = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  negro.onBeforeCompile = (s) => { // en la transparencia, el bulto entero (lo de cerca del suelo pesa más); en el rojo, solo lo que lo toca
    s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'gl_FragColor = vec4( 1.0 - smoothstep( 0.015, 0.075, fragCoordZ ), 0.0, 0.0, pow( 1.0 - fragCoordZ, 1.7 ) );');
  };
  const PASA = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const difumina = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: PASA,
    fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec2 s = vec2(0.0); for (int i = -5; i <= 5; i++) { float k = float(i); s += vec2(texture2D(t, v + d * k * 0.3).r, texture2D(t, v + d * k).a) * exp(-k * k / 11.0); } s /= 5.73; gl_FragColor = vec4(s.x, 0.0, 0.0, s.y); }',
  });
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), difumina); hoja.frustumCulled = false;
  const sola = new THREE.Scene(); sola.add(hoja);
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(LADO_SOMBRA, LADO_SOMBRA), new THREE.ShaderMaterial({
    uniforms: { t: { value: a.texture } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u = vec2(uv.x, 1.0 - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D t; varying vec2 u;
      void main(){
        vec2 e = smoothstep(vec2(0.0), vec2(0.06), u) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - u);
        vec2 s = texture2D(t, u).ar * e.x * e.y;
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - (1.0 - 0.86 * min(1.0, s.x * 1.25)) * (1.0 - 0.8 * s.y));
      }`,
  }));
  plano.rotation.x = -Math.PI / 2;
  return {
    plano,
    sombra(x, z) {
      camara.position.x = plano.position.x = x; camara.position.z = plano.position.z = z;
      render.shadowMap.autoUpdate = false; plano.visible = false; escena.overrideMaterial = negro;
      render.setRenderTarget(a); render.render(escena, camara);
      escena.overrideMaterial = null; plano.visible = true;
      for (const r of [2.6, 1.2]) for (const [de, x_, y_] of [[a, r / PX, 0], [b, 0, r / PX]]) {
        difumina.uniforms.t.value = de.texture; difumina.uniforms.d.value.set(x_, y_); render.setRenderTarget(de === a ? b : a); render.render(sola, camara);
      }
      render.setRenderTarget(null); render.shadowMap.autoUpdate = true;
    },
    suelta() { [a, b, negro, difumina, hoja.geometry, plano.geometry, plano.material].forEach((x) => x.dispose()); },
  };
}

// Izquierda y derecha: el guante cambia su naranja por el color de su lado y la piel lleva una tobillera. Se mira dónde está cada punto en reposo.
function porLados(material, { guante = false, reves = false } = {}) {
  material.onBeforeCompile = (s) => {
    s.uniforms.izq = { value: new THREE.Color(reves ? LADO.R : LADO.L) }; s.uniforms.der = { value: new THREE.Color(reves ? LADO.L : LADO.R) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vReposo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvReposo = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vReposo; uniform vec3 izq; uniform vec3 der;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 lado = vReposo.x > 0.0 ? izq : der;
        ${guante ? 'diffuseColor.rgb = mix(diffuseColor.rgb, lado, clamp((diffuseColor.r - diffuseColor.b) * 1.15, 0.0, 1.0));'
    : 'float ancho = fwidth(vReposo.y); diffuseColor.rgb = mix(diffuseColor.rgb, lado * 0.92, smoothstep(0.072 - ancho, 0.072 + ancho, vReposo.y) * (1.0 - smoothstep(0.172 - ancho, 0.172 + ancho, vReposo.y)));'}`);
  };
  return material;
}

// El brazo del rival, para las defensas: el brazo izquierdo del muñeco, en gris, recto y apuntando a él. En un espejo es el derecho. Se desvanece hacia el hombro.
function brazoRival(piezas, reflejo) {
  const donde = (n) => new THREE.Vector3(...REPOSO[HUESOS.indexOf(n)]);
  const hombro = donde('upperarm_l'), codo = donde('lowerarm_l'), centro = donde('hand_l').add(new THREE.Vector3(...CENTRO.hand_l));
  const DE = ['upperarm_l', 'lowerarm_l', 'hand_l'].map((n) => HUESOS.indexOf(n));
  const eje = centro.clone().sub(codo).normalize(); // en reposo el codo está algo doblado: la parte de arriba se endereza
  const recto = new THREE.Quaternion().setFromUnitVectors(hombro.clone().sub(codo).normalize(), eje.clone().negate());
  const lado = new THREE.Vector3().crossVectors(eje, hombro.clone().sub(codo)).normalize(); // y todo se gira para que el puño vaya hacia -z con la palma hacia abajo
  const hacia = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)).multiply(new THREE.Matrix4().makeBasis(eje, lado, new THREE.Vector3().crossVectors(eje, lado)).transpose());
  const grupo = new THREE.Group(), materiales = []; const v = new THREE.Vector3(), w = new THREE.Vector3();
  for (const [n, g] of Object.entries(piezas)) {
    const { position, normal, uv, color, skinIndex, skinWeight } = g.attributes; const cara = g.index.array;
    const peso = (i, h) => [0, 1, 2, 3].reduce((s, k) => s + (skinIndex.array[i * 4 + k] === h ? skinWeight.array[i * 4 + k] / 255 : 0), 0);
    const suyo = (i) => DE.reduce((s, h) => s + peso(i, h), 0) > 0.55;
    const nuevo = new Map(), P = [], Nm = [], U = [], C = [], I = [];
    for (let k = 0; k < cara.length; k += 3) if (suyo(cara[k]) && suyo(cara[k + 1]) && suyo(cara[k + 2])) for (let c = 0; c < 3; c++) {
      const i = cara[k + c];
      if (!nuevo.has(i)) {
        nuevo.set(i, nuevo.size); const arriba = peso(i, DE[0]) / (DE.reduce((s, h) => s + peso(i, h), 0) || 1);
        v.fromBufferAttribute(position, i).sub(codo); w.copy(v).applyQuaternion(recto); v.lerp(w, arriba).add(codo).sub(centro).applyMatrix4(hacia); P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(normal, i); w.copy(v).applyQuaternion(recto); v.lerp(w, arriba).applyMatrix4(hacia).normalize(); Nm.push(v.x, v.y, v.z);
        U.push(uv.getX(i), uv.getY(i)); C.push(color.getX(i), color.getY(i), color.getZ(i));
      }
      I.push(nuevo.get(i));
    }
    const q = new THREE.BufferGeometry(); for (const [a, x, t] of [['position', P, 3], ['normal', Nm, 3], ['uv', U, 2], ['color', C, 3]]) q.setAttribute(a, new THREE.Float32BufferAttribute(x, t)); q.setIndex(I);
    const cuero = n === 'guante'; const ve = { value: 0 };
    const m = new THREE.MeshStandardMaterial({ color: cuero ? 0x9aa0a8 : n === 'piel' ? 0x6a6d73 : 0x33363b, roughness: cuero ? 0.4 : 0.6, envMap: cuero ? reflejo : null, envMapIntensity: 0.5, vertexColors: true, transparent: true });
    m.onBeforeCompile = (s) => {
      s.uniforms.ve = ve;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHombro;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHombro = position.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ve; varying float vHombro;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= ve * (1.0 - smoothstep(0.26, 0.52, vHombro));');
    };
    materiales.push({ m, ve, q }); const malla = new THREE.Mesh(q, m); malla.frustumCulled = false; grupo.add(malla);
  }
  return { grupo, ve(k) { grupo.visible = k > 0.01; materiales.forEach(({ ve }) => { ve.value = k; }); }, suelta() { materiales.forEach(({ m, q }) => { m.dispose(); q.dispose(); }); } };
}

// Su ropa: el pantalón y la cinta de SML, y los guantes con el color de cada lado.
const LETRAS = { pantalon: [[0.065, 0.66, 0.125, 0.22]], cinta: [[0.1875, 0, 0.125, 1], [0.6875, 0, 0.125, 1]], guante: [[0.39, 0.26, 0.22, 0.2]], tira: [[0.375, 0.27, 0.25, 0.46]] }; // dónde está la marca en cada dibujo: x, y, ancho y alto, de 0 a 1
const daLaVuelta = ({ image: i }, trozos) => { const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d'), w = i.width, h = i.height; g.drawImage(i, 0, 0); for (const [x, y, a, b] of trozos) { g.setTransform(-1, 0, 0, 1, (2 * x + a) * w, 0); g.drawImage(i, x * w, y * h, a * w, b * h, x * w, y * h, a * w, b * h); } return c; };
// `reves`: con la marca al revés, para cuando la imagen se da la vuelta en pantalla.
const dibujosDe = (render, reves = false) => Promise.all(Object.entries(LETRAS).map(async ([n, trozos]) => {
  const d = await new THREE.TextureLoader().loadAsync(direccion(`dibujo-${n}.webp`)); if (reves) { d.image = daLaVuelta(d, trozos); d.needsUpdate = true; }
  d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy()); return d;
}));
function ropa([pantalon, cinta, guante, tira], entorno, reves = false) {
  const MATERIAL = {
    piel: porLados(new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.56, vertexColors: true }), { reves }),
    tela: new THREE.MeshStandardMaterial({ map: pantalon, roughness: 0.52, side: THREE.DoubleSide, vertexColors: true }),
    cinta: new THREE.MeshStandardMaterial({ map: cinta, roughness: 0.62, side: THREE.DoubleSide, vertexColors: true }),
    guante: porLados(new THREE.MeshStandardMaterial({ map: guante, roughness: 0.34, envMap: entorno.texture, envMapIntensity: 0.62, vertexColors: true }), { guante: true, reves }), // el cuero brilla más
    tira: new THREE.MeshStandardMaterial({ map: tira, roughness: 0.55, vertexColors: true }),
  };
  Object.values(MATERIAL).forEach((m) => { if (m.side === THREE.FrontSide) m.shadowSide = THREE.BackSide; }); // si no, la piel se hace sombra a sí misma
  return MATERIAL;
}

// Lo que también usa el entrenador con manoplas (Client/entrenador/manoplas.js): el mismo cuerpo, con otros movimientos.
export { HUESOS, REPOSO, dibujosDe, direccion, figura, geometria, pide, reflejos, ropa, suelo };

const suave = (k) => k * k * (3 - 2 * k);
const vuelta = (de, a) => { const d = ((a - de + 540) % 360 + 360) % 360 - 180; return de + d; }; // el camino corto para girar

// `dibujado` se llama después de cada imagen, para pintar encima y debajo lo que haga falta con las mismas medidas.
// `rival(mov)`: en las defensas, por dónde llega su puño.
export async function montaMuneco(lienzo, { tecnica, lado: l0 = -37, alto: a0 = 11, dibujado = () => {}, rival: trayecto = () => null, quieto = false }) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.78;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;

  const [bin, dibujos] = await Promise.all([pide('figura.bin'), dibujosDe(render)]);

  const escena = new THREE.Scene();
  const entorno = reflejos(render);
  escena.environment = entorno.texture; escena.environmentIntensity = 0.36;
  const MATERIAL = ropa(dibujos, entorno);
  const huesos = HUESOS.map(() => new THREE.Bone());
  const esqueleto = new THREE.Skeleton(huesos, REPOSO.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)));
  const cuerpo = new THREE.Group(); cuerpo.add(...huesos);
  const seCorrigen = [], piezas = {};
  for (const [n, pieza] of Object.entries(figura.piezas)) {
    const m = new THREE.SkinnedMesh(piezas[n] = geometria(bin, pieza), MATERIAL[n]);
    m.bind(esqueleto, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    cuerpo.add(m);
    if (m.morphTargetInfluences) seCorrigen.push(m.morphTargetInfluences);
  }
  const luces = new THREE.Group(); // giran con la cámara: el músculo se marca igual desde cualquier lado
  const foco = (tipo, x, y, z, color, fuerza, hacia = 1.1) => {
    const l = new tipo(color, fuerza); l.position.set(x, y, z); l.target.position.set(0, hacia, 0); luces.add(l, l.target); return l;
  };
  const clave = foco(THREE.DirectionalLight, -2.7, 2.8, 1.55, 0xfff6ec, 4.3);
  const contra = foco(THREE.DirectionalLight, 2.0, 1.9, -1.6, 0xff9a55, 3.6);
  for (const [l, px] of [[clave, 1024], [contra, 512]]) {
    l.castShadow = true; l.shadow.mapSize.set(px, px); l.shadow.radius = 4 * px / 1024; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02;
    Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
  }
  foco(THREE.DirectionalLight, -1.6, 2.5, -1.9, 0xe8f3ff, 1.25);
  foco(THREE.DirectionalLight, 2.0, 1.3, 3.2, 0xe4f0ff, 0.22);
  const piso = suelo(render, escena);
  escena.add(cuerpo, luces, piso.plano);
  let rival = null; // se hace la primera vez que se pide una defensa
  const camara = new THREE.PerspectiveCamera(29, 1, 0.1, 40);

  // Estado: qué técnica, en qué momento (de 0 a 1), del fallo (0) a la forma correcta (1) y desde dónde se mira.
  let mov = null, puntos = null, t = 0, andando = false, ritmo = 1, mezcla = 1, haciaMezcla = 1, pedido = 0, llega = null;
  let lado = l0, alto = a0, haciaLado = l0, haciaAlto = a0, cuadro = null, turno = 0, antes = 0, vivo = true, visible = true;

  const va = new THREE.Vector3(), vb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const lee = (l, i, h, v, q) => { const k = ((l * mov.cuadros + i) * N + h) * 7, d = mov.datos; v.set(d[k], d[k + 1], d[k + 2]).multiplyScalar(3 / 32767); q.set(d[k + 3], d[k + 4], d[k + 5], d[k + 6]).normalize(); };
  const va2 = new THREE.Vector3(), qa2 = new THREE.Quaternion();
  const fotograma = () => ((t * mov.cuadros) % mov.cuadros + mov.cuadros) % mov.cuadros;
  const enMomento = (l, h, v, q) => {
    const f = fotograma(); const i = Math.floor(f);
    lee(l, i, h, v, q); lee(l, (i + 1) % mov.cuadros, h, vb, qb);
    v.lerp(vb, f - i); q.slerp(qb, f - i);
  };
  const correccion = (l, c) => {
    const f = fotograma(); const i = Math.floor(f); const de = (j) => mov.datos[(2 * N * 7 + l * CORRIGE.length) * mov.cuadros + j * CORRIGE.length + c];
    return (de(i) + (de((i + 1) % mov.cuadros) - de(i)) * (f - i)) / 32767 * CORRIGE[c];
  };
  const coloca = () => {
    const m = suave(mezcla);
    huesos.forEach((b, h) => {
      if (m <= 0 || m >= 1) enMomento(m >= 1 ? 1 : 0, h, b.position, b.quaternion);
      else { enMomento(0, h, va, qa); enMomento(1, h, va2, qa2); b.position.lerpVectors(va, va2, m); b.quaternion.slerpQuaternions(qa, qa2, m); }
    });
    CORRIGE.forEach((_, c) => { const v = correccion(0, c) * (1 - m) + correccion(1, c) * m; seCorrigen.forEach((s) => { s[c] = v; }); });
  };

  // Todo el movimiento, el bueno y el del fallo, cabe en la imagen desde donde se mire: al girar, el muñeco no se corta ni salta.
  const mide = () => {
    const q = [];
    for (let l = 0; l < 2; l++) for (let i = 0; i < mov.cuadros; i += 2) for (let h = 0; h < N; h++) if (ABULTA[h]) {
      lee(l, i, h, va, qa); const c = CENTRO[HUESOS[h]]; if (c) va.add(vb.set(...c).applyQuaternion(qa));
      q.push(va.x, va.y, va.z, ABULTA[h]);
    }
    mov.rival?.entra.forEach((p) => q.push(...p, 0.1)); // y un poco del brazo del rival
    puntos = new Float32Array(q);
  };
  const encuadra = () => {
    const f = lado * RAD, e = alto * RAD;
    const ejes = [[Math.cos(f), 0, -Math.sin(f)], [-Math.sin(e) * Math.sin(f), Math.cos(e), -Math.sin(e) * Math.cos(f)], [Math.cos(e) * Math.sin(f), Math.sin(e), Math.cos(e) * Math.cos(f)]]; // derecha, arriba y hacia la cámara
    const T = Math.tan(camara.fov * RAD / 2), aire = Math.min(34, tam.y * 0.075); // arriba y abajo queda sitio para la leyenda
    const tv = T * (1 - 2 * aire / tam.y), th = T * camara.aspect * (1 - 2 * Math.min(12, tam.x * 0.03) / tam.x);
    // cada lado de la imagen es un plano que pasa por la cámara: se busca el que deja todos los puntos dentro
    let ar = -1e9, ab = -1e9, de = -1e9, iz = -1e9;
    for (let i = 0; i < puntos.length; i += 4) {
      const [x, y, z, r] = [puntos[i], puntos[i + 1], puntos[i + 2], puntos[i + 3]];
      const [a, b, c] = ejes.map((n) => n[0] * x + n[1] * y + n[2] * z);
      ar = Math.max(ar, b + c * tv + r * Math.hypot(1, tv)); ab = Math.max(ab, -b + c * tv + r * Math.hypot(1, tv));
      de = Math.max(de, a + c * th + r * Math.hypot(1, th)); iz = Math.max(iz, -a + c * th + r * Math.hypot(1, th));
    }
    const d = Math.max((ar + ab) / (2 * tv), (de + iz) / (2 * th));
    return { x: (de - iz) / 2, y: (ar - ab) / 2, d, ejes };
  };

  const tam = new THREE.Vector2();
  const ajusta = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return false;
    render.getSize(tam); if (tam.x !== w || tam.y !== h) { render.setSize(w, h, false); tam.set(w, h); camara.aspect = w / h; camara.updateProjectionMatrix(); cuadro = null; }
    return true;
  };
  const parte = (quien, donde) => { // el centro de una parte del cuerpo (o de varias)
    donde.set(0, 0, 0);
    for (const n of quien) { const b = huesos[HUESOS.indexOf(n)]; va2.copy(b.position); if (CENTRO[n]) va2.add(vb.set(...CENTRO[n]).applyQuaternion(b.quaternion)); donde.addScaledVector(va2, 1 / quien.length); }
    return donde;
  };
  const aLaPantalla = ({ huesos: quien, radio }) => {
    parte(quien, va);
    const lejos = va.distanceTo(camara.position); va.project(camara);
    return { x: (va.x + 1) / 2 * tam.x, y: (1 - va.y) / 2 * tam.y, r: radio / lejos / Math.tan(camara.fov * RAD / 2) * tam.y / 2 };
  };

  const postura = () => { // la que se ve ahora mismo
    const m = suave(mezcla); if (m <= 0 || m >= 1) return mov.pose(m >= 1 ? 1 : 0, t);
    const junta = (a, b) => (typeof a === 'number' ? a + (b - a) * m : Array.isArray(a) ? a.map((v, i) => junta(v, b[i])) : Object.fromEntries(Object.keys(a).map((k) => [k, junta(a[k], b[k])])));
    return junta(mov.pose(0, t), mov.pose(1, t));
  };
  const proyecta = (p) => { // un punto en metros, a píxeles: x, y, lo lejos que está y lo que mide ahí un metro
    va.set(p[0], p[1], p[2]).applyMatrix4(camara.matrixWorldInverse); const d = -va.z; va.applyMatrix4(camara.projectionMatrix);
    return { x: (va.x + 1) / 2 * tam.x, y: (1 - va.y) / 2 * tam.y, d, s: tam.y / 2 / Math.tan(camara.fov * RAD / 2) / Math.max(0.2, d) };
  };

  const pinta = (ahora) => {
    turno = 0; if (!vivo || !mov || !visible) return;
    const dt = Math.min(0.05, antes ? (ahora - antes) / 1000 : 0); antes = ahora;
    let sigue = false;
    if (andando) { t = (t + dt * ritmo / mov.dura) % 1; sigue = true; }
    if (mezcla !== haciaMezcla) { mezcla = quieto ? haciaMezcla : haciaMezcla ? Math.min(1, mezcla + dt / 0.28) : Math.max(0, mezcla - dt / 0.28); sigue = true; }
    const k = quieto ? 1 : 1 - Math.exp(-dt * 7);
    if (Math.abs(haciaLado - lado) > 0.05 || Math.abs(haciaAlto - alto) > 0.05) { lado += (haciaLado - lado) * k; alto += (haciaAlto - alto) * k; sigue = true; } else { lado = haciaLado; alto = haciaAlto; }
    if (!ajusta()) return;
    coloca();
    const e = encuadra();
    if (!cuadro) cuadro = { x: e.x, y: e.y, d: e.d };
    else for (const c of ['x', 'y', 'd']) { if (Math.abs(e[c] - cuadro[c]) > 0.0005) { cuadro[c] += (e[c] - cuadro[c]) * (quieto ? 1 : 1 - Math.exp(-dt * 9)); sigue = true; } }
    const { x, y, d } = cuadro;
    camara.position.set(...[0, 1, 2].map((i) => e.ejes[0][i] * x + e.ejes[1][i] * y + e.ejes[2][i] * d));
    camara.up.set(...e.ejes[1]); camara.lookAt(va.set(...[0, 1, 2].map((i) => e.ejes[0][i] * x + e.ejes[1][i] * y)));
    camara.updateMatrixWorld();
    const p = huesos[0].position;
    luces.position.set(p.x, 0, p.z); luces.rotation.y = lado * RAD; escena.environmentRotation.y = MATERIAL.guante.envMapRotation.y = lado * RAD;
    const puno = mov.rival?.donde(t); rival?.ve(puno ? puno[3] : 0); if (puno) { const [x, y, z, , giro, lado] = puno; rival.grupo.position.set(x, y, z); rival.grupo.rotation.y = giro; rival.grupo.scale.x = lado; }
    escena.updateMatrixWorld(); esqueleto.update(); // three.js no lo pone al día en el primero de los dos dibujos, y la sombra iba una postura por detrás
    piso.sombra(p.x, p.z);
    render.render(escena, camara);
    const { aro, foco: cuando } = mov; const ahi = !haciaMezcla && t * mov.dura >= cuando[0] && t * mov.dura <= cuando[1] ? aro.mal : [];
    dibujado({ t, andando, w: tam.x, h: tam.y, mov, l: haciaMezcla, postura: postura(), proyecta, ojo: camara.position.toArray(), aros: ahi.map(([quien, radio]) => aLaPantalla({ huesos: quien, radio: radio * 1.9 })) });
    if (sigue) repite(); else antes = 0;
  };
  const repite = () => { if (!turno && vivo) turno = requestAnimationFrame(pinta); };
  const observa = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(repite); observa?.observe(lienzo);
  const asoma = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((a) => { visible = a.at(-1).isIntersecting; antes = 0; if (visible) repite(); }); asoma?.observe(lienzo);

  // Cambia de técnica. Si mientras carga se pide otro momento, se queda en ese.
  const pon = async (id, desde = 0) => {
    const mio = pedido += 1; llega = desde; const datos = new Int16Array(await pide(`${id}.bin`)); if (!vivo || mio !== pedido) return;
    mov = { ...TECNICAS[id], id, datos, ...movimiento(figura, id, datos) }; mov.rival = trayecto(mov); mide();
    if (mov.rival && !rival) { rival = brazoRival({ piel: piezas.piel, guante: piezas.guante, tira: piezas.tira }, entorno.texture); escena.add(rival.grupo); render.compile(escena, camara); }
    cuadro = null; t = llega; llega = null; antes = 0; repite();
  };
  await pon(tecnica);

  return {
    pon,
    anda(si) { andando = si; antes = 0; repite(); },
    ritmo(x) { ritmo = x; },
    lleva(x) { if (llega === null) t = x; else llega = x; antes = 0; repite(); }, // la barra y las fases
    gira(dx, dy) { haciaLado -= dx * 0.57; haciaAlto = Math.max(1, Math.min(86, haciaAlto + dy * 0.34)); lado = haciaLado; alto = haciaAlto; repite(); },
    mira(l, a) { haciaLado = vuelta(lado, l); haciaAlto = a; antes = 0; repite(); },
    bien(si) { haciaMezcla = si ? 1 : 0; antes = 0; repite(); }, // de la forma correcta al fallo y al revés, sin saltos
    repinta() { antes = 0; repite(); },
    suelta() {
      vivo = false; cancelAnimationFrame(turno); observa?.disconnect(); asoma?.disconnect();
      cuerpo.traverse((o) => { o.geometry?.dispose(); }); Object.values(MATERIAL).forEach((m) => m.dispose()); dibujos.forEach((d) => d.dispose());
      rival?.suelta(); piso.suelta(); entorno.dispose(); esqueleto.dispose(); render.dispose(); render.forceContextLoss();
    },
  };
}
