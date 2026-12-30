// El entrenador con las manoplas y el peto, en 3D: el mismo muñeco de las lecciones, vestido de negro y de frente a quien entrena.
// Aquí solo se dibuja. Dónde va cada mano lo dice guion.js, y cuándo, motor.js.
import * as THREE from 'three';
import { HUESOS, REPOSO, dibujosDe, figura, geometria, pide, reflejos, ropa, suelo } from '../../Muneco/escena.js';
import { cuerpo } from './cuerpo.js';
import { CABEZA, ejes, enElCuerpo, ESCUDO, LO_MAS_BAJO } from './guion.js';
import { combina, LEJOS } from './tuyo.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const REP = Object.fromEntries(HUESOS.map((n, i) => [n, V(...REPOSO[i])]));
const resuelve = cuerpo(figura);
const CAMPO = 42; // lo que abarca la vista, en grados, de arriba abajo
const DE_LADO = { campo: 24, gira: 100, sube: 13, alto: 1.98, medio: 0.90 }; // desde dónde se ve a los dos: la cámara, cuántos metros de alto ocupan y a qué altura les cae el centro

const dibujo = (ancho, alto, reves, pinta) => { const c = document.createElement('canvas'); c.width = ancho; c.height = alto; const g = c.getContext('2d'); if (reves) { g.translate(ancho, 0); g.scale(-1, 1); } pinta(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const marca = (g, px, x, y, letra = '#e8e6e0') => { g.font = `900 ${px}px "Barlow Condensed"`; g.textAlign = 'left'; x -= g.measureText('S/ML').width / 2; for (const l of 'S/ML') { g.fillStyle = l === '/' ? '#e85a24' : letra; g.fillText(l, x, y); x += g.measureText(l).width; } };
const caraDe = (brilla, reves) => dibujo(512, 512, reves, (g) => {
  g.fillStyle = brilla ? '#000' : '#1b1c1f'; g.fillRect(0, 0, 512, 512);
  if (!brilla) { const r = g.createRadialGradient(256, 240, 30, 256, 256, 260); r.addColorStop(0, 'rgba(70,72,78,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }
  const aro = (k, ancho, color) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, e = 2 / 2.6; g.lineTo(256 + 256 * k * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** e, 256 + 256 * k * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** e); } g.closePath(); g.stroke(); };
  aro(0.86, brilla ? 26 : 11, '#e85a24'); if (!brilla) aro(0.78, 2, 'rgba(255,255,255,.18)');
  g.fillStyle = brilla ? '#e85a24' : '#e8e6e0'; g.beginPath(); g.arc(256, 282, brilla ? 46 : 26, 0, Math.PI * 2); g.fill(); if (!brilla) marca(g, 92, 256, 178);
});
const malla = (P, U, I) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q; };
const cuadros = (filas, columnas) => { const I = []; for (let i = 0; i < filas; i++) for (let j = 0; j < columnas; j++) { const k = i * (columnas + 1) + j; I.push(k, k + columnas + 1, k + 1, k + 1, k + columnas + 1, k + columnas + 2); } return I; };
const redondea = (v, p) => Math.sign(v) * Math.abs(v) ** p;
// La manopla: una almohadilla redondeada, algo curvada hacia quien pega. Primero la cara y después el dorso.
function almohadilla(a = 0.104, b = 0.128, g = 0.03, curva = 0.03) {
  const P = [], U = [], nr = 40, na = 72, e = 2 / 2.6;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) {
    const f = Math.PI / 2 - Math.PI * i / nr, t = j / na * Math.PI * 2, r = Math.abs(Math.cos(f)) ** 0.62, z = redondea(Math.sin(f), 0.62), x = r * redondea(Math.cos(t), e), y = r * redondea(Math.sin(t), e);
    P.push(x * a * (0.9 + 0.13 * y - 0.05 * y * y), y * b, z * g + curva * (x * x * 0.8 + y * y)); U.push(x / 2 + 0.5, y / 2 + 0.5);
  }
  const q = malla(P, U, cuadros(nr, na)); q.addGroup(0, nr / 2 * na * 6, 0); q.addGroup(nr / 2 * na * 6, nr / 2 * na * 6, 1); return q;
}
// El escudo para el low: un colchón alto y recto, con las esquinas redondas y un asa arriba. Primero la cara y después los cantos y el dorso.
function colchon({ ancho, alto, grueso, abomba }, esquina = 0.06, canto = 0.036) {
  const a = ancho / 2, b = alto / 2, g = grueso / 2, borde = (d) => { const p = []; for (const [x, y, de] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 8; i++) { const t = (de + i * 90 / 8) * Math.PI / 180; p.push([x * (a - esquina) + Math.cos(t) * (esquina - d), y * (b - esquina) + Math.sin(t) * (esquina - d)]); } return [...p, p[0]]; }; // el contorno, metido `d` hacia dentro
  const curva = Array.from({ length: 6 }, (_, i) => (i + 1) / 6 * Math.PI / 2), llano = [0, 0.3, 0.6, 0.85, 1], filas = [...llano.map((k) => [canto, k, g + abomba * (1 - k ** 4)]), ...curva.map((t) => [canto * (1 - Math.sin(t)), 1, g - canto * (1 - Math.cos(t))]), ...[0, ...curva].map((t) => [canto * (1 - Math.cos(t)), 1, -g + canto * (1 - Math.sin(t))]), ...llano.slice(0, -1).reverse().map((k) => [canto, k, -g])];
  const P = [], U = []; for (const [d, k, z] of filas) for (const [x, y] of borde(d)) { P.push(x * k, y * k, z); U.push(x * k / ancho + 0.5, y * k / alto + 0.5); }
  const n = P.length / 3 / filas.length - 1, cara = llano.length + 2, q = malla(P, U, cuadros(filas.length - 1, n)); q.addGroup(0, cara * n * 6, 0); q.addGroup(cara * n * 6, (filas.length - 1 - cara) * n * 6, 1); return q;
}
const tramo = (r, a, b) => { const d = b.clone().sub(a); return new THREE.CapsuleGeometry(r, d.length(), 3, 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(...a.clone().lerp(b, 0.5)); };
const junta = (piezas) => { const P = [], N = [], I = []; for (const g of piezas) { const n = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + n); g.dispose(); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setIndex(I); return q; };
const cadena = (r, ...puntos) => puntos.slice(1).map((b, i) => tramo(r, V(...puntos[i]), V(...b)));
// El asa, arriba, y la mano cerrada que la coge. De la mano: x, a lo largo del asa; y, hacia la muñeca; z, hacia el dorso.
const asa = () => junta(cadena(0.0085, [-0.066, -0.052, 0], [-0.063, -0.016, 0], [-0.045, 0, 0], [0.045, 0, 0], [0.063, -0.016, 0], [0.066, -0.052, 0]));
const mano = () => junta([
  ...[[-0.031, 0], [-0.0105, -0.003], [0.0105, -0.002], [0.030, 0.003]].flatMap(([x, y]) => cadena(0.0112, [x, 0.026, 0.021], [x, y - 0.010, 0.0235], [x, y - 0.0205, 0.004], [x, y - 0.010, -0.016], [x, 0.012, -0.018])),
  ...cadena(0.0122, [-0.030, 0.058, -0.004], [-0.043, 0.026, -0.010], [-0.030, 0.004, -0.028], [-0.010, -0.004, -0.031]),
  new THREE.SphereGeometry(1, 18, 12).scale(0.043, 0.040, 0.0205).translate(0, 0.040, 0.0085), new THREE.CapsuleGeometry(0.0265, 0.034, 4, 16).scale(1.06, 1, 0.86).translate(0, 0.072, 0.003),
]);
const telaDelEscudo = (brilla, reves) => dibujo(512, 964, reves, (g) => { // como la cara de la manopla; el punto, donde le das
  const y = 482 - ESCUDO.diana / ESCUDO.alto * 964; g.fillStyle = brilla ? '#000' : '#1b1c1f'; g.fillRect(0, 0, 512, 964);
  if (!brilla) { const r = g.createRadialGradient(256, y, 40, 256, 482, 560); r.addColorStop(0, 'rgba(78,81,88,.60)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 964); }
  const marco = (d, ancho, color) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); g.roundRect(d, d, 512 - 2 * d, 964 - 2 * d, 96 - d * 0.6); g.stroke(); }; marco(46, brilla ? 40 : 20, '#e85a24'); if (!brilla) marco(74, 3, 'rgba(255,255,255,.18)');
  g.fillStyle = brilla ? '#e85a24' : '#e8e6e0'; g.beginPath(); g.arc(256, y, brilla ? 72 : 40, 0, Math.PI * 2); g.fill(); if (!brilla) marca(g, 150, 256, y - 110);
});

// El peto: un acolchado que le rodea la barriga y se cierra por detrás con una correa. Está hecho a la medida de la cintura del muñeco y se mueve con su tronco.
const ESPALDA = [[80, 0.182], [100, 0.176], [120, 0.158], [140, 0.128], [160, 0.101], [180, 0.090]]; // de la cintura a la espalda: a cuántos grados y a cuánto del centro
const TRONCO = [[0.94, 1, 0, 0, 0], [1.00, 0.75, 0.25, 0, 0], [1.06, 0.4, 0.5, 0.1, 0], [1.12, 0.08, 0.4, 0.5, 0.02], [1.18, 0, 0.1, 0.6, 0.3], [1.24, 0, 0.03, 0.2, 0.77]]; // a cada altura, con qué parte del tronco se mueve
const entreFilas = (tabla, x) => { const i = Math.max(1, tabla.findIndex((f) => f[0] >= x)); const a = tabla[i < 1 ? tabla.length - 1 : i - 1], b = tabla[i] || a, k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0] || 1))); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); };
function peto() {
  const pieza = (columnas, vueltas, punto) => { // `punto(j, i)`: por dónde va, en grados desde el centro, a qué distancia y a qué altura, y qué trozo del dibujo lleva
    const P = [], U = [], K = [], W = []; for (let i = 0; i <= vueltas; i++) for (let j = 0; j <= columnas; j++) { const [g, r, y, u, v] = punto(j / columnas, i / vueltas), a = g * Math.PI / 180; P.push(Math.sin(a) * r, y, Math.cos(a) * r); U.push(u, v); K.push(0, 1, 2, 3); W.push(...entreFilas(TRONCO, y)); }
    const q = malla(P, U, cuadros(vueltas, columnas)); q.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(K, 4)); q.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); return q; // pelvis y las tres partes de la columna son los cuatro primeros huesos
  };
  const lado = (g) => 1 / Math.hypot(Math.sin(g * Math.PI / 180) / 0.215, Math.cos(g * Math.PI / 180) / 0.172), espalda = (g) => entreFilas(ESPALDA, g)[0];
  const delante = pieza(56, 28, (j, i) => { const g = (j * 2 - 1) * 88, k = Math.abs(j * 2 - 1), f = i * Math.PI * 2 + Math.PI, alto = 0.142 - 0.052 * k ** 3, y = redondea(Math.sin(f), 0.55), grueso = 0.010 + 0.034 * Math.sqrt(1 - k ** 5); return [g, lado(g) * (0.985 - 0.105 * Math.max(0, y) ** 1.3) + 0.003 + grueso * (0.5 + redondea(Math.cos(f), 0.6) * 0.5), 1.082 + 0.012 * (1 - k * k) + alto * y, j, y / 2 + 0.5]; });
  const correa = pieza(48, 8, (j, i) => { const g = 82 + j * 196, a = g > 180 ? 360 - g : g, f = i * Math.PI * 2 + Math.PI, k = Math.min(1, Math.max(0, (a - 84) / 28)); return [g, lado(a) * (1 - k) + espalda(a) * k + 0.010 + 0.005 * Math.cos(f), 1.072 + 0.034 * redondea(Math.sin(f), 0.4), 0.02, 0.5]; });
  return { delante, correa };
}
const telaDelPeto = (brilla, reves) => dibujo(1536, 512, reves, (g) => {
  if (brilla) { g.fillStyle = '#000'; g.fillRect(0, 0, 1536, 512); g.strokeStyle = '#e85a24'; g.lineWidth = 26; g.beginPath(); g.roundRect(440, 44, 656, 424, 70); g.stroke(); marca(g, 230, 768, 336, '#e85a24'); return; }
  g.fillStyle = '#1a1b1f'; g.fillRect(0, 0, 1536, 512); const r = g.createRadialGradient(768, 220, 60, 768, 256, 760); r.addColorStop(0, 'rgba(78,81,88,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 1536, 512);
  g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 3; for (const x of [430, 1106]) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x, 452); g.stroke(); }
  g.fillStyle = '#e85a24'; for (const y of [30, 464]) g.fillRect(0, y, 1536, 18); g.fillRect(14, 30, 16, 452); g.fillRect(1506, 30, 16, 452); marca(g, 230, 768, 336);
});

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
        float br = smoothstep(0.196, 0.204, q.x) * step(1.0, vR.y); tela_ = (1.0 - br * smoothstep(0.135 - an, 0.135 + an, s_)) * (1.0 - smoothstep(cuello - ac, cuello + ac, vR.y)) * step(0.9, vR.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.019, 0.023), tela_);
        float borde = br * smoothstep(0.121 - an, 0.121 + an, s_) * tela_; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.10, 0.018), borde * 0.9);
        vec2 l_ = (vR.xy - vec2(0.0, 1.315)) / vec2(0.21, 0.105) + 0.5; vec4 c_ = texture2D(logo, clamp(l_, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, c_.rgb * 0.8, c_.a * 0.95 * step(0.15, vNR.z) * step(0.0, l_.x) * step(l_.x, 1.0) * step(0.0, l_.y) * step(l_.y, 1.0));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.82, tela_);');
  };
  piel.shadowSide = THREE.BackSide; return { piel, logo }; // si no, la piel se hace sombra a sí misma
}

