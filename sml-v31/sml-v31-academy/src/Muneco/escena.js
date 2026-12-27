// El muñeco en 3D: carga sus archivos (los hace scripts/muneco/web.py), lo mueve y lo dibuja. Los botones están en Tecnica3D.jsx.
import * as THREE from 'three';
import figura from '../Assets/Muneco/figura.json';

const ARCHIVOS = import.meta.glob(['../Assets/Muneco/*.bin', '../Assets/Muneco/*.webp'], { eager: true, query: '?url', import: 'default' });
const direccion = (nombre) => ARCHIVOS[`../Assets/Muneco/${nombre}`];
const { huesos: HUESOS, fps: FPS, reposo: REPOSO, centro: CENTRO, corrige: CORRIGE } = figura;
export const TECNICAS = figura.tecnicas;
const N = HUESOS.length;
const RAD = Math.PI / 180;
const SOMBRA = 0.18; // lo más oscuro que llega a quedar un surco
export const FONDO = '#131418';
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

// El suelo: un círculo de luz que se funde con el fondo y, encima, la sombra del muñeco. Para la sombra se mira el muñeco desde debajo del suelo, en negro, y se difumina.
function suelo(render, escena) {
  const LADO = 3.8, PX = 256;
  const nueva = () => new THREE.WebGLRenderTarget(PX, PX);
  const a = nueva(), b = nueva();
  const camara = new THREE.OrthographicCamera(-LADO / 2, LADO / 2, LADO / 2, -LADO / 2, 0.01, 1.9);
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
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShaderMaterial({
    uniforms: { t: { value: a.texture }, c: { value: new THREE.Vector2() }, fondo: { value: new THREE.Color(FONDO).convertLinearToSRGB() }, luz: { value: new THREE.Color('#2f2f31').convertLinearToSRGB() } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D t; uniform vec2 c; uniform vec3 fondo; uniform vec3 luz; varying vec2 p;
      void main(){
        vec2 q = p - c; float k = 1.0 - smoothstep(0.0, 2.3, length(q)); k = k * k * (3.0 - 2.0 * k);
        vec2 u = q / ${LADO.toFixed(1)} + 0.5; vec2 e = smoothstep(vec2(0.0), vec2(0.06), u) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - u);
        vec2 s = texture2D(t, u).ar * e.x * e.y;
        float grano = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(mix(fondo, luz, k) * (1.0 - 0.86 * min(1.0, s.x * 1.25)) * (1.0 - 0.8 * s.y) + grano / 200.0, 1.0);
      }`,
  }));
  plano.rotation.x = -Math.PI / 2;
  const claro = new THREE.Color();
  return {
    plano,
    sombra(x, z) {
      camara.position.x = plano.position.x = x; camara.position.z = plano.position.z = z; plano.material.uniforms.c.value.set(x, z);
      const fondo = escena.background; render.getClearColor(claro); const alfa = render.getClearAlpha();
      render.shadowMap.autoUpdate = false; plano.visible = false; escena.background = null; escena.overrideMaterial = negro; render.setClearColor(0x000000, 0);
      render.setRenderTarget(a); render.render(escena, camara);
      escena.overrideMaterial = null; escena.background = fondo; plano.visible = true;
      for (const r of [2.6, 1.2]) for (const [de, x_, y_] of [[a, r / PX, 0], [b, 0, r / PX]]) {
        difumina.uniforms.t.value = de.texture; difumina.uniforms.d.value.set(x_, y_); render.setRenderTarget(de === a ? b : a); render.render(sola, camara);
      }
      render.setRenderTarget(null); render.setClearColor(claro, alfa); render.shadowMap.autoUpdate = true;
    },
    suelta() { [a, b, negro, difumina, hoja.geometry, plano.geometry, plano.material].forEach((x) => x.dispose()); },
  };
}

const suave = (k) => k * k * (3 - 2 * k);
const vuelta = (de, a) => { const d = ((a - de + 540) % 360 + 360) % 360 - 180; return de + d; }; // el camino corto para girar

export async function montaMuneco(lienzo, { tecnica, aviso = () => {}, dibujado = () => {}, quieto = false }) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error y se enseña el vídeo
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.78;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;

  const [bin, ...dibujos] = await Promise.all([pide('figura.bin'), ...['pantalon', 'cinta', 'guante', 'tira'].map((n) => new THREE.TextureLoader().loadAsync(direccion(`dibujo-${n}.webp`)))]);
  for (const d of dibujos) { d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy()); }
  const [pantalon, cinta, guante, tira] = dibujos;

  const escena = new THREE.Scene(); escena.background = new THREE.Color(FONDO);
  const entorno = reflejos(render);
  escena.environment = entorno.texture; escena.environmentIntensity = 0.36;
  const MATERIAL = {
    piel: new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.56, vertexColors: true }),
    tela: new THREE.MeshStandardMaterial({ map: pantalon, roughness: 0.52, side: THREE.DoubleSide, vertexColors: true }),
    cinta: new THREE.MeshStandardMaterial({ map: cinta, roughness: 0.62, side: THREE.DoubleSide, vertexColors: true }),
    guante: new THREE.MeshStandardMaterial({ map: guante, roughness: 0.34, envMap: entorno.texture, envMapIntensity: 0.62, vertexColors: true }), // el cuero brilla más
    tira: new THREE.MeshStandardMaterial({ map: tira, roughness: 0.55, vertexColors: true }),
  };
  Object.values(MATERIAL).forEach((m) => { if (m.side === THREE.FrontSide) m.shadowSide = THREE.BackSide; }); // si no, la piel se hace sombra a sí misma
  const huesos = HUESOS.map(() => new THREE.Bone());
  const esqueleto = new THREE.Skeleton(huesos, REPOSO.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)));
  const cuerpo = new THREE.Group(); cuerpo.add(...huesos);
  const seCorrigen = [];
  for (const [n, pieza] of Object.entries(figura.piezas)) {
    const m = new THREE.SkinnedMesh(geometria(bin, pieza), MATERIAL[n]);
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
  const camara = new THREE.PerspectiveCamera(29, 1, 0.1, 40);

  // Estado: qué técnica, en qué momento, desde dónde se mira y, si se está parando en un paso, dónde.
  let mov = null, puntos = null, t = 0, andando = false, ritmo = 1, hasta = null, mezcla = 1, haciaMezcla = 1, marca = null, aviso_ = null, cerca = 0;
  let lado = 0, alto = 6, haciaLado = 0, haciaAlto = 6, cuadro = null, turno = 0, antes = 0, vivo = true, visible = true;
  const dura = () => mov.cuadros / FPS;

  const va = new THREE.Vector3(), vb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const lee = (l, i, h, v, q) => { const k = ((l * mov.cuadros + i) * N + h) * 7, d = mov.datos; v.set(d[k], d[k + 1], d[k + 2]).multiplyScalar(3 / 32767); q.set(d[k + 3], d[k + 4], d[k + 5], d[k + 6]).normalize(); };
  const va2 = new THREE.Vector3(), vc = new THREE.Vector3(), qa2 = new THREE.Quaternion(), mira = new THREE.Vector3();
  const fotograma = () => ((t * FPS) % mov.cuadros + mov.cuadros) % mov.cuadros;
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
    puntos = new Float32Array(q);
  };
  const encuadra = () => {
    const f = lado * RAD, e = alto * RAD;
    const ejes = [[Math.cos(f), 0, -Math.sin(f)], [-Math.sin(e) * Math.sin(f), Math.cos(e), -Math.sin(e) * Math.cos(f)], [Math.cos(e) * Math.sin(f), Math.sin(e), Math.cos(e) * Math.cos(f)]]; // derecha, arriba y hacia la cámara
    const tv = Math.tan(camara.fov * RAD / 2) * 0.97, th = tv * camara.aspect;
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
    render.getSize(tam); if (tam.x !== w || tam.y !== h) { render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); cuadro = null; }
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

  const pinta = (ahora) => {
    turno = 0; if (!vivo || !mov || !visible) return;
    const dt = Math.min(0.05, antes ? (ahora - antes) / 1000 : 0); antes = ahora;
    let sigue = false;
    if (andando) {
      t += dt * ritmo; sigue = true;
      if (hasta !== null && t >= hasta) { t = hasta; hasta = null; andando = false; aviso({ andando }); } else if (t >= dura()) t %= dura();
    }
    if (mezcla !== haciaMezcla) { mezcla = quieto ? haciaMezcla : haciaMezcla ? Math.min(1, mezcla + dt / 0.28) : Math.max(0, mezcla - dt / 0.28); sigue = true; }
    const k = quieto ? 1 : 1 - Math.exp(-dt * 7);
    if (Math.abs(haciaLado - lado) > 0.05 || Math.abs(haciaAlto - alto) > 0.05) { lado += (haciaLado - lado) * k; alto += (haciaAlto - alto) * k; sigue = true; } else { lado = haciaLado; alto = haciaAlto; }
    if (!ajusta()) return;
    coloca();
    const e = encuadra();
    if (!cuadro) cuadro = { x: e.x, y: e.y, d: e.d };
    else for (const c of ['x', 'y', 'd']) { if (Math.abs(e[c] - cuadro[c]) > 0.0005) { cuadro[c] += (e[c] - cuadro[c]) * (quieto ? 1 : 1 - Math.exp(-dt * 9)); sigue = true; } }
    // parado en un paso, la cámara se acerca a lo que se señala sin dejar de ver casi todo el cuerpo
    const lejos = marca ? Math.max(0, ...marca.map((m) => parte(m.huesos, va).distanceTo(parte(marca[0].huesos, vc)))) : 0; // con dos partes separadas, menos
    const quiere = marca ? Math.min(1, Math.max(0, 1.25 - lejos)) : 0; if (Math.abs(quiere - cerca) > 0.002) { cerca += (quiere - cerca) * (quieto ? 1 : 1 - Math.exp(-dt * 6)); sigue = true; } else cerca = quiere;
    if (marca) { mira.set(0, 0, 0); marca.forEach((m) => mira.addScaledVector(parte(m.huesos, va), 1 / marca.length)); }
    const z = suave(cerca); const [cx, cy, fondo] = e.ejes.map((n) => n[0] * mira.x + n[1] * mira.y + n[2] * mira.z);
    const x = cuadro.x + (cx - cuadro.x) * 0.55 * z, y = cuadro.y + (cy - cuadro.y) * 0.55 * z, d = cuadro.d + (fondo * 0.55 - cuadro.d * 0.29) * z;
    camara.position.set(...[0, 1, 2].map((i) => e.ejes[0][i] * x + e.ejes[1][i] * y + e.ejes[2][i] * d));
    camara.up.set(...e.ejes[1]); camara.lookAt(va.set(...[0, 1, 2].map((i) => e.ejes[0][i] * x + e.ejes[1][i] * y)));
    camara.updateMatrixWorld();
    const p = huesos[0].position;
    luces.position.set(p.x, 0, p.z); luces.rotation.y = lado * RAD; escena.environmentRotation.y = MATERIAL.guante.envMapRotation.y = lado * RAD;
    escena.updateMatrixWorld(); esqueleto.update(); // three.js no lo pone al día en el primero de los dos dibujos, y la sombra iba una postura por detrás
    piso.sombra(p.x, p.z);
    render.render(escena, camara);
    const ahi = marca || (aviso_ && t >= aviso_.de && t <= aviso_.a ? aviso_.marca : null);
    dibujado({ t, dura: dura(), andando, marca: ahi ? ahi.map(aLaPantalla) : null });
    if (sigue) repite(); else antes = 0;
  };
  const repite = () => { if (!turno && vivo) turno = requestAnimationFrame(pinta); };
  const observa = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(repite); observa?.observe(lienzo);
  const asoma = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((a) => { visible = a.at(-1).isIntersecting; antes = 0; if (visible) repite(); }); asoma?.observe(lienzo);

  const pon = async (id) => {
    const datos = new Int16Array(await pide(`${id}.bin`)); if (!vivo) return;
    mov = { ...TECNICAS[id], datos }; mide(); cuadro = null; t = 0; hasta = null; marca = aviso_ = null; cerca = 0;
    lado = haciaLado = mov.lado; alto = haciaAlto = mov.alto; repite();
  };
  await pon(tecnica);

  return {
    pon,
    anda(si) { andando = si; hasta = null; marca = si ? null : marca; antes = 0; aviso({ andando }); repite(); },
    ritmo(x) { ritmo = x; },
    lleva(x) { t = x * dura(); andando = false; hasta = null; marca = null; aviso({ andando }); repite(); }, // la barra
    gira(dx, dy) { haciaLado -= dx * 0.55; haciaAlto = Math.max(-2, Math.min(75, haciaAlto + dy * 0.35)); lado = haciaLado; alto = haciaAlto; repite(); },
    mira(l, a) { haciaLado = vuelta(lado, l); haciaAlto = a; antes = 0; repite(); },
    // De la forma correcta al fallo y al revés, sin saltos. `marca`: lo que se señala ahí parado; `aviso`: lo mismo, mientras se mueve, entre dos segundos.
    bien(si, { marca: m, aviso: a } = {}) { haciaMezcla = si ? 1 : 0; if (m !== undefined) marca = m; aviso_ = a || null; antes = 0; repite(); },
    // Un paso: el movimiento llega despacio a ese momento, se para y se señala la parte.
    paso({ t: cuando, lado: l, alto: a, marca: m }) {
      marca = m || null; if (l !== undefined) { haciaLado = vuelta(lado, l); haciaAlto = a; }
      if (quieto) { t = cuando; andando = false; hasta = null; } else { t = Math.max(0, cuando - 0.55); hasta = cuando; andando = true; }
      ritmo = quieto ? ritmo : 0.6; antes = 0; aviso({ andando }); repite();
    },
    estado: () => ({ t, lado: haciaLado, alto: haciaAlto, andando }),
    suelta() {
      vivo = false; cancelAnimationFrame(turno); observa?.disconnect(); asoma?.disconnect();
      cuerpo.traverse((o) => { o.geometry?.dispose(); }); Object.values(MATERIAL).forEach((m) => m.dispose()); dibujos.forEach((d) => d.dispose());
      piso.suelta(); entorno.dispose(); esqueleto.dispose(); render.dispose(); render.forceContextLoss();
    },
  };
}
