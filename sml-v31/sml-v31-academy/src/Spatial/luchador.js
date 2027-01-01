// El luchador de S/ML dentro del pasillo de la portada. El mismo cuerpo y los mismos golpes que en la guía (Muneco/escena.js),
// pero aquí lo mueve la página: cada escena va atada a un bloque y el dedo lleva el golpe, la cámara y la luz.
import * as THREE from 'three';
import { HUESOS, REPOSO, dibujosDe, figura, geometria, pide, reflejos, ropa, suelo } from '../Muneco/escena.js';

const N = HUESOS.length, RAD = Math.PI / 180, BIEN = 1; // de cada técnica se usa siempre la forma correcta
const entre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const MANO = HUESOS.indexOf('hand_r');
const suave = (k) => k * k * (3 - 2 * k);
const MOVS = ['guardia', 'cross', 'middle-kick', 'jab'];

// Claves de la portada. u: de arriba del todo (0) al golpe (1); lado y alto: desde dónde se mira, en grados; d: metros; campo: la óptica;
// h: a qué altura se mira; mano: la cámara deja el cuerpo y se pega al puño; x e yy: adónde se lleva en la pantalla (fracción);
// golpe: de la guardia (0) al golpe (1); ve: lo que se ve; luz: la del pasillo.
const MOVIL = [
  { u: 0, lado: -36, alto: 2, d: 3.3, campo: 29, h: 1.2, mano: 0, x: .21, yy: -.03, golpe: 0, ve: 1, luz: 1 },
  { u: .3, lado: -30, alto: 2, d: 3.9, campo: 29, h: 1.1, mano: 0, x: .2, yy: 0, golpe: 0, ve: 1, luz: .5 },
  { u: .62, lado: -24, alto: 1, d: 4.6, campo: 29, h: 1.0, mano: 0, x: 0, yy: .02, golpe: 0, ve: 1, luz: .7 },
  { u: .8, lado: -14, alto: 0, d: 3.3, campo: 36, h: 1.15, mano: .1, x: 0, yy: 0, golpe: .2, ve: 1, luz: 1.1 },
  { u: 1, lado: -5, alto: -2, d: .74, campo: 62, h: 1.3, mano: 1, x: 0, yy: 0, golpe: 1, ve: 1, luz: 1.2 },
  { u: 1.06, lado: -3, alto: -1, d: .36, campo: 62, h: 1.3, mano: 1, x: 0, yy: 0, golpe: 1.01, ve: 1, luz: 1 },
  { u: 1.14, lado: -2, alto: 0, d: .3, campo: 26, h: 1.3, mano: 1, x: 0, yy: 0, golpe: 1.01, ve: 1, luz: .9 }, // el guante lo tapa todo…
  { u: 1.2, lado: -2, alto: 0, d: .28, campo: 22, h: 1.3, mano: 1, x: 0, yy: 0, golpe: 1.01, ve: 1, luz: 0 }, // …y se hace de noche
];
const ANCHO = MOVIL.map((k, i) => ({ ...k, ...[{ x: .0, d: 3.9, h: 1.08, yy: 0 }, { x: 0, d: 4.2 }, { x: 0, d: 4.4 }, { d: 3 }, { d: .9 }, {}, { campo: 20 }, { campo: 15 }][i] }));
const clave = (lista, y) => {
  if (y <= lista[0].u) return { ...lista[0] };
  const i = lista.findIndex((c) => c.u > y); if (i < 0) return { ...lista.at(-1) };
  const a = lista[i - 1], b = lista[i], k = suave((y - a.u) / (b.u - a.u));
  return Object.fromEntries(Object.keys(a).map((n) => [n, a[n] + (b[n] - a[n]) * k]));
};