// Un muñeco con su ropa. `pon(S)`: cómo va cada hueso, tal como lo da cuerpo.js.
function muneco(bin, ropa) {
  const huesos = HUESOS.map(() => new THREE.Bone()), esqueleto = new THREE.Skeleton(huesos, REPOSO.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))), grupo = new THREE.Group(); grupo.add(...huesos);
  const viste = (geo, material) => { const m = new THREE.SkinnedMesh(geo, material); m.bind(esqueleto, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; grupo.add(m); return m; };
  for (const [n, m] of Object.entries(ropa)) viste(geometria(bin, figura.piezas[n]), m);
  return { grupo, esqueleto, viste, pon(S) { HUESOS.forEach((h, i) => { huesos[i].position.copy(S[h].p); huesos[i].quaternion.copy(S[h].q); }); } };
}

// `zurdo`: la imagen se da la vuelta en pantalla, así que los letreros se escriben al revés para que se lean bien. `baja()`: cuántos puntos hay que bajarlo para dejar sitio encima. `hueco()`: de lado, cuántos puntos de cada borde ocupan los textos.
export async function montaEntrenador(lienzo, { zurdo = false, baja = () => 0, hueco = () => ({}) } = {}) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.86; render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;
  const [bin, dibujos] = await Promise.all([pide('figura.bin'), dibujosDe(render, zurdo), document.fonts?.load('900 90px "Barlow Condensed"', 'S/ML').catch(() => {})]);
  const escena = new THREE.Scene(), entorno = reflejos(render); escena.environment = entorno.texture; escena.environmentIntensity = 0.42;
  const todo = new THREE.Group(); escena.add(todo); // gira entero cuando pivotas

  const { piel, logo } = vestido(zurdo), oscura = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.75, side: THREE.DoubleSide, vertexColors: true });
  const el = muneco(bin, { piel, tela: oscura, cinta: oscura }), { delante, correa: cinturon } = peto(), tp = telaDelPeto(false, zurdo), bp = telaDelPeto(true, zurdo); todo.add(el.grupo);
  const barriga = new THREE.MeshStandardMaterial({ map: tp, roughness: 0.55, envMap: entorno.texture, envMapIntensity: 0.6, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: bp, emissiveIntensity: 0 }); el.viste(delante, barriga); el.viste(cinturon, new THREE.MeshStandardMaterial({ color: 0x1d1e22, roughness: 0.6, side: THREE.DoubleSide }));

  const tuRopa = ropa(dibujos, entorno), tu = muneco(bin, tuRopa); tu.grupo.rotation.y = Math.PI; tu.grupo.position.z = LEJOS; tu.grupo.visible = false; escena.add(tu.grupo); // el que pega, enfrente: solo se ve de lado
  const piso = suelo(render, escena); piso.plano.visible = false; escena.add(piso.plano);

  const gm = almohadilla(), tm = caraDe(false, zurdo), te = caraDe(true, zurdo), dorso = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.55 }), vivo = new THREE.MeshStandardMaterial({ color: 0xe85a24, roughness: 0.5 });
  const bola = new THREE.SphereGeometry(1, 32, 20), anillo = new THREE.TorusGeometry(0.043, 0.013, 12, 40), tubo = new THREE.CapsuleGeometry(0.043, 0.085, 10, 28);
  const pieza = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; return x; };
  const manopla = () => {
    const cara = new THREE.MeshStandardMaterial({ map: tm, roughness: 0.6, envMap: entorno.texture, envMapIntensity: 0.55, emissive: 0xffffff, emissiveMap: te, emissiveIntensity: 0 });
    const g = new THREE.Group(), a = pieza(gm, [cara, dorso]), puno = pieza(bola, dorso), muneca = pieza(tubo, dorso); a.receiveShadow = true; puno.scale.set(0.062, 0.088, 0.044); puno.position.set(0, -0.016, -0.034); muneca.position.set(0, -0.064, -0.041); muneca.rotation.x = 0.14; g.add(a, puno, muneca); // la muñeca va de la mano al dorso: no se ve cortada desde ningún lado
    const correa = pieza(anillo, vivo); correa.scale.set(1, 1, 1.9); todo.add(g, correa); return { g, cara, correa };
  };
  const pads = { l: manopla(), r: manopla() };
  const tl = telaDelEscudo(false, zurdo), bl = telaDelEscudo(true, zurdo), escudo = new THREE.Group(), lona = new THREE.MeshStandardMaterial({ map: tl, roughness: 0.5, envMap: entorno.texture, envMapIntensity: 0.6, emissive: 0xffffff, emissiveMap: bl, emissiveIntensity: 0 });
  const cuerpoE = pieza(colchon(ESCUDO), [lona, dorso]), asaE = pieza(asa(), dorso), manoE = pieza(mano(), new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.56 })); cuerpoE.receiveShadow = manoE.receiveShadow = true; asaE.position.y = ESCUDO.alto / 2 + ESCUDO.asa; escudo.add(cuerpoE, asaE); todo.add(escudo, manoE);

  // clave a un lado, contraluz naranja al otro y un relleno suave
  const luces = new THREE.Group(); escena.add(luces); // giran con quien mira
  const foco = (x, y, z, color, f) => { const l = new THREE.DirectionalLight(color, f); l.position.set(x, y, z); l.target.position.set(0, 1.3, 0); luces.add(l, l.target); return l; };
  const clave = foco(-1.9, 2.9, 2.3, 0xfff6ec, 3.9); foco(2.2, 1.9, -1.5, 0xff8a45, 4.6); foco(-2.0, 2.2, -1.9, 0xdcebff, 2.6); foco(1.6, 1.2, 2.6, 0xdfeaff, 0.55);
  clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.radius = 3; clave.shadow.bias = -0.0005; clave.shadow.normalBias = 0.02; Object.assign(clave.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: 0.5, far: 8 });
  const camara = new THREE.PerspectiveCamera(CAMPO, 1, 0.05, 30);

  const _p = V(0, 0, 0), _m = new THREE.Matrix4(), ADELANTE = V(0, 0, 1);
  let nitidez = Math.min(window.devicePixelRatio || 1, 2), ancho = 0, alto = 0, lentas = 0, antes = 0, vivo_ = true; render.setPixelRatio(nitidez);

  // De lado se ven los dos y el combo entero. `vista`: lo que da combina() en ese instante (tu postura y, si pivotas, cuánto gira cada uno) y su plano.
  let deLado = null, plano = null, corta = { baja: 0, cabe: 1 }; // `corta`: en una pantalla corta, cuánto se baja y cuánto hay que alejarse para que quepa hasta lo más bajo que se golpea
  function encuadra(vista, w, h) {
    const a = DE_LADO.gira * Math.PI / 180, lado = !!vista;
    if (lado) { // tan cerca como quepan los dos, en el sitio que dejan los textos
      const { arriba = 0, abajo = 0, izquierda = 0 } = hueco(), T = Math.tan(DE_LADO.campo * Math.PI / 360), ancho_ = w - izquierda, alto_ = h - arriba - abajo, puntos = Math.min(ancho_ / vista.plano.ancho, alto_ / DE_LADO.alto);
      plano = { lejos: h / (2 * T * puntos), a, e: DE_LADO.sube * Math.PI / 180 }; camara.fov = DE_LADO.campo; camara.zoom = 1; camara.setViewOffset(w, h, -izquierda / 2, -(arriba - abajo) / 2, w, h);
    } else { const b = baja(); camara.fov = CAMPO; corta = { baja: b, cabe: Math.min(1, (h * (1 - CABEZA) - b - 10) / (h * (LO_MAS_BAJO - CABEZA))) }; }
    camara.aspect = w / h; camara.updateProjectionMatrix();
    luces.rotation.y = escena.environmentRotation.y = tuRopa.guante.envMapRotation.y = lado ? a : 0;
    const c = lado ? 1.85 : 1.1; Object.assign(clave.shadow.camera, { left: -c, right: c, top: c, bottom: -c }); clave.shadow.camera.updateProjectionMatrix(); tu.grupo.visible = piso.plano.visible = lado;
  }
  const alrededor = (grupo, [x, z], a, [gx, gz], de) => { const dx = gx - x, dz = gz - z; grupo.rotation.y = de + a; grupo.position.set(x + dx * Math.cos(a) + dz * Math.sin(a), 0, z - dx * Math.sin(a) + dz * Math.cos(a)); };

  function pinta(p, vista = null) {
    if (!vivo_) return; const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; const { normal, arriba, brillo, giro = 0, ojo, mira, rueda = 0 } = p;
    if (w !== ancho || h !== alto || deLado !== (vista?.plano || null)) { if (w !== ancho || h !== alto) render.setSize(w, h, false); ancho = w; alto = h; deLado = vista?.plano || null; encuadra(vista, w, h); }
    // si el móvil no da para tanto, se dibuja con menos puntos antes que ir a tirones
    const ya = performance.now(), dt = ya - antes; antes = ya; if (dt < 250) { lentas = dt > 27 ? lentas + 1 : Math.max(0, lentas - 0.5); if (lentas > 40 && nitidez > 1) { nitidez = Math.max(1, nitidez - 0.5); lentas = 0; render.setPixelRatio(nitidez); render.setSize(w, h, false); } }
    const S = resuelve(enElCuerpo(p)), con = p.escudo; barriga.emissiveIntensity = brillo.peto * 1.5; escudo.visible = manoE.visible = con > 0.02; pads.l.g.visible = con < 0.98;
    if (escudo.visible) { const { no, ar } = ejes(normal.l, arriba.l), n = V(...no), a = V(...ar); escudo.quaternion.setFromRotationMatrix(_m.makeBasis(a.clone().cross(n), a, n)); escudo.position.set(...p.mano.l); escudo.scale.setScalar(con); lona.emissiveIntensity = brillo.l * 1.5;
      const x = a.clone().cross(n), coge = escudo.position.clone().addScaledVector(a, ESCUDO.alto / 2 + ESCUDO.asa), y = S.hand_l.p.clone().sub(coge); y.addScaledVector(x, -y.dot(x)).normalize(); manoE.position.copy(coge); manoE.quaternion.setFromRotationMatrix(_m.makeBasis(x, y, x.clone().cross(y))); manoE.scale.setScalar(con); }
    for (const l of ['l', 'r']) { // la manopla va cogida a la mano, y la mano sigue al antebrazo
      const { g, cara, correa } = pads[l], { no, ar } = ejes(normal[l], arriba[l]), n = V(...no), a = V(...ar), mano = S[`hand_${l}`], codo = S[`lowerarm_${l}`], hacia = mano.p.clone().sub(codo.p).normalize(); mano.q = codo.q;
      g.quaternion.setFromRotationMatrix(_m.makeBasis(a.clone().cross(n), a, n)); g.position.copy(mano.p).addScaledVector(a, 0.108).addScaledVector(n, 0.047); cara.emissiveIntensity = brillo[l] * 1.5; if (l === 'l' && pads.l.g.visible) g.scale.setScalar(1 - con);
      correa.position.copy(mano.p).addScaledVector(hacia, -0.004); correa.quaternion.setFromUnitVectors(ADELANTE, hacia); if (l === 'l') correa.scale.set(1 - 0.27 * con, 1 - 0.27 * con, 1.9); // sin manopla, la muñequera va ceñida
    }
    el.pon(S);
    if (vista) {
      const { eje, tuyo, suyo } = vista.giro || { eje: [0, 0], tuyo: 0, suyo: 0 }, z = vista.centro, { lejos, a, e } = plano; tu.pon(resuelve(vista.tuya)); alrededor(todo, eje, suyo, [0, 0], 0); alrededor(tu.grupo, eje, tuyo, [0, LEJOS], Math.PI); luces.position.z = z;
      camara.up.set(0, 1, 0); camara.position.set(Math.sin(a) * Math.cos(e) * lejos, DE_LADO.medio + Math.sin(e) * lejos, z + Math.cos(a) * Math.cos(e) * lejos); camara.lookAt(_p.set(0, DE_LADO.medio, z));
    } else { todo.position.set(0, 0, 0); todo.rotation.y = giro; luces.position.z = 0; camara.position.set(...ojo); camara.up.set(Math.sin(rueda), Math.cos(rueda), 0); camara.lookAt(_p.set(...mira));
      const k = 1 + (corta.cabe - 1) * p.abajo; camara.zoom = k; camara.setViewOffset(w, h, 0, (1 - k) * (0.5 - CABEZA) * h - corta.baja, w, h); } // se aleja sin mover la cabeza de su sitio
    escena.updateMatrixWorld(); el.esqueleto.update(); if (vista) { tu.esqueleto.update(); piso.sombra(0, vista.centro); } render.render(escena, camara);
  }
  return { pinta, combina: (piezas, ritmo) => combina(piezas, { resuelve, centro: figura.centro, ritmo }), suelta() { vivo_ = false; escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); piso.suelta(); [tm, te, tp, bp, tl, bl, logo, entorno, el.esqueleto, tu.esqueleto, clave.shadow.map, ...dibujos].forEach((x) => x?.dispose?.()); render.dispose(); render.forceContextLoss?.(); } };
}
export { mano, muneco, vestido }; // también los usa quien entrena a tu lado (compa.js)
