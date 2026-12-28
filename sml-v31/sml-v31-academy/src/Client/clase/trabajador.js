// Busca personas en cada imagen, aparte de la pantalla para que no se trabe. Todo dentro del dispositivo: aquí no se manda nada a ningún sitio.
import { env, ready, setBackend, tensor4d } from '@tensorflow/tfjs-core';
import { loadGraphModel } from '@tensorflow/tfjs-converter';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import wasm from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url';
import wasmRapido from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url';
import forma from '../../Assets/Clase/movenet.json?url';
import pesos from '../../Assets/Clase/movenet.bin?url';

let modelo = null;

async function baja(url, avisa) { // con lo que falta, para poder enseñarlo
  const r = await fetch(url); if (!r.ok) throw new Error('descarga');
  const total = 9448838; const trozos = []; let van = 0; const lee = r.body.getReader();
  for (;;) { const { done, value } = await lee.read(); if (done) break; trozos.push(value); van += value.length; avisa(Math.min(1, van / total)); }
  const todo = new Uint8Array(van); let p = 0; for (const t of trozos) { todo.set(t, p); p += t.length; }
  return todo.buffer;
}

async function prepara() {
  env().set('WASM_HAS_MULTITHREAD_SUPPORT', false); // los hilos piden cabeceras especiales que romperían otras partes de la web
  setWasmPaths({ 'tfjs-backend-wasm.wasm': wasm, 'tfjs-backend-wasm-simd.wasm': wasmRapido, 'tfjs-backend-wasm-threaded-simd.wasm': wasmRapido });
  const [f, datos] = await Promise.all([fetch(forma).then((r) => { if (!r.ok) throw new Error('descarga'); return r.json(); }), baja(pesos, (k) => postMessage({ tipo: 'baja', k })), setBackend('wasm').then(ready)]);
  modelo = await loadGraphModel({ load: async () => ({ modelTopology: f.modelTopology, weightSpecs: f.weightSpecs, weightData: datos, format: f.format, signature: f.signature }) });
  await mira(64, 64, new Uint8ClampedArray(64 * 64 * 4)); // la primera vez tarda más: que no la note nadie
}

async function mira(ancho, alto, rgba) { // → hasta 6 personas; cada una, 17 puntos (y, x, seguridad), su recuadro y su nota
  const n = ancho * alto, rgb = new Int32Array(n * 3);
  for (let i = 0, j = 0, k = 0; i < n; i++, k += 4) { rgb[j++] = rgba[k]; rgb[j++] = rgba[k + 1]; rgb[j++] = rgba[k + 2]; }
  const entra = tensor4d(rgb, [1, alto, ancho, 3], 'int32'); const sale = await modelo.executeAsync(entra); const datos = await sale.data();
  entra.dispose(); sale.dispose(); return datos;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.tipo === 'prepara') { await prepara(); postMessage({ tipo: 'listo' }); return; }
    const a = performance.now(); const datos = await mira(data.ancho, data.alto, new Uint8ClampedArray(data.datos));
    postMessage({ tipo: 'visto', id: data.id, datos, ms: performance.now() - a }, [datos.buffer]);
  } catch (e) { postMessage({ tipo: 'fallo', id: data.id, que: String(e?.message || e).slice(0, 200) }); }
};
