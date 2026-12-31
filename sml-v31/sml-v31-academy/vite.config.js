import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { deRespaldo } from './server/agenda.js';
import { agregar, atenderSolicitud, calendario, misPlazas } from './server/demand.js';
import { atender, cabeceras } from './server/miSml.js';
import { configurado, crearVerificador } from './server/miSmlAuth.js';
import * as airtable from './server/miSmlAirtable.js';
import { existingPlans, packs } from './src/Data/Programs.js';

// Solo `npm run dev`: API de demanda EN MEMORIA con la misma lógica que la función de Netlify (server/demand.js).
// Empieza vacía y se pierde al reiniciar. No carga datos de ejemplo ni lee Google: usa los grupos de respaldo. En producción se usa netlify/functions/grupos.mjs.
const devGrupos = () => {
  let registros = [];
  let horas = [];
  const almacen = { leer: async () => registros, escribir: async (r) => { registros = r; }, clases: async () => deRespaldo(), fijas: async () => ({}), horas: async () => horas, guardarHoras: async (h) => { horas = h; } };
  const send = (res, status, data) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(data)); };
  return {
    name: 'sml-dev-grupos',
    configureServer(server) {
      server.middlewares.use('/api/visitas', (req, res) => { req.resume(); res.statusCode = 204; res.end(); }); // aquí las visitas no se cuentan
      server.middlewares.use('/api/grupos', (req, res) => {
        const q = new URL(req.url || '/', 'http://local').searchParams; const clase = q.get('clase');
        if (req.method === 'GET' && clase) { const ics = calendario(clase, { clases: deRespaldo(), llave: q.get('plaza'), origen: `http://${req.headers.host}` }); if (!ics) return send(res, 404, { error: 'Esa clase no existe.' }); res.setHeader('content-type', 'text/calendar; charset=utf-8'); return res.end(ics); }
        if (req.method === 'GET') return send(res, 200, { ...agregar(registros, { clases: deRespaldo() }), mias: misPlazas(registros, (q.get('plazas') || '').split(','), deRespaldo()) });
        if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido.' });
        let raw = '';
        req.on('data', (c) => { raw += c; });
        req.on('end', async () => {
          let body = null; try { body = JSON.parse(raw); } catch { /* inválido */ }
          const r = await atenderSolicitud(body, almacen);
          send(res, r.status, r.cuerpo);
        });
      });
    },
  };
};

// Solo `npm run dev`: la API privada de MI SML (GET /api/mi-sml/me) con EXACTAMENTE la misma lógica que la función de Netlify
// (server/miSml.js + server/miSmlAuth.js). Lee AUTH0_DOMAIN / AUTH0_AUDIENCE de .env.local (variables del servidor, sin prefijo VITE_).
// Sin fuente de datos (PASO 4) y sin Airtable. Los errores internos devuelven 500 genérico.
const devMiSml = () => {
  let env = {};
  let verify = null;
  return {
    name: 'sml-dev-mi-sml',
    configResolved(config) { env = loadEnv(config.mode, config.root, ''); },
    configureServer(server) {
      server.middlewares.use('/api/mi-sml', async (req, res) => {
        const send = (r) => { res.statusCode = r.status; Object.entries(cabeceras(r.headers)).forEach(([k, v]) => res.setHeader(k, v)); res.end(JSON.stringify(r.body)); };
        try {
          if (!configurado(env)) { console.error('mi-sml: faltan AUTH0_DOMAIN / AUTH0_AUDIENCE (.env.local)'); return send({ status: 500, body: { error: 'internal' } }); }
          verify ||= crearVerificador(env);
          const pathname = `/api/mi-sml${(req.url || '/').split('?')[0]}`;
          send(await atender({ method: req.method, pathname, authorization: req.headers.authorization }, { verify, fuente: { obtener: airtable.obtener } }));
        } catch (err) {
          console.error('mi-sml: error interno', err?.name || 'desconocido');
          send({ status: 500, body: { error: 'internal' } });
        }
      });
    },
  };
};

// La valoración solo se añade al JSON-LD cuando existe un dato verificado en site.rating.
// Sin valoración verificada, se elimina aggregateRating y el build continúa sin publicar cifras inventadas.
const ratingJsonLd = () => ({
  name: 'sml-rating-jsonld',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const src = readFileSync(new URL('./src/Data/Content.js', import.meta.url), 'utf8');
      const m = src.match(/rating:\s*\{\s*valor:\s*'([^']+)'\s*,\s*resenas:\s*(\d+)/);
      if (!m) return html.replace(/,\s*"aggregateRating"\s*:\s*\{[^{}]*\}/, '');
      return html.replace(/__SML_RATING_VALUE__/g, m[1]).replace(/__SML_RATING_COUNT__/g, m[2]);
    },
  },
});

// Precios de Google y WhatsApp (index.html): salen de Data/Programs.js, el mismo sitio del que los lee la web.
const preciosHtml = () => ({
  name: 'sml-precios-html',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const sueltas = { '1-1': 'Sesión individual 1:1, 60 minutos', grupo: 'Sesión en grupo reducido, por persona' };
      const enVenta = existingPlans.filter((p) => p.id !== 'duo'); // en pareja ya no se ofrece
      const formatos = enVenta.filter((p) => p.tipo === 'formato').map((p) => p.precio);
      const ofertas = [...enVenta, ...packs].map((p) => ({
        '@type': 'Offer',
        name: sueltas[p.id] || (p.ademas ? `Pack ${p.nombre}: guantes, vendas, protector bucal, comba y primera sesión ${p.formato === 'grupo' ? 'en grupo' : '1:1'}` : `Plan mensual ${p.nombre}, ${p.sesionesSemana} ${p.sesionesSemana === 1 ? 'sesión' : 'sesiones'} 1:1 por semana`),
        price: p.precio,
        priceCurrency: 'EUR',
      }));
      return html
        .replaceAll('__SML_PRECIO__', existingPlans.find((p) => p.id === '1-1').precio)
        .replace('__SML_RANGO__', `${Math.min(...formatos)}–${Math.max(...formatos)} € por persona y sesión`)
        .replace('"__SML_OFERTAS__"', JSON.stringify(ofertas));
    },
  },
});

export default defineConfig(({ isSsrBuild }) => ({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), devGrupos(), devMiSml(), ratingJsonLd(), preciosHtml()],
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr', '**/*.ktx2'],
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    // La lista de trozos la usa scripts/generate-route-seo.mjs (y la borra): así cada página pide lo suyo desde el principio.
    manifest: !isSsrBuild,
    rollupOptions: isSsrBuild ? undefined : {
      input: {
        main: new URL('./index.html', import.meta.url).pathname,
        guardia3d: new URL('./guardia-3d.html', import.meta.url).pathname,
      },
      output: {
        // React va aparte: si comparte trozo con three, la portada espera a que baje todo el 3D antes de poder usarse.
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\/|commonjsHelpers|vite\/preload-helper/.test(id)) return 'react';
          if (/node_modules\/(three\/build|@react-three|react-reconciler|its-fine|suspend-react|react-use-measure)\//.test(id)) return 'three';
          if (/node_modules\/gsap\//.test(id)) return 'gsap';
          return undefined;
        },
      },
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext',
    },
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT || 5173),
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT || 5173),
    strictPort: true,
    allowedHosts: true,
  },
}));