export async function montaLuchador(render) {
  const [bin, dibujos, ...datos] = await Promise.all([pide('figura.bin'), dibujosDe(render), ...MOVS.map((m) => pide(`${m}.bin`))]);
  const mov = Object.fromEntries(MOVS.map((m, i) => [m, { ...figura.tecnicas[m], datos: new Int16Array(datos[i]), dura: figura.tecnicas[m].cuadros / figura.fps }]));
  const escena = new THREE.Scene(), entorno = reflejos(render), camara = new THREE.PerspectiveCamera(30, 1, .05, 40);
  escena.environment = entorno.texture; escena.environmentIntensity = .36;
  const material = ropa(dibujos, entorno), huesos = HUESOS.map(() => new THREE.Bone()), corrigen = [];
  for (const m of Object.values(material)) m.onBeforeCompile = () => {}; // aquí no se enseña izquierda y derecha: los guantes van en su naranja
  material.piel.color.set(0x77706a); material.piel.roughness = .44;
  const esqueleto = new THREE.Skeleton(huesos, REPOSO.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)));
  const cuerpo = new THREE.Group(); cuerpo.add(...huesos);
  for (const [n, pieza] of Object.entries(figura.piezas)) {
    const m = new THREE.SkinnedMesh(geometria(bin, pieza), material[n]);
    m.bind(esqueleto, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; cuerpo.add(m);
    if (m.morphTargetInfluences) corrigen.push(m.morphTargetInfluences);
  }
  const luces = new THREE.Group();
  const foco = (x, y, z, color, fuerza, px) => {
    const l = new THREE.DirectionalLight(color, fuerza); l.position.set(x, y, z); l.target.position.set(0, 1.1, 0); luces.add(l, l.target); l.userData.fuerza = fuerza;
    if (px) { l.castShadow = true; l.shadow.mapSize.set(px, px); l.shadow.radius = 4 * px / 1024; l.shadow.bias = -.0006; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 8 }); }
    return l;
  };
  const principal = foco(-2.4, 2.9, 1.5, 0xf3f6ff, 2.5, 1024);   // la luz fría del pasillo
  const contra = [foco(2.0, 1.9, -1.8, 0xff7a35, 5.2, 512), foco(-2.0, 2.3, -2.1, 0xcfe4ff, 4.2)]; // dos contraluces: lo recortan del fondo
  foco(1.6, 1.2, 3.2, 0xdfeaff, .28);
  const piso = suelo(render, escena); escena.add(cuerpo, luces, piso.plano);

  const va = new THREE.Vector3(), vb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const poses = [0, 1].map(() => ({ v: HUESOS.map(() => new THREE.Vector3()), q: HUESOS.map(() => new THREE.Quaternion()), c: figura.corrige.map(() => 0) }));
  const lee = (m, i, h, v, q) => { const k = ((BIEN * m.cuadros + i) * N + h) * 7, d = m.datos; v.set(d[k], d[k + 1], d[k + 2]).multiplyScalar(3 / 32767); q.set(d[k + 3], d[k + 4], d[k + 5], d[k + 6]).normalize(); };
  const pose = (m, seg, p) => {
    const f = ((seg / m.dura * m.cuadros) % m.cuadros + m.cuadros) % m.cuadros, i = Math.floor(f), j = (i + 1) % m.cuadros, k = f - i, C = figura.corrige.length;
    for (let h = 0; h < N; h++) { lee(m, i, h, p.v[h], p.q[h]); lee(m, j, h, vb, qb); p.v[h].lerp(vb, k); p.q[h].slerp(qb, k); }
    const de = (x, c) => m.datos[(2 * N * 7 + BIEN * C) * m.cuadros + x * C + c];
    for (let c = 0; c < C; c++) p.c[c] = (de(i, c) + (de(j, c) - de(i, c)) * k) / 32767 * figura.corrige[c];
  };
  const mezcla = (k) => {
    const [a, b] = poses;
    huesos.forEach((w, h) => { w.position.lerpVectors(a.v[h], b.v[h], k); w.quaternion.slerpQuaternions(a.q[h], b.q[h], k); });
    for (let c = 0; c < figura.corrige.length; c++) { const x = a.c[c] + (b.c[c] - a.c[c]) * k; corrigen.forEach((s) => { s[c] = x; }); }
  };
  const disuelve = (ve) => Object.values(material).forEach((m) => { const si = ve < .995; if (m.alphaHash !== si) { m.alphaHash = si; m.needsUpdate = true; } m.opacity = ve; });

  return {
    escena, camara, mov, esqueleto, piso, luces, principal, contra,
    // e: la escena de este momento. Coloca cuerpo, cámara y luz; devuelve si hay algo que dibujar.
    coloca(e, ahora, w, hh, encendido, mirada) {
      if (e.ve < .01) return false;
      const noche = e.mano > .5 ? entre(e.luz * 1.6) : 1; // tras el golpe se apaga todo
      const g = mov.guardia, respira = (ahora * .55) % g.dura, otro = mov[e.mov] || mov.cross;
      pose(g, respira, poses[0]); pose(otro, e.seg, poses[1]); mezcla(e.mezcla);
      const p = huesos[0].position, f = (e.lado + mirada.x * 7) * RAD, el = (e.alto + mirada.y * 4) * RAD;
      cuerpo.position.set(-p.x, 0, -p.z);
      camara.fov = e.campo; camara.aspect = w / hh;
      camara.setViewOffset(w, hh, -e.x * w, -e.yy * hh, w, hh);
      va.set(Math.sin(f) * Math.cos(el), Math.sin(el), Math.cos(f) * Math.cos(el)).multiplyScalar(e.d); // el punto de mira pasa del cuerpo al puño
      const puno = huesos[MANO]; vb.set(...figura.centro.hand_r).applyQuaternion(puno.quaternion).add(puno.position).add(cuerpo.position);
      const k = suave(e.mano || 0), mx = vb.x * k, my = e.h + (vb.y - e.h) * k, mz = vb.z * k;
      camara.position.set(va.x + mx, va.y + my, va.z + mz); camara.lookAt(mx, my, mz); camara.updateMatrixWorld();
      luces.rotation.y = f; escena.environmentRotation.y = material.guante.envMapRotation.y = f;
      principal.intensity = principal.userData.fuerza * encendido.frente * noche; contra.forEach((l) => { l.intensity = l.userData.fuerza * encendido.contra * noche; }); escena.environmentIntensity = .36 * encendido.frente * noche;
      material.guante.envMapIntensity = .62 * encendido.contra * noche;
      disuelve(e.ve); piso.plano.material.opacity = e.ve;
      escena.updateMatrixWorld(); esqueleto.update(); piso.sombra(0, 0); piso.plano.visible = e.ve > .6;
      return true;
    },
    suelta() { cuerpo.traverse((o) => o.geometry?.dispose()); Object.values(material).forEach((m) => m.dispose()); dibujos.forEach((d) => d.dispose()); piso.suelta(); entorno.dispose(); esqueleto.dispose(); },
  };
}

