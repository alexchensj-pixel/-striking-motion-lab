// EL MATERIAL DE FUERZA y las manos sin guantes: mancuernas, barra, pesa rusa, gomas y banco. Cada cosa va cogida a las manos del entrenador.
import * as THREE from 'three';
import { mano } from './manoplas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), LADOS = ['l', 'r'], PULGAR = { l: V(-0.80566, 0.18014, 0.56434), r: V(0.80566, 0.18014, 0.56434) }; // en reposo, hacia dónde va el pulgar
export function montaHierros(escena) {
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d929b, roughness: 0.32, metalness: 0.7 }), negro = new THREE.MeshStandardMaterial({ color: 0x26282d, roughness: 0.5 }), cuero = new THREE.MeshStandardMaterial({ color: 0x1f2126, roughness: 0.6 }), marca = new THREE.MeshStandardMaterial({ color: 0xe85a24, roughness: 0.55 }), piel = new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.56 });
  const pon = (padre, g, m, [x, y, z] = [0, 0, 0], tumba = false) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (tumba) o.rotation.z = Math.PI / 2; o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const grupo = () => { const g = new THREE.Group(); g.visible = false; escena.add(g); return g; }, disco = (r, ancho) => new THREE.CylinderGeometry(r, r, ancho, 40);
  const forma = mano(), punos = LADOS.map(() => pon(escena, forma, piel)); // la forma es la de la izquierda; la derecha, en espejo
  const mancuernas = LADOS.map(() => { const g = grupo(); pon(g, disco(0.014, 0.16), metal, undefined, true); for (const x of [-1, 1]) { pon(g, disco(0.058, 0.062), negro, [x * 0.098, 0, 0], true); pon(g, disco(0.0585, 0.010), marca, [x * 0.098, 0, 0], true); } return g; });
  const barra = grupo(); pon(barra, disco(0.014, 1.5), metal, undefined, true); for (const x of [-1, 1]) { pon(barra, disco(0.17, 0.05), negro, [x * 0.60, 0, 0], true); pon(barra, disco(0.1705, 0.012), marca, [x * 0.60, 0, 0], true); }
  const pesa = grupo(); pon(pesa, new THREE.SphereGeometry(0.098, 32, 24), negro, [0, -0.150, 0]); pon(pesa, new THREE.TorusGeometry(0.060, 0.0145, 14, 36, Math.PI * 1.25), metal, [0, -0.048, 0]).rotation.z = -Math.PI * 0.125; pon(pesa, new THREE.CylinderGeometry(0.099, 0.099, 0.014, 32), marca, [0, -0.150, 0]);
  const gomas = LADOS.map(() => { const g = pon(escena, new THREE.CylinderGeometry(0.0085, 0.0085, 1, 12), marca); g.visible = false; return g; }), asas = LADOS.map(() => { const g = grupo(); pon(g, disco(0.0155, 0.125), negro, undefined, true); return g; });
  const banco = grupo(), tabla = pon(banco, new THREE.BoxGeometry(1, 0.08, 1), cuero), patas = [-1, 1].map(() => pon(banco, new THREE.BoxGeometry(1, 1, 1), metal));
  const balon = grupo(); pon(balon, new THREE.SphereGeometry(0.125, 32, 24), negro); for (const g of [0, 1]) { const a = pon(balon, new THREE.TorusGeometry(0.1235, 0.0035, 8, 48), marca); a.rotation.y = g * Math.PI / 2; }
  const discos = LADOS.map(() => { const g = grupo(); pon(g, disco(0.105, 0.035), marca, undefined, true); pon(g, disco(0.030, 0.040), negro, undefined, true); return g; });
  const M = new THREE.Matrix4(), x = V(0, 0, 0), y = V(0, 0, 0), z = V(0, 0, 0), hacia = V(0, 0, 0), agarre = { l: V(0, 0, 0), r: V(0, 0, 0) }; let este = {}, reves = 1;
  return {
    // `otro`: hecho con el otro lado. La goma tira entonces desde el otro sitio.
    pon(ejercicio, otro) {
      este = ejercicio; reves = otro ? -1 : 1; const h = este.hierro; mancuernas.forEach((m) => { m.visible = h === 'mancuernas'; m.scale.setScalar(este.chicas ? 0.62 : 1); }); discos.forEach((d) => { d.visible = h === 'discos'; }); balon.visible = h === 'balon'; barra.visible = h === 'barra'; pesa.visible = h === 'pesa'; gomas.forEach((g, i) => { g.visible = h === 'gomas' || (h === 'goma' && !i); }); asas.forEach((a) => { a.visible = h === 'gomas' || h === 'goma'; });
      banco.visible = Boolean(este.banco); if (este.banco) { const [ancho, largo, donde, alto] = este.banco; tabla.scale.set(ancho, 1, largo); tabla.position.set(0, alto - 0.04, donde); patas.forEach((p, i) => { const s = i ? 1 : -1, aLoLargo = largo > ancho; p.scale.set(aLoLargo ? ancho * 0.8 : 0.05, alto - 0.08, aLoLargo ? 0.05 : largo * 0.8); p.position.set(aLoLargo ? 0 : s * ancho * 0.38, (alto - 0.08) / 2, donde + (aLoLargo ? s * largo * 0.38 : 0)); }); }
    },
    // Las manos cerradas y lo que llevan. `S`: cómo va cada hueso, como lo da cuerpo.js. `q`: el segundo del ejercicio.
    pinta(S, q) {
      LADOS.forEach((l, i) => {
        const s = i ? -1 : 1, puno = punos[i], muneca = S[`hand_${l}`].p; hacia.copy(muneca).sub(S[`lowerarm_${l}`].p).normalize(); y.copy(hacia).negate(); agarre[l].copy(muneca).addScaledVector(hacia, 0.070);
        if (este.pulgar === 'arriba') x.set(0, 1, 0); else if (este.pulgar === 'canto') x.set(0, hacia.z, -hacia.y); else if (este.pulgar) x.set(-s, 0, 0); else x.copy(PULGAR[l]).applyQuaternion(S[`hand_${l}`].q);
        x.addScaledVector(y, -x.dot(y)).normalize().multiplyScalar(-s); z.copy(x).cross(y); puno.position.copy(agarre[l]); puno.quaternion.setFromRotationMatrix(M.makeBasis(x, y, z)); puno.scale.x = s;
        for (const o of [mancuernas[i], asas[i], discos[i]]) { o.position.copy(puno.position); o.quaternion.copy(puno.quaternion); }
      });
      const medio = z.copy(agarre.l).add(agarre.r).multiplyScalar(0.5);
      if (balon.visible) { const va = este.suelta?.find(([a, , c]) => q >= a && q < c); balon.position.copy(medio); if (va) { hacia.set(...este.cae); balon.position.lerp(hacia, Math.min(1, (q - va[0]) / (va[1] - va[0]))); } }
      if (barra.visible) barra.position.copy(medio);
      if (pesa.visible) { hacia.copy(S.hand_l.p).add(S.hand_r.p).sub(S.lowerarm_l.p).sub(S.lowerarm_r.p); hacia.x = 0; pesa.position.copy(medio); pesa.quaternion.setFromUnitVectors(Y, hacia.normalize().negate()); }
      gomas.forEach((g, i) => { if (!g.visible) return; const [a, b, c] = este.ancla, de = este.hierro === 'goma' ? medio : agarre[LADOS[i]]; hacia.set(a * reves, b, c).sub(de); const largo = hacia.length(); g.position.copy(de).addScaledVector(hacia, 0.5); g.scale.y = largo; g.quaternion.setFromUnitVectors(Y, hacia.normalize()); });
    },
  };
}
