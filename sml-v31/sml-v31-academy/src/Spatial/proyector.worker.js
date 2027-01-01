// Baja cada toma (un solo archivo con sus fotogramas, de lo grueso a lo fino: scripts/pelicula/empaqueta.py) y abre los que se le piden.
// Va en su propio hilo para que el dedo no note nada.
const tomas = new Map(); // toma -> Map(fotograma -> WebP)
let cola = [], abriendo = false;

async function abre() {
  if (abriendo) return;
  abriendo = true;
  while (cola.length) {
    const [toma, i] = cola.shift(), webp = tomas.get(toma)?.get(i);
    if (webp) { try { const foto = await createImageBitmap(webp); postMessage({ toma, i, foto }, [foto]); } catch { postMessage({ fallo: true }); } }
  }
  abriendo = false;
}

async function baja(toma, url) {
  const hay = tomas.get(toma) || new Map();
  tomas.set(toma, hay);
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(String(r.status));
  const lector = r.body.getReader(), trozos = [];
  let junto = 0;
  const lee = async (cuantos) => {
    while (junto < cuantos) { const { done, value } = await lector.read(); if (done) throw new Error('corta'); trozos.push(value); junto += value.length; }
    const todo = new Uint8Array(cuantos);
    for (let p = 0; p < cuantos;) { const t = trozos[0], n = Math.min(t.length, cuantos - p); todo.set(t.subarray(0, n), p); p += n; if (n === t.length) trozos.shift(); else trozos[0] = t.subarray(n); }
    junto -= cuantos;
    return todo;
  };
  const indice = JSON.parse(new TextDecoder().decode(await lee(new DataView((await lee(4)).buffer).getUint32(0, true))));
  if (indice.a) postMessage({ toma, anclas: indice.a });
  for (let k = 0; k < indice.i.length; k += 1) { hay.set(indice.i[k], new Blob([await lee(indice.b[k])], { type: 'image/webp' })); postMessage({ toma, hay: indice.i[k] }); }
}

onmessage = async ({ data }) => {
  if (data.pide) { cola = data.pide; abre(); return; }
  for (let intento = 0; intento < 4; intento += 1) {
    try { await baja(data.toma, data.url); postMessage({ toma: data.toma, fin: true }); return; } catch { await new Promise((r) => { setTimeout(r, 1500 * 2 ** intento); }); }
  }
  postMessage({ toma: data.toma, fin: true });
  if (!tomas.get(data.toma)?.size) postMessage({ fallo: true, toma: data.toma });
};
