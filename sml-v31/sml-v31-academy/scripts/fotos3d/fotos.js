// Las fotos del entrenador 3D que acompañan cada apartado de las lecciones. Se sacan con scripts/fotos3d/saca.cjs.
import * as THREE from 'three';
import { dibujosDe, figura, pide, reflejos, ropa, suelo } from '/src/Muneco/escena.js';
import { cuerpo } from '/src/Client/entrenador/cuerpo.js';
import { ejercicio, EJERCICIOS } from '/src/Client/entrenador/ejercicios.js';
import { muneco, vestido } from '/src/Client/entrenador/manoplas.js';
import { ESCENAS } from './escenas.js';
import { GUARDIA as G, HACE, pisa } from '/src/Client/entrenador/tuyo.js';

const lienzo = document.getElementById('c'), resuelve = cuerpo(figura), RAD = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z);
const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, preserveDrawingBuffer: true });
render.toneMapping = THREE.LinearToneMapping; render.toneMappingExposure = 0.86; render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.setPixelRatio(1);
const [bin, dibujos] = await Promise.all([pide('figura.bin'), dibujosDe(render), document.fonts.load('900 90px "Barlow Condensed"', 'S/ML').catch(() => {})]);
const escena = new THREE.Scene(), entorno = reflejos(render); escena.environment = entorno.texture; escena.environmentIntensity = 0.42;
const { piel } = vestido(false), oscura = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.75, side: THREE.DoubleSide, vertexColors: true });
const r = ropa(dibujos, entorno), m = muneco(bin, { piel, tela: oscura, cinta: oscura, guante: r.guante, tira: r.tira }); escena.add(m.grupo);
const piso = suelo(render, escena); escena.add(piso.plano);
const luces = new THREE.Group(); escena.add(luces);
const foco = (x, y, z, color, f) => { const l = new THREE.DirectionalLight(color, f); l.position.set(x, y, z); l.target.position.set(0, 0.9, 0); luces.add(l, l.target); return l; };
const clave = foco(-1.9, 2.9, 2.3, 0xfff6ec, 3.9); foco(2.2, 1.9, -1.5, 0xff8a45, 4.6); foco(-2.0, 2.2, -1.9, 0xdcebff, 2.6); foco(1.6, 1.2, 2.6, 0xdfeaff, 0.55);
clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.radius = 3; clave.shadow.bias = -0.0005; clave.shadow.normalBias = 0.02; Object.assign(clave.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 8 });

