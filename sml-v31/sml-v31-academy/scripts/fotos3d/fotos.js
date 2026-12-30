// Las fotos del entrenador 3D que acompañan cada apartado de las lecciones. Se sacan con scripts/fotos3d/saca.cjs.
import * as THREE from 'three';
import { dibujosDe, figura, pide, reflejos, ropa, suelo } from '/src/Muneco/escena.js';
import { cuerpo } from '/src/Client/entrenador/cuerpo.js';
import { ejercicio, EJERCICIOS } from '/src/Client/entrenador/ejercicios.js';
import { muneco, vestido } from '/src/Client/entrenador/manoplas.js';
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
const huellas = (S, color, o = 0.8, cuales = ['l', 'r']) => cuales.forEach((l) => huella(S, l, color, o));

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
window.foto = (cual) => {
  marcas.clear();
  const f = DE_DOS.includes(cual) ? DOS(cual) : UNO(cual);
  render.setSize(f.w, f.h, false); lienzo.style.width = `${f.w}px`; lienzo.style.height = `${f.h}px`; camara.aspect = f.w / f.h; camara.updateProjectionMatrix();
  m.pon(f.S); otro.grupo.visible = Boolean(f.R); if (f.R) { otro.pon(f.R); otro.grupo.position.z = f.d; }
  const medio = f.R ? f.centro.z : f.S.pelvis.p.z; luces.position.set(f.S.pelvis.p.x, 0, medio); mira(f.a, f.e, f.lejos, f.centro); escena.updateMatrixWorld(); m.esqueleto.update(); otro.esqueleto.update(); piso.sombra(f.S.pelvis.p.x, medio); render.render(escena, camara);
  return lienzo.toDataURL('image/png');
};
window.FOTOS = ['bien', 'cruzados', 'juntos', 'guardia', 'primero', 'segundo', ...DE_DOS, 'quieto', 'levanta', 'cercano', 'mismo', 'corto', 'orejas'];
window.lista = true;
