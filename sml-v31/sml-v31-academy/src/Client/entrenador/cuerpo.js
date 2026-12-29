// EL CUERPO: de dónde están la cadera, el pecho, las manos y los pies, a cómo va cada hueso.
// Es el mismo cálculo con el que se hicieron los muñecos de las lecciones (scripts/muneco/pose.py), para que aquí se muevan igual.
// Ejes de quien se mueve: x hacia su izquierda, y hacia arriba, z hacia delante. Metros y grados.
import { Matrix4, Quaternion, Vector3 } from 'three';

const RAD = Math.PI / 180, V = (x, y, z) => new Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const eje = (v, g) => new Quaternion().setFromAxisAngle(v, g * RAD), por = (...q) => q.reduce((a, b) => a.clone().multiply(b));
const giro = ([gira, inclina, ladea]) => por(eje(X, inclina), eje(Z, -ladea), eje(Y, gira)); // el tronco: girar a su izquierda, inclinarse hacia delante, ladearse a su izquierda
const giroCabeza = ([gira, inclina, ladea]) => por(eje(Y, gira), eje(X, inclina), eje(Z, -ladea));
const sin = (v, k) => v.clone().addScaledVector(k, -v.dot(k)); // lo que queda de `v` quitando lo que va hacia `k`
const marco = (a, b) => { const y = sin(b, a).normalize(); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(a, y, a.clone().cross(y))); };
const entre = (a, b) => a.clone().multiply(b.clone().invert());
const acota = (v, a, b) => Math.min(b, Math.max(a, v));

// Dos huesos seguidos (brazo o pierna): de `o` a `q`, con el codo o la rodilla hacia `polo`. Si no llega, se queda casi estirado hacia allí.
function dos(o, q, a, b, polo, tope = 0.995) {
  const k = q.clone().sub(o), lejos = k.length(); k.normalize(); const n = acota(lejos, Math.abs(a - b) + 1e-3, (a + b) * tope), x = (a * a - b * b + n * n) / (2 * n);
  const p = sin(polo, k); if (p.length() < 1e-6) p.set(0, -1, 0); p.normalize();
  return { medio: o.clone().addScaledVector(k, x).addScaledVector(p, Math.sqrt(Math.max(0, a * a - x * x))), fin: o.clone().addScaledVector(k, n), p, estira: lejos / (a + b) };
}

// La mano cerrada, en reposo: hacia dónde van los nudillos y hacia dónde el pulgar (de la mano izquierda).
const NUDILLOS = V(0.43477, -0.46726, 0.76984), PULGAR = V(-0.80566, 0.18014, 0.56434);