// Dónde está la página: de qué escena toca y en qué punto va.
const arriba = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
export function guionDeLaPagina(quieto) {
  let sitios = {}; const $ = (q) => { const e = document.querySelector(q); return e?.offsetParent ? e : null; };
  const mide = () => {
    const H = window.innerHeight; sitios = { H, ancho: window.innerWidth > 760 };
    for (const [n, q] of [['entra', '#camino'], ['ocho', '.dato--sesiones'], ['reserva', '#reserva-content']]) { const e = $(q); if (e) sitios[n] = { y: arriba(e), alto: e.offsetHeight, b: n === 'ocho' ? e.querySelector('b') : null }; }
  };
  mide(); const mira = new ResizeObserver(mide); mira.observe(document.getElementById('contenido')); window.addEventListener('resize', mide);
  return {
    ahora(mov) {
      const y = window.scrollY, { H, ancho, entra, ocho, reserva } = sitios, lista = ancho ? ANCHO : MOVIL;
      const u = y / Math.max(1, (entra?.y ?? H * 2) - H * 1.3); // el golpe llega justo antes de que asome el siguiente texto
      if (quieto) { if (y < H * 1.2) return { ...lista[0], yy: lista[0].yy - y / H, escena: 'inicio', mov: 'cross', seg: .2, mezcla: 0 }; }
      else if (u < lista.at(-1).u) { const e = clave(lista, u), c = mov.cross.clave; return { ...e, escena: 'inicio', mov: 'cross', seg: Math.max(.15, c * (.35 + .65 * e.golpe)), mezcla: suave(entre(e.golpe * 2.2)) }; }
      if (ocho && !ancho && !quieto) { // va pegado al 8 y, cuando el número llega al centro, suelta la patada
        const r = ocho.b.getBoundingClientRect(), medio = (r.top + r.height / 2) / H - .5, k = .5 - medio / 1.5;
        if (medio > -1.05 && medio < 1.05) { const m = mov['middle-kick'], g = entre((k - .28) / .24); return { escena: 'ocho', mov: 'middle-kick', seg: m.clave * (.4 + .6 * suave(g)) + entre((k - .58) / .3) * .5, mezcla: suave(entre((k - .18) / .14)), lado: -62 + k * 44, alto: 1, d: 6, campo: 29, h: .98, mano: 0, x: -.07 * g, yy: medio + .06, golpe: 0, ve: 1, luz: .14 + .5 * entre(1 - Math.abs(medio) * 1.5), ocho }; }
      }
      if (reserva && !quieto) { // sale del fondo, se planta en la puerta y se va con la página
        const k = (y + H - reserva.y + H * .28) / (H * .88), sube = Math.max(0, (y - reserva.y + H * .42) / H);
        if (k > 0 && sube < 1.1) { const a = suave(entre(k)); return { escena: 'reserva', mov: 'jab', seg: .2, mezcla: 0, lado: 30 - a * 42, alto: 2, d: 13 - a * 9.2, campo: 29, h: 1.02, mano: 0, x: (ancho ? .2 : .15) * a, yy: -sube, golpe: 0, ve: entre(k / .08), luz: .14 + .9 * entre((k - .3) / .4) * entre(1 - sube * 1.6) }; }
      }
      return { ve: 0, luz: .14 };
    },
    suelta() { mira.disconnect(); window.removeEventListener('resize', mide); },
  };
}
