import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guionDeLaPagina, montaLuchador } from './luchador.js';

const QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const entre = (x) => Math.min(1, Math.max(0, x));

// Dibuja todo en un solo lienzo: el pasillo a baja resolución (y con el acabado de cine), el 8 gigante y, encima y nítido, el luchador.
export default function Luchador({ movil }) {
  const { gl, scene, camera, size, setDpr } = useThree();
  const vuelta = useRef(0), lento = useRef({ media: .016, cuantos: 0 });
  const quien = useRef(null), guion = useRef(null), t0 = useRef(0), golpe = useRef({ antes: 0, fuerza: 0 }), toque = useRef(-9), luz = useRef(.9), mirada = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const cine = useMemo(() => {
    const destino = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: movil ? 0 : 4 });
    const m = new THREE.ShaderMaterial({
      uniforms: { t: { value: destino.texture }, luz: { value: 1 }, golpe: { value: 0 }, seg: { value: 0 }, aspecto: { value: 1 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D t; uniform float luz, golpe, seg, aspecto; varying vec2 v;
        float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seg) * 43758.5453); }
        void main(){
          vec2 c = v - .5; vec3 s = vec3(0.);
          if (golpe < .01) s = texture2D(t, v).rgb; else { float w = .012 * golpe; for (int i = 0; i < 6; i++) { vec2 u = .5 + c * (1. - w * float(i) * 2.2); s += vec3(texture2D(t, u + c * .006 * golpe).r, texture2D(t, u).g, texture2D(t, u - c * .006 * golpe).b); } s /= 6.; }
          float r = length(c * vec2(aspecto, 1.));
          s *= luz * (1. - .55 * smoothstep(.25, .95, r)); s += vec3(1., .42, .16) * golpe * .22 * (1. - smoothstep(0., .6, r));
          gl_FragColor = vec4(s, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb += (azar(v * 900.) - .5) * .022;
        }`,
    });
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); hoja.frustumCulled = false; const sola = new THREE.Scene(); sola.add(hoja);
    const ocho = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); ocho.visible = false; const capa = new THREE.Scene(); capa.add(ocho);
    return { destino, m, sola, capa, ocho, plana: new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1) };
  }, [movil]);

  useEffect(() => {
    let vivo = true;
    montaLuchador(gl).then((l) => { if (!vivo) { l.suelta(); return; } quien.current = l; guion.current = guionDeLaPagina(QUIETO); t0.current = performance.now(); document.documentElement.dataset.luchador = 'si'; }).catch(() => { document.documentElement.dataset.luchador = 'no'; });
    const mueve = (e) => { mirada.current.vx = e.clientX / window.innerWidth * 2 - 1; mirada.current.vy = e.clientY / window.innerHeight * 2 - 1; };
    const toca = (e) => { if (window.scrollY < window.innerHeight * .5 && !e.target.closest('a, button, input')) toque.current = performance.now() / 1000; };
    if (!movil && !QUIETO) window.addEventListener('pointermove', mueve, { passive: true }); if (!QUIETO) window.addEventListener('click', toca);
    return () => { vivo = false; window.removeEventListener('pointermove', mueve); window.removeEventListener('click', toca); quien.current?.suelta(); guion.current?.suelta(); cine.destino.dispose(); cine.m.dispose(); delete document.documentElement.dataset.luchador; };
  }, [gl, movil, cine]);

  const el8 = () => { // el mismo 8 de la página, en metal, para que pueda ponerse delante
    const c = Object.assign(document.createElement('canvas'), { width: 768, height: 1024 }), g = c.getContext('2d'), e = guion.current.letra; const d = g.createLinearGradient(80, 0, 690, 1024);
    [['#565d69', 0], ['#8a919d', .25], ['#ffffff', .5], ['#e9edf3', .6], ['#99a0ac', .78], ['#4c535f', 1]].forEach(([x, k]) => d.addColorStop(k, x));
    g.font = `700 1270px ${getComputedStyle(e).fontFamily}`; const m = g.measureText('8'); g.fillStyle = d; g.fillText('8', 384 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 512 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };

  useFrame((_, dt) => {
    const seg = performance.now() / 1000, l = quien.current, w = size.width, h = size.height, r = gl.getPixelRatio(), baja = movil ? .85 : Math.min(r, 1.25), { destino, m, sola, capa, ocho, plana } = cine;
    if (destino.width !== Math.round(w * baja)) { destino.setSize(Math.round(w * baja), Math.round(h * baja)); m.uniforms.aspecto.value = w / h; }
    // Se encienden las luces: primero el contorno, luego el pasillo y al final la cara
    const k = l ? (QUIETO ? 9 : (performance.now() - t0.current) / 1000) : 0;
    const tubo = k < .9 ? entre(k / .9) * (Math.sin(k * 47) > -.35 ? 1 : .35) : 1;
    const e = l ? guion.current.ahora(l.mov) : { ve: 0 };
    const ya = seg - toque.current; if (l && e.escena === 'inicio' && ya < 1.5) { e.mov = 'jab'; e.seg = .35 + ya * 1.05; e.mezcla = Math.max(e.mezcla, entre(ya / .16) * entre((1.5 - ya) / .4)); }
    const g = golpe.current; if (e.escena === 'inicio' && e.golpe >= .96 && g.antes < .96 && !QUIETO) { g.fuerza = 1; } g.antes = e.golpe ?? 0; g.fuerza *= Math.exp(-dt * 4.2);
    const q = mirada.current; q.x += (q.vx - q.x) * Math.min(1, dt * 4); q.y += (q.vy - q.y) * Math.min(1, dt * 4);
    m.uniforms.golpe.value = g.fuerza; m.uniforms.seg.value = QUIETO ? 0 : seg % 10; luz.current += ((l ? (e.luz ?? .14) * (.35 + .65 * tubo) : .9) - luz.current) * (QUIETO ? 1 : Math.min(1, dt * 7)); m.uniforms.luz.value = luz.current;

    // Con poca luz el pasillo casi no se ve: se dibuja una de cada tres veces y el móvil descansa
    vuelta.current += 1; gl.autoClear = true;
    if (!(movil && l && luz.current < .2 && vuelta.current % 3)) { gl.shadowMap.enabled = !movil; gl.setRenderTarget(destino); gl.render(scene, camera); gl.setRenderTarget(null); }
    // Y si aun así el teléfono va justo, se baja la nitidez antes que la fluidez
    const n = lento.current; if (e.ve > .5 && dt < .2) { n.media += (dt - n.media) * .03; n.cuantos += 1; if (n.cuantos > 90 && n.media > .023 && r > 1) { setDpr(Math.max(1, r - .3)); n.cuantos = 0; n.media = .016; } }
    gl.render(sola, plana); if (!l) return;
    gl.autoClear = false;
    if (e.ocho?.b) {
      guion.current.letra = e.ocho.b; if (!ocho.material.map) { ocho.material.map = el8(); ocho.material.needsUpdate = true; }
      const c = e.ocho.b.getBoundingClientRect(); plana.left = 0; plana.right = w; plana.top = 0; plana.bottom = h; plana.updateProjectionMatrix();
      const alto = Math.max(c.height * 1.02, 1); ocho.scale.set(alto * .75 * 1.0, -alto, 1); ocho.position.set(c.left + c.width / 2, c.top + c.height / 2, 0); ocho.visible = true; ocho.material.side = THREE.DoubleSide; gl.render(capa, plana);
    }
    gl.shadowMap.enabled = true; const tono = gl.toneMapping, exp = gl.toneMappingExposure; gl.toneMapping = THREE.LinearToneMapping; gl.toneMappingExposure = .78;
    if (l.coloca(e, QUIETO ? 1 : seg, w, h, { contra: entre(k / .5), frente: entre((k - .5) / 1.1) }, q)) { if (g.fuerza > .02) l.camara.position.add({ x: Math.sin(seg * 70) * .012 * g.fuerza, y: Math.cos(seg * 83) * .012 * g.fuerza, z: 0 }); gl.render(l.escena, l.camara); }
    gl.toneMapping = tono; gl.toneMappingExposure = exp;
  }, 1);
  return null;
}