export function cuerpo({ huesos, reposo, centro }) {
  const R = Object.fromEntries(huesos.map((h, i) => [h, V(...reposo[i])])), CARA = R.head.clone().add(V(...centro.head)); const L = {};
  for (const l of ['l', 'r']) {
    const de = l === 'l' ? 1 : -1, h = R[`upperarm_${l}`], c = R[`lowerarm_${l}`], m = R[`hand_${l}`], ca = R[`thigh_${l}`], ro = R[`calf_${l}`], to = R[`foot_${l}`]; const u = (a, b) => b.clone().sub(a).normalize(), d1 = u(h, c), d2 = u(c, m), n = d1.clone().cross(d2).normalize(), n1 = Z.clone().cross(u(ca, ro)).normalize();
    const nudillos = V(de * NUDILLOS.x, NUDILLOS.y, NUDILLOS.z).normalize(), pulgar = V(de * PULGAR.x, PULGAR.y, PULGAR.z), a0 = sin(d1.clone().negate(), d2).normalize(), t = sin(pulgar, d2).normalize();
    L[l] = { de, a: h.distanceTo(c), b: c.distanceTo(m), m: ca.distanceTo(ro), t: ro.distanceTo(to), brazo: marco(d1, n).invert(), antebrazo: marco(d2, n).invert(), mano: marco(nudillos, pulgar).invert(), pron: Math.atan2(a0.clone().cross(t).dot(d2), a0.dot(t)) / RAD, muslo: marco(u(ca, ro), n1).invert(), pierna: marco(u(ro, to), n1).invert() };
  }

  // P: pelvis [x, y, z]; cadera, pecho y cabeza [gira, inclina, ladea]; por lado, mano_ [[cuánto, desde dónde, [fuera, arriba, delante]], …], codo_ (hacia dónde queda, visto desde el pecho), pron_, encoge_; pie_ [[cuánto, 's', [x, z], gira, talón, ladea, alto] o [cuánto, 'a', desde dónde, [fuera, arriba, delante], { flex, polo, dedos }], …].
  // Devuelve, de cada hueso, dónde está y cuánto ha girado.
  return function resuelve(P) {
    const S = {}, pon = (h, p, q) => { S[h] = { p, q }; return (v) => v.clone().sub(R[h]).applyQuaternion(q).add(p); };
    const qp = giro(P.cadera), qt = giro(P.pecho), qc = giroCabeza(P.cabeza), pelvis = pon('pelvis', V(...P.pelvis), qp); let sigue = pelvis;
    for (const [h, k] of [['spine_01', 0.30], ['spine_02', 0.68], ['spine_03', 1]]) sigue = pon(h, sigue(R[h]), qp.clone().slerp(qt, k));
    const pecho = sigue, cuello = pon('neck_01', pecho(R.neck_01), qt.clone().slerp(qc, 0.5)), cabeza = pon('head', cuello(R.head), qc);
    for (const l of ['l', 'r']) {
      const q = L[l], s = q.de, m = ([x, y, z]) => V(x * s, y, z); // hacia fuera es hacia su lado
      const punto = (desde, v, hombro) => ({ c: () => cabeza(CARA.clone().add(m(v))), m: () => V(...v), p: () => pecho(R.spine_03.clone().add(m(v))), k: () => pelvis(R.pelvis.clone().add(m(v))), w: () => hombro.clone().add(m(v)) }[desde]());
      const junta = (lista, hombro) => lista.reduce((a, [k, desde, v]) => a.addScaledVector(punto(desde, v, hombro), k), V(0, 0, 0));
      // El brazo: la clavícula acompaña a la mano y el codo cae hacia donde se le dice.
      const polo = m(P[`codo_${l}`]).applyQuaternion(qt).normalize(), aca = qt.clone().invert(); let hombro = pecho(R[`upperarm_${l}`]), b;
      for (let i = 0; i < 2; i += 1) {
        b = dos(hombro, junta(P[`mano_${l}`], hombro), q.a, q.b, polo); const d = b.medio.clone().sub(hombro).normalize().applyQuaternion(aca);
        const sube = acota((Math.acos(acota(-d.y, -1, 1)) / RAD - 55) * 0.42, 0, 26) + (P[`encoge_${l}`] || 0), adelanta = acota(d.z * 26 - 6 + Math.max(0, b.estira - 0.9) * 60, -12, 24);
        hombro = pon(`clavicle_${l}`, pecho(R[`clavicle_${l}`]), por(qt, eje(Y, -s * adelanta), eje(Z, s * sube)))(R[`upperarm_${l}`]);
      }
      b = dos(hombro, junta(P[`mano_${l}`], hombro), q.a, q.b, polo); const d1 = b.medio.clone().sub(hombro).normalize(), d2 = b.fin.clone().sub(b.medio).normalize(), n = b.p.clone().cross(b.fin.clone().sub(hombro).normalize()).normalize(), pron = P[`pron_${l}`];
      pon(`upperarm_${l}`, hombro, marco(d1, n).multiply(q.brazo)); pon(`lowerarm_${l}`, b.medio, por(eje(d2, (((s * pron - q.pron + 180) % 360 + 360) % 360 - 180) * 0.22), marco(d2, n), q.antebrazo));
      pon(`hand_${l}`, b.fin, marco(d2, sin(b.p.clone().negate(), d2).normalize().applyQuaternion(eje(d2, s * pron))).multiply(q.mano));
      // La pierna: el pie en el suelo o en el aire, y la rodilla hacia donde mira el pie.
      const cadera = pelvis(R[`thigh_${l}`]), tobillo = V(0, 0, 0), rodilla = V(0, 0, 0), claves = P[`pie_${l}`], suelo = [];
      for (const [k, que, ...f] of claves) {
        if (que === 's') { const [[x, z], gira, talon = 0, ladea = 0, alto = 0] = f, pie = por(eje(Y, gira), eje(X, talon), eje(Z, -ladea)); const bola = R[`ball_${l}`];
          tobillo.addScaledVector(R[`foot_${l}`].clone().sub(bola).applyQuaternion(pie).add(V(x, bola.y + alto, z)), k); suelo.push([k, pie, eje(Y, gira)]);
          rodilla.addScaledVector(V(0, 0, 0.7).applyQuaternion(eje(Y, gira)).add(V(s * 0.1, 0, 1).applyQuaternion(qp).multiplyScalar(0.3)).normalize(), k);
        } else { const [desde, v, { flex = 0, polo: hacia = [0, 0, 1], dedos = 0 } = {}] = f; tobillo.addScaledVector(punto(desde, v), k); rodilla.addScaledVector(m(hacia).applyQuaternion(qp).normalize(), k); suelo.push([k, null, flex, dedos]); }
      }
      const g = dos(cadera, tobillo, q.m, q.t, rodilla.normalize(), claves[0][1] === 's' && claves.length === 1 ? 0.9995 : 0.992), e1 = g.medio.clone().sub(cadera).normalize(), e2 = g.fin.clone().sub(g.medio).normalize(), w = g.p.clone().cross(g.fin.clone().sub(cadera).normalize()).normalize();
      const pierna = marco(e2, w).multiply(q.pierna); pon(`thigh_${l}`, cadera, marco(e1, w).multiply(q.muslo)); pon(`calf_${l}`, g.medio, pierna);
      const suma = (lista) => { const t = new Quaternion(0, 0, 0, 0); let primero = null; for (const [k, a] of lista.sort((x, y) => y[0] - x[0])) { primero ||= a; const z = a.dot(primero) < 0 ? -k : k; t.set(t.x + a.x * z, t.y + a.y * z, t.z + a.z * z, t.w + a.w * z); } return t.normalize(); };
      const planta = pon(`foot_${l}`, g.fin, suma(suelo.map(([k, pie, flex]) => [k, pie || por(pierna, eje(X, flex))]))); pon(`ball_${l}`, planta(R[`ball_${l}`]), suma(suelo.map(([k, pie, x, dedos]) => [k, pie ? x : por(pierna, eje(X, x + dedos))])));
    }
    return S;
  };
}
export { dos, entre, giro, marco, V };