// Las marcas del suelo: la huella, una flecha y el número.
const marcas = new THREE.Group(); escena.add(marcas);
const tinta = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
const plano = (forma, mat, x, z, giro = 0, y = 0.004) => { const g = new THREE.ShapeGeometry(forma, 32); g.rotateX(Math.PI / 2); const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.rotation.y = giro; o.renderOrder = 2; marcas.add(o); return o; };
const planta = (w = 0.075, l = 0.15) => { const s = new THREE.Shape(); s.absellipse(0, 0, w, l, 0, Math.PI * 2); return s; };
const huella = (S, l, color, opacity) => { const a = S['foot_' + l].p, b = S['ball_' + l].p, d = b.clone().sub(a); plano(planta(), tinta(color, opacity), (a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(d.x, d.z)); };
const flecha = (x1, z1, x2, z2, k = 1) => { const L = Math.hypot(x2 - x1, z2 - z1), s = new THREE.Shape(); const f = 0.022 * k, p = 0.065 * k, c = Math.min(0.11 * k, L * 0.6); s.moveTo(-f, 0); s.lineTo(-f, L - c); s.lineTo(-p, L - c); s.lineTo(0, L); s.lineTo(p, L - c); s.lineTo(f, L - c); s.lineTo(f, 0); plano(s, tinta(0xff5f2e), x1, z1, Math.atan2(x2 - x1, z2 - z1), 0.006); };

const mueve = (p, dz = 0, dx = 0, alto = 0) => pisa(p[1][0] + dx, p[1][1] + dz, p[2], p[3], p[4], alto);
const postura = (cambios, golpe) => { EJERCICIOS.zz = golpe ? { dura: 2, mira: 0, golpes: [{ t: 0.8, x: golpe }] } : { dura: 1, mira: 0, posturas: [[0, { ...G, ...cambios }]] }; return ejercicio('zz', { resuelve }).en(golpe ? 0.8 : 0); };
const PL = G.pie_l, PR = G.pie_r, PASO = 0.30, [px, py, pz] = G.pelvis;
// la misma postura, desplazada entera (en metros): hacia delante y a su izquierda
const corrida = (P, dz = 0, dx = 0) => Object.fromEntries(Object.entries(P).map(([c, v]) => [c, c === 'pelvis' ? [v[0] + dx, v[1], v[2] + dz] : c.startsWith('pie') ? v.map(([k, q, p, ...f]) => [k, q, q === 's' ? [p[0] + dx, p[1] + dz] : p, ...f]) : c.startsWith('mano') ? v.map((e) => (e[1] === 'm' ? [e[0], 'm', [e[2][0] + dx, e[2][1], e[2][2] + dz]] : e)) : v]));
const G0 = postura({}), JAB = postura({}, '1');
const primeroP = { pie_l: mueve(PL, PASO), pelvis: [px, py - 0.01, pz + PASO / 2] };
const P = {
  guardia: G0, primero: postura(primeroP), segundo: postura({ pie_l: mueve(PL, PASO), pie_r: mueve(PR, PASO), pelvis: [px, py, pz + PASO] }),
  cruzados: postura({ pie_l: pisa(-0.16, PL[1][1], PL[2], PL[3]), pie_r: pisa(0.14, PR[1][1], PR[2], PR[3]) }),
  juntos: postura({ pie_l: pisa(0.075, 0.02, 0), pie_r: pisa(-0.075, 0.02, 0) }),
  cede: postura({ pie_l: pisa(-0.16, PL[1][1], PL[2], PL[3]), pie_r: pisa(0.14, PR[1][1], PR[2], PR[3]), pelvis: [px + 0.03, py, pz - 0.10], cadera: [G.cadera[0], -6, 8], pecho: [G.pecho[0], -16, 14], cabeza: [G.cabeza[0], -6, 6] }),
  levanta: postura({ pie_l: mueve(PL, 0.14, 0, 0.09), pelvis: [px - 0.02, py, pz] }),
  corto: postura({ pie_l: mueve(PL, 0.22), pelvis: [px, py - 0.01, pz + 0.11] }),
};
const otro = muneco(bin, r); escena.add(otro.grupo); otro.grupo.rotation.y = Math.PI;
const BIEN = 0x5fd08f, MAL = 0xff5b5b, BLANCO = 0xf0eee9, NARANJA = 0xff5f2e;
const resueltos = (x) => resuelve(x);
const camara = new THREE.PerspectiveCamera(24, 1, 0.05, 30);
const mira = (a, e, lejos, centro) => { const X = V(Math.cos(a * RAD), 0, Math.sin(a * RAD)), Z = V(-Math.sin(a * RAD) * Math.cos(e * RAD), Math.sin(e * RAD), Math.cos(a * RAD) * Math.cos(e * RAD)); camara.up.copy(Z.clone().cross(X)); camara.position.copy(centro).addScaledVector(Z, lejos); camara.lookAt(centro); luces.rotation.y = escena.environmentRotation.y = -a * RAD; r.guante.envMapRotation.y = -a * RAD; };
const huellas = (S, color, o = 0.8, cuales = ['l', 'r']) => cuales.forEach((l) => S[`ball_${l}`].p.y < 0.13 && huella(S, l, color, o)); // bajo un pie en el aire no hay huella

// Dónde se pone quien está enfrente para que un jab llegue justo a la cara.
const sJab = resuelve(JAB), sG = resuelve(G0);
const TOCA = sJab.hand_l.p.z + sG.head.p.z + 0.17;

// Cada foto: cómo estás tú, cómo está la otra persona (si sale) y desde dónde se mira.
const UNO = (cual) => {
  let S = resueltos(P.guardia), a = 48, z = 0;
  if (cual === 'bien') { a = 12; huellas(S, BIEN); }
  if (cual === 'cruzados' || cual === 'juntos') { a = 12; S = resuelve(P[cual]); huellas(S, MAL); }
  if (cual === 'guardia' || cual === 'quieto') huellas(S, cual === 'quieto' ? BIEN : BLANCO, cual === 'quieto' ? 0.8 : 0.55);
  const g = resuelve(P.guardia);
  if (cual === 'primero' || cual === 'cercano') { S = resuelve(P.primero); huella(g, 'l', BLANCO, 0.28); huella(S, 'l', NARANJA, 0.85); huella(S, 'r', BLANCO, 0.55); const x = S.foot_l.p.x + 0.17; flecha(x, g.foot_l.p.z - 0.02, x, S.ball_l.p.z + 0.02); }
  if (cual === 'segundo' || cual === 'mismo') { S = resuelve(P.segundo); huellas(g, BLANCO, 0.28); huella(S, 'l', BLANCO, 0.55); huella(S, 'r', NARANJA, 0.85); const x = S.foot_r.p.x - 0.18; flecha(x, g.foot_r.p.z - 0.02, x, S.ball_r.p.z + 0.02); if (cual === 'mismo') { const xl = S.foot_l.p.x + 0.17; flecha(xl, g.foot_l.p.z - 0.02, xl, S.ball_l.p.z + 0.02); } }
  if (cual === 'corto') { S = resuelve(P.corto); huella(g, 'l', BLANCO, 0.28); huella(S, 'l', NARANJA, 0.85); huella(S, 'r', BLANCO, 0.55); const x = S.foot_l.p.x + 0.17; flecha(x, g.foot_l.p.z - 0.02, x, S.ball_l.p.z + 0.02); }
  if (cual === 'levanta') { S = resuelve(P.levanta); huella(S, 'r', MAL, 0.85); huella(S, 'l', MAL, 0.3); }
  z = S.pelvis.p.z + 0.02;
  if (cual === 'orejas') return { S, a: 26, e: 6, lejos: 2.15, centro: V(0, 1.47, S.head.p.z), w: 400, h: 520 };
  return { S, a, e: 17, lejos: 4.7, centro: V(0, 0.81, z), w: 400, h: 520 };
};
// Dos personas, vistas de lado: tú a la izquierda, con las huellas naranjas.
const DOS = (cual) => {
  let tu = P.guardia, el = P.guardia, d = TOCA, a = 84, e = 10;
  if (cual === 'lejos') { tu = JAB; d = TOCA + 0.40; }
  if (cual === 'llegas') { tu = corrida(JAB, 0.34); d = TOCA + 0.40; }
  if (cual === 'note') { tu = corrida(G0, -0.36); el = JAB; }
  if (cual === 'base') { el = JAB; }
  if (cual === 'sinbase') { tu = P.cede; el = JAB; }
  if (cual === 'delante') { d = TOCA + 0.45; }
  if (cual === 'atras') { tu = corrida(G0, -0.32); el = JAB; }
  if (cual === 'lado') { tu = corrida(G0, 0, 0.42); el = JAB; a = 52; e = 27; }
  const S = resuelve(tu), R = resuelve(el), g = resuelve(G0);
  huellas(S, cual === 'sinbase' ? MAL : NARANJA, 0.85);
  const F = (de, hasta, x) => flecha(x, de, x, hasta, 2);
  if (cual === 'llegas') F(0.0, 0.34, -0.3);
  if (cual === 'note' || cual === 'atras') F(0.0, cual === 'note' ? -0.36 : -0.32, -0.3);
  if (cual === 'delante') F(0.1, 0.48, -0.3);
  if (cual === 'lado') { huellas(g, BLANCO, 0.3); flecha(0.0, -0.45, 0.44, -0.45, 2); }
  return { S, R, d, a, e, lejos: 4.7, centro: V(0, 0.86, (d - 0.15) / 2), w: 640, h: 370 };
};
const DE_DOS = ['lejos', 'llegas', 'note', 'base', 'sinbase', 'delante', 'atras', 'lado'];
// LAS DEMÁS LECCIONES: cada foto es una escena de escenas.js.
const postre = new Map();
const pose = (p = 'G') => {
  if (typeof p === 'string') p = p === 'G' ? {} : { x: p };
  const { x, q = 0.8, ej, ...cambios } = p;
  if (ej) return ejercicio(ej, { resuelve }).en(q); // un ejercicio de los entrenamientos, en ese segundo
  if (!x) return postura(cambios);
  EJERCICIOS.zz = { dura: 2, mira: 0, golpes: [{ t: 0.8, x }] }; // sobre un golpe, la mano o el pie que se cambian van con su peso
  return { ...ejercicio('zz', { resuelve }).en(q), ...Object.fromEntries(Object.entries(cambios).map(([c, v]) => [c, /^(mano|pie)/.test(c) && typeof v[0] === 'string' ? [[1, ...v]] : v])) };
};
// Por dónde va el puño (o el pie) desde que sale hasta que llega: una línea naranja con punta.
const rastro = (x, hueso, dz = 0, de = 0.45, hasta = 0.8) => {
  const puntos = []; for (let i = 0; i <= 24; i += 1) puntos.push(resuelve(corrida(pose({ x, q: de + (hasta - de) * i / 24 }), dz))[hueso].p.clone());
  const c = new THREE.CatmullRomCurve3(puntos), mat = new THREE.MeshBasicMaterial({ color: NARANJA, transparent: true, opacity: 0.95, depthTest: false, toneMapped: false });
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.012, 10), mat); tubo.renderOrder = 3; marcas.add(tubo);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 20), mat); punta.position.copy(puntos[24]); punta.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangent(1)); punta.renderOrder = 3; marcas.add(punta);
};
// Un aro que señala una parte del cuerpo.
const aro = (p, radio, color = NARANJA) => { const o = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.011, 12, 60), new THREE.MeshBasicMaterial({ color, depthTest: false, toneMapped: false })); o.position.copy(p); o.renderOrder = 4; o.userData.mira = true; marcas.add(o); };
const sitio = (S, h) => { const hs = h.split('+').map((n) => S[n].p); return hs.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / hs.length); };
const VISTAS = { tras: { a: 118, e: 15 }, detras: { a: 52, e: 27 }, frente: { a: 12, e: 10 }, tres: { a: 48, e: 14 }, lado: { a: 82, e: 8 }, alto: { a: 40, e: 52 }, cenital: { a: 72, e: 50 }, torso: { a: 34, e: 8, lejos: 2.7, y: 1.28 }, cara: { a: 26, e: 6, lejos: 2.15, y: 1.45 }, pies: { a: 70, e: 26, lejos: 2.3, y: 0.28 } };
const escenaDe = (f) => {
  const dos = 'el' in f; let tu = pose(f.tu), el = dos ? pose(f.el) : null;
  const antes = resuelve(tu), suyo = el && resuelve(el);
  let d = 0;
  if (dos) {
    const brazo = (S) => Math.max(S.hand_l.p.z, S.hand_r.p.z), g = resuelve(pose());
    const toca = f.ataca === 'el' ? brazo(suyo) + antes.head.p.z + 0.17 : brazo(antes) + suyo.head.p.z + 0.17;
    const pie = (S) => Math.max(S.ball_l.p.z, S.ball_r.p.z), patea = f.ataca === 'el' ? [suyo, antes] : [antes, suyo];
    d = (typeof f.d === 'number' ? f.d : f.d === 'pie' ? pie(patea[0]) + patea[1].spine_03.p.z + 0.15 : (f.d === 'guardia' ? brazo(resuelve(pose('1'))) + g.head.p.z + 0.17 : f.d === 'pasa' ? brazo(suyo) + g.head.p.z + 0.17 : toca)) + (f.mas || 0);
  }
  if (f.paso) tu = corrida(tu, f.paso[0], f.paso[1] || 0); if (f.corre) tu = corrida(tu, ...f.corre);
  const S = resuelve(tu), g = resuelve(pose());
  if (f.gira) { // el pivote: el cuerpo entero gira alrededor de la punta del pie de delante
    const b = S.ball_l.p.clone(), giro = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), f.gira * RAD), antes = S.ball_r.p.clone(); huella(S, 'r', BLANCO, 0.3);
    for (const h of Object.values(S)) { h.p.sub(b).applyQuaternion(giro).add(b); h.q.premultiply(giro); }
    const v = antes.clone().sub(b).multiplyScalar(1.12), pts = []; for (let i = 0; i <= 24; i += 1) pts.push(v.clone().applyAxisAngle(V(0, 1, 0), f.gira * 0.92 * RAD * i / 24).add(b).setY(0.02));
    const c = new THREE.CatmullRomCurve3(pts), mat = tinta(NARANJA, 1), n = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 16), mat); marcas.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.014, 8), mat)); n.position.copy(pts[24]); n.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangent(1)); marcas.add(n);
  }
  const cosa = new THREE.MeshStandardMaterial({ color: 0x2b2e35, roughness: 0.55, metalness: 0.1 });
  if (f.balon) { const o = new THREE.Mesh(new THREE.SphereGeometry(f.balon, 40, 28), cosa); o.position.copy(S.hand_l.p).add(S.hand_r.p).multiplyScalar(0.5).add(V(...(f.balonEn || [0, 0, 0]))); marcas.add(o); }
  if (f.barra) { const metal = new THREE.MeshStandardMaterial({ color: 0x8b919b, roughness: 0.35, metalness: 0.7 }), o = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.1, 20), metal); o.rotation.z = Math.PI / 2; o.position.set(-0.06, 0.853, 0.8); marcas.add(o); for (const x of [-0.6, 0.48]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.853, 16), metal); p.position.set(x, 0.4265, 0.8); marcas.add(p); } }
  if (f.huellas !== false) huellas(S, f.tono === 'mal' ? MAL : f.tono === 'bien' ? BIEN : dos ? NARANJA : BLANCO, dos || f.tono ? 0.8 : 0.5);
  if (f.peso) { const l = f.peso === 'l' ? 'l' : 'r'; huella(S, l, NARANJA, 0.9); const p = S[`foot_${l}`].p.clone().add(S[`ball_${l}`].p).multiplyScalar(0.5); plano(planta(0.17, 0.23), tinta(NARANJA, 0.35), p.x, p.z); }
  if (f.paso) { const dz = f.paso[0], dx = f.paso[1] || 0; flecha(S.foot_r.p.x - 0.24 - dx, S.foot_r.p.z - dz, S.foot_r.p.x - 0.24, S.foot_r.p.z, dos ? 2 : 1); }
  if (f.cruz) { const c = S.pelvis.p; for (const [x, z] of [[0, 0.7], [0, -0.7], [0.62, 0], [-0.62, 0]]) flecha(c.x + x * 0.55, c.z + z * 0.55, c.x + x, c.z + z, 1); }
  if (f.giro) { const b = S['ball_' + f.giro].p; const lado = f.giro === 'l' ? 1 : -1; const pts = []; for (let i = 0; i <= 20; i += 1) { const a = (-40 + i * 8) * RAD * lado; pts.push(V(b.x + Math.sin(a) * 0.2 * lado, 0.02, b.z - Math.cos(a) * 0.2)); } const c = new THREE.CatmullRomCurve3(pts), mat = tinta(NARANJA, 1); marcas.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.012, 8), mat)); const n = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.085, 16), mat); n.position.copy(pts[20]); n.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangent(1)); marcas.add(n); }
  if (f.u) { // el camino de la cabeza en la media luna, por encima de ella
    const h = [0.5, 0.8, 1.19].map((q) => resuelve(pose({ x: 'mld', q })).head.p.clone().add(V(0, 0.2, 0))), [s, b, e] = h, bajo = b.y - 0.02;
    const c = new THREE.CatmullRomCurve3([s, V(s.x - 0.01, (s.y + bajo) / 2, s.z), V((s.x * 2 + b.x) / 3, bajo + 0.02, b.z), V(b.x, bajo, b.z), V((e.x * 2 + b.x) / 3, bajo + 0.02, b.z), V(e.x + 0.01, (e.y + bajo) / 2, e.z), e]);
    const mat = new THREE.MeshBasicMaterial({ color: NARANJA, depthTest: false, toneMapped: false }), tubo = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.012, 10), mat), punta = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 20), mat);
    punta.position.copy(e); punta.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangent(1)); tubo.renderOrder = punta.renderOrder = 3; marcas.add(tubo, punta);
  }
  for (const [x1, z1, x2, z2] of f.flechas || []) flecha(x1, z1, x2, z2);
  if (f.viene) flecha(-0.3, d + 0.12, -0.3, d - 0.34, 2);
  for (const [x, hueso, de, hasta] of f.rastros || []) rastro(x, hueso, f.paso ? f.paso[0] : 0, de, hasta);
  // la escalera del suelo, desde un poco antes del pie de delante
  if (f.escalera) { const mat = tinta(BLANCO, 0.55), raya = (x, z, w, l) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.002, z); marcas.add(o); }; for (const x of [-0.09, 0.31]) raya(x, 0.74, 0.014, 0.72); for (const z of [0.38, 0.62, 0.86, 1.1]) raya(0.11, z, 0.4, 0.014); }
  for (const [hueso, radio, sube = 0, color] of f.aros || []) aro(sitio(S, hueso).add(V(0, sube, 0)), radio, color);
  for (const [hueso, radio, sube = 0] of f.arosEl || []) aro(sitio(suyo, hueso).applyAxisAngle(V(0, 1, 0), Math.PI).add(V(0, sube, d)), radio);
  const v = { ...VISTAS[f.vista || (dos ? 'lado' : 'tres')] }; if (f.a !== undefined) v.a = f.a; if (f.e !== undefined) v.e = f.e;
  if (dos) return { S, R: suyo, d, a: v.a, e: v.e, lejos: (f.lejos || (f.vista === 'detras' ? 5.2 : 4.7)) + Math.max(0, d - 1.7) * 1.6, centro: V(0, 0.86, (d - 0.15) / 2), w: 640, h: 370 };
  // centrada en lo que ocupa de lado a lado: con el brazo o la pierna estirados, no se salen
  const X = V(Math.cos(v.a * RAD), 0, Math.sin(v.a * RAD)), centro = V(S.pelvis.p.x, f.y || v.y || 0.81, S.pelvis.p.z + 0.02);
  if (!v.lejos) { const xs = ['head', 'hand_l', 'hand_r', 'lowerarm_l', 'lowerarm_r', 'foot_l', 'foot_r', 'ball_l', 'ball_r', 'calf_l', 'calf_r'].map((h) => S[h].p.dot(X)), a = Math.min(...xs), b = Math.max(...xs); centro.addScaledVector(X, (a + b) / 2 - centro.dot(X)); v.lejos = 4.7 * Math.max(1, (b - a + 0.34) / 1.45); }
  if (f.escalera) { centro.z += 0.2; v.lejos = 5.7; }
  if (f.ancha) return { S, a: v.a, e: v.e, lejos: f.lejos || 4.7, centro, w: 640, h: 370 };
  return { S, a: v.a, e: v.e, lejos: f.lejos || v.lejos, centro, w: 400, h: 520 };
};
window.foto = (cual) => {
  marcas.clear();
  const [leccion, nombre] = cual.split('/');
  const f = nombre ? escenaDe(ESCENAS[leccion][nombre]) : DE_DOS.includes(cual) ? DOS(cual) : UNO(cual);
  render.setSize(f.w, f.h, false); lienzo.style.width = `${f.w}px`; lienzo.style.height = `${f.h}px`; camara.aspect = f.w / f.h; camara.updateProjectionMatrix();
  m.pon(f.S); otro.grupo.visible = Boolean(f.R); if (f.R) { otro.pon(f.R); otro.grupo.position.z = f.d; }
  const medio = f.R ? f.centro.z : f.S.pelvis.p.z; luces.position.set(f.S.pelvis.p.x, 0, medio); mira(f.a, f.e, f.lejos, f.centro); marcas.children.forEach((o) => o.userData.mira && o.lookAt(camara.position)); escena.updateMatrixWorld(); m.esqueleto.update(); otro.esqueleto.update(); piso.sombra(f.S.pelvis.p.x, medio); render.render(escena, camara);
  return lienzo.toDataURL('image/png');
};
window.FOTOS = ['bien', 'cruzados', 'juntos', 'guardia', 'primero', 'segundo', ...DE_DOS, 'quieto', 'levanta', 'cercano', 'mismo', 'corto', 'orejas'];
window.FOTOS = [...window.FOTOS.map((n) => n), ...Object.entries(ESCENAS).flatMap(([l, e]) => Object.keys(e).map((n) => `${l}/${n}`))];
window.lista = true;
