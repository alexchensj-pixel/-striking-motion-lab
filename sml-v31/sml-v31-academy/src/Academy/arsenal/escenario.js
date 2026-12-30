// Donde se ve el arsenal: el entrenador 3D de siempre, el camino del golpe y el aro donde llega. Qué hace lo dice movimientos.js.
import * as THREE from 'three';
import { dibujosDe, figura, pide, reflejos, ropa, suelo } from '../../Muneco/escena.js';
import { cuerpo } from '../../Client/entrenador/cuerpo.js';
import { alOtroLado } from '../../Client/entrenador/ejercicios.js';
import { muneco, vestido } from '../../Client/entrenador/manoplas.js';
import { movimientos } from './movimientos.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, CAMPO = 24, NARANJA = 0xff6a35, suave = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const OCUPA = { head: 0.17, hand_l: 0.17, hand_r: 0.17, lowerarm_l: 0.07, lowerarm_r: 0.07, spine_03: 0.18, pelvis: 0.19, calf_l: 0.08, calf_r: 0.08, foot_l: 0.09, foot_r: 0.09, ball_l: 0.11, ball_r: 0.11 };

export async function montaArsenal(lienzo) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); // sin WebGL lanza un error
  render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.9; render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;
  const [bin, dibujos] = await Promise.all([pide('figura.bin'), dibujosDe(render), document.fonts?.load('900 90px "Barlow Condensed"', 'S/ML').catch(() => {})]);
  const escena = new THREE.Scene(), entorno = reflejos(render); escena.environment = entorno.texture; escena.environmentIntensity = 0.42;
  const resuelve = cuerpo(figura), hace = movimientos({ resuelve, centro: figura.centro });
  const suya = ropa(dibujos, entorno), { piel, logo } = vestido(false), oscura = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.75, side: THREE.DoubleSide, vertexColors: true });
  const gris = new THREE.MeshStandardMaterial({ color: 0x8b9099, roughness: 0.45, envMap: entorno.texture, envMapIntensity: 0.4, vertexColors: true });
  const tu = muneco(bin, suya), otro = muneco(bin, { piel, tela: oscura, cinta: oscura, guante: gris, tira: gris }); otro.grupo.rotation.y = Math.PI; escena.add(tu.grupo, otro.grupo);
  const piso = suelo(render, escena), piso2 = suelo(render, escena); escena.add(piso.plano, piso2.plano);

  const luces = new THREE.Group(); escena.add(luces); // giran con la cámara
  const foco = (x, y, z, color, f) => { const l = new THREE.DirectionalLight(color, f); l.position.set(x, y, z); l.target.position.set(0, 0.9, 0); luces.add(l, l.target); return l; };
  const clave = foco(-1.9, 2.9, 2.3, 0xfff6ec, 3.9); foco(2.2, 1.9, -1.5, 0xff8a45, 4.8); foco(-2.0, 2.2, -1.9, 0xdcebff, 2.8); foco(1.6, 1.2, 2.6, 0xdfeaff, 0.55);
  clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.radius = 3; clave.shadow.bias = -0.0005; clave.shadow.normalBias = 0.02; Object.assign(clave.shadow.camera, { left: -1.9, right: 1.9, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });

  // El camino: rayas que van saliendo con el golpe y una punta al final.
  const tinta = new THREE.MeshBasicMaterial({ color: 0xf4efe6, transparent: true, depthTest: false, toneMapped: false }), camino = new THREE.Group(), punta = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.085, 20), tinta); escena.add(camino); camino.renderOrder = 3; punta.renderOrder = 3;
  const rumbo = V(0, 1, 0);
  const pintaCamino = (traza, s) => {
    camino.children.filter((o) => o !== punta).forEach((o) => { o.geometry.dispose(); camino.remove(o); }); camino.visible = Boolean(traza); if (!traza) return;
    const c = new THREE.CatmullRomCurve3(traza.puntos.map((p) => V(p.x * s, p.y, p.z))), largo = c.getLength(), n = Math.max(4, Math.round(largo / 0.085));
    for (let i = 0; i < n; i += 1) { const a = i / n, b = (i + 0.62) / n, raya = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.5, 1].map((k) => c.getPointAt(a + (b - a) * k))), 6, 0.0085, 8), tinta); raya.renderOrder = 3; raya.userData.k = b; camino.add(raya); }
    punta.position.copy(c.getPointAt(1)); rumbo.copy(c.getPointAt(1)).sub(c.getPointAt(0.8)); punta.userData.k = 1; camino.add(punta);
  };
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0075, 12, 64), new THREE.MeshBasicMaterial({ color: NARANJA, transparent: true, depthTest: false, toneMapped: false })); aro.renderOrder = 4; escena.add(aro);

  const camara = new THREE.PerspectiveCamera(CAMPO, 1, 0.05, 40); let nitidez = Math.min(window.devicePixelRatio || 1, 2); render.setPixelRatio(nitidez);
  let vivo = true, este = null, s = 1, mira = 0, sube = 9, ancho = 0, alto = 0, giro = 0, lentas = 0, antes = 0, puntos = [];
  // Tan cerca como se pueda sin que el movimiento entero se corte, se mire desde donde se mire.
  const encuadra = (w, h) => {
    const a = (mira * s + giro) * RAD, e = sube * RAD, T = Math.tan(CAMPO * RAD / 2) * 0.95, th = T * (w / h), X = V(Math.cos(a), 0, Math.sin(a)), Z = V(-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), Y = Z.clone().cross(X);
    let ar = -9, ab = -9, de = -9, iz = -9; for (const [p, r] of puntos) { const x = p.dot(X), y = p.dot(Y), z = p.dot(Z); ar = Math.max(ar, y + z * T + r); ab = Math.max(ab, -y + z * T + r); de = Math.max(de, x + z * th + r); iz = Math.max(iz, -x + z * th + r); }
    const lejos = Math.max((ar + ab) / (2 * T), (de + iz) / (2 * th)), centro = X.clone().multiplyScalar((de - iz) / 2).addScaledVector(Y, (ar - ab) / 2);
    camara.aspect = w / h; camara.updateProjectionMatrix(); camara.position.copy(centro).addScaledVector(Z, lejos); camara.up.copy(Y); camara.lookAt(centro); camara.updateMatrixWorld(); const plana = rumbo.clone().addScaledVector(Z, -rumbo.dot(Z)); if (plana.length() > 0.001) punta.quaternion.setFromUnitVectors(V(0, 1, 0), plana.normalize()); // la punta, siempre de lado: de frente no se ve hacia dónde va
    luces.rotation.y = escena.environmentRotation.y = suya.guante.envMapRotation.y = -a;
  };
  return {
    // `parte`: codo, combo o cadera. `lado`: con el otro brazo, o para zurdos. Devuelve lo que dura y cuándo llega cada golpe.
    // Para las fotos (scripts/arsenal): `solo`, encuadra ese segundo; `cerca`, de cintura para arriba; `sin`, sin la otra persona ni marcas; `otro`, la pone delante o detrás; `cambia`, la postura con un fallo.
    pon(parte, id, { lado = false, desde = 0, alto: a = 9, solo = null, cerca = false, sin = false, otro: ahi = null, cambia = null } = {}) {
      este = hace[parte](id); if (sin) este = { ...este, lejos: 0, traza: null, marcas: [] }; if (ahi) { const suya = ahi.postura ? ahi.postura(structuredClone(hace.guardia())) : hace.guardia(), c = resuelve(suya).head.p, d = ahi.espalda ? 1 : -1, m = hace[parte](id).marcas[0]?.punto; // sin `z`, la cara queda justo donde llega el golpe
        este = { ...este, espalda: ahi.espalda, lejos: ahi.z ?? m.z - d * (c.z + 0.10) + (ahi.mas || 0), x: ahi.z === undefined ? m.x - d * c.x : 0, en: (q, r) => ({ ...hace[parte](id).en(q, r), otro: suya }) }; } if (cambia) { const antes = este; este = { ...antes, en: (q, r) => { const P = antes.en(q, r); return { ...P, tu: cambia(P.tu, q) }; } }; } otro.grupo.rotation.y = este.espalda ? 0 : Math.PI; s = lado ? -1 : 1; mira = desde; sube = a; giro = 0; ancho = 0; puntos = [];
      const mete = (S, k, z) => { for (const [h, r] of Object.entries(OCUPA)) { if (cerca && !/head|hand|lowerarm|spine/.test(h)) continue; const { x, y, z: d } = S[h].p; puntos.push([V(x * k * s, y, z + d * k), r]); } };
      if (solo !== null) mete(resuelve(este.en(solo, 0).tu), 1, 0); else este.cuerpos.forEach((S, i) => { if (i % 2 === 0) mete(S, 1, 0); }); otro.grupo.visible = piso2.plano.visible = Boolean(este.lejos); if (este.lejos) { otro.grupo.position.set((este.x || 0) * s, 0, este.lejos); mete(resuelve(este.en(0, 0).otro), este.espalda ? 1 : -1, este.lejos); }
      pintaCamino(este.traza, s); return este;
    },
    // Dónde queda en la imagen esa parte del cuerpo.
    parte(q, hueso) { const p = resuelve(este.en(q, 0).tu)[hueso].p.clone(); p.x *= s; p.project(camara); return [(p.x + 1) / 2 * ancho, (1 - p.y) / 2 * alto]; },
    gira(dx) { giro += dx; ancho = 0; },
    // Dibuja el segundo `q` y dice dónde queda en la imagen el rótulo del golpe que está llegando.
    pinta(q) {
      if (!vivo || !este) return null; const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return null;
      if (w !== ancho || h !== alto) { render.setSize(w, h, false); ancho = w; alto = h; encuadra(w, h); }
      const ya = performance.now(), dt = ya - antes; antes = ya; if (dt < 250) { lentas = dt > 27 ? lentas + 1 : Math.max(0, lentas - 0.5); if (lentas > 40 && nitidez > 1) { nitidez = Math.max(1, nitidez - 0.5); lentas = 0; render.setPixelRatio(nitidez); render.setSize(w, h, false); } } // si el móvil no da para tanto, menos puntos antes que ir a tirones
      const P = este.en(q, ya / 1000), de = (p) => (s < 0 ? alOtroLado(p) : p), S = resuelve(de(P.tu)); tu.pon(S); if (P.otro) otro.pon(resuelve(de(P.otro)));
      if (este.traza) { const { de: a, a: b } = este.traza, va = (q - a) / (b - a); tinta.opacity = 0.95 * suave((este.dura - 0.15 - q) / 0.35); camino.children.forEach((o) => { o.visible = va >= o.userData.k; }); }
      const m = este.marcas.reduce((mejor, x) => (q >= x.t - 0.16 && q <= x.t + 0.62 && (!mejor || Math.abs(x.t - q) < Math.abs(mejor.t - q)) ? x : mejor), null); let rotulo = null; aro.visible = Boolean(m);
      if (m) {
        const sale = suave((q - m.t + 0.16) / 0.16), va = suave((m.t + 0.62 - q) / 0.25); aro.position.set(m.punto.x * s, m.punto.y, m.punto.z); aro.quaternion.copy(camara.quaternion); aro.scale.setScalar(1.7 - 0.7 * sale); aro.material.opacity = Math.min(sale, va);
        const p = aro.position.clone().project(camara), r = 0.1 / camara.position.distanceTo(aro.position) / Math.tan(CAMPO * RAD / 2) * h / 2; rotulo = { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, r, texto: m.texto, k: Math.min(sale, va) };
      }
      luces.position.set(S.pelvis.p.x, 0, este.lejos ? este.lejos / 2 : S.pelvis.p.z); escena.updateMatrixWorld(); tu.esqueleto.update(); otro.esqueleto.update(); const quita = [camino.visible, aro.visible]; camino.visible = aro.visible = false; // ni la línea ni el aro hacen sombra
      if (este.lejos) { const visto = [tu.grupo.visible, otro.grupo.visible]; tu.grupo.visible = false; piso.plano.visible = false; piso2.sombra((este.x || 0) * s, este.lejos); [tu.grupo.visible, otro.grupo.visible] = [visto[0], false]; piso2.plano.visible = false; piso.sombra(S.pelvis.p.x, S.pelvis.p.z); otro.grupo.visible = true; piso.plano.visible = piso2.plano.visible = true; } else piso.sombra(S.pelvis.p.x, S.pelvis.p.z);
      [camino.visible, aro.visible] = quita; render.render(escena, camara); return rotulo;
    },
    suelta() { vivo = false; escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); Object.values(suya).forEach((m) => m.dispose()); piso.suelta(); piso2.suelta(); [logo, entorno, tu.esqueleto, otro.esqueleto, clave.shadow.map, ...dibujos].forEach((x) => x?.dispose?.()); render.dispose(); render.forceContextLoss(); },
  };
}
