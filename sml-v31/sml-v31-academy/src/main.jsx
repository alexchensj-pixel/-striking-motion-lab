import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/fuentes.css';
import './styles/global.css';
import './styles/titulos.css';

const MiSML = lazy(() => import('./Client/MiSML.jsx'));
const LegalPage = lazy(() => import('./UI/Legal/LegalPage.jsx'));

// Páginas que ya vienen escritas en el HTML desde el build (scripts/generate-route-seo.mjs): se leen antes de que cargue
// nada más, también en Google, y React se engancha a lo que ya se ve. Las mismas, en src/servidor.jsx.
const YA_ESCRITAS = {
  '/': () => import('./Spatial/SpatialApp.jsx'),
  '/metodo': () => import('./Spatial/MethodPage.jsx'),
  '/muay-thai-san-blas-canillejas': () => import('./Spatial/SanBlasPage.jsx'),
};

function NotFound() {
  useEffect(() => {
    document.title = 'Página no encontrada | Striking Motion Lab';
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
  }, []);

  return (
    <main className="sml-not-found" style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', padding: '2rem', textAlign: 'center', background: '#050608', color: '#fff' }}>
      <p style={{ color: '#ffd21e', letterSpacing: '.18em', fontSize: '.8rem' }}>ERROR 404</p>
      <h1 style={{ fontFamily: '"Barlow Condensed", Impact, sans-serif', fontStyle: 'italic', fontWeight: 900, textTransform: 'uppercase', textShadow: '3px 3px 0 #dd1f2a', fontSize: 'clamp(2.6rem, 8vw, 4.5rem)', margin: '0 0 1rem' }}>Esta página no existe</h1>
      <p style={{ maxWidth: '34rem', lineHeight: 1.6, color: '#b8b8b8' }}>Puede que el enlace esté desactualizado o que la dirección se haya escrito mal.</p>
      <a href="/" style={{ justifySelf: 'center', marginTop: '1.5rem', padding: '.9rem 1.3rem', border: '3px solid #fff', borderRadius: 10, background: '#dd1f2a', color: '#fff', fontWeight: 800, textTransform: 'uppercase', textDecoration: 'none' }}>Volver al inicio</a>
    </main>
  );
}

const ruta = window.location.pathname.replace(/\/$/, '') || '/';
if (/^\/academia(-next)?(\/|$)/.test(ruta)) { // el curso está en Mi SML (en la web lo hace netlify.toml)
  window.location.replace(`/mi-sml${window.location.search}`);
}
const legalTipo = { '/privacidad': 'privacidad', '/aviso-legal': 'aviso' }[ruta]; // las mismas direcciones que RUTAS, en Data/Legal.js
const esMiSML = ruta === '/mi-sml' || ruta.startsWith('/mi-sml/');

const raiz = document.getElementById('root');
if (YA_ESCRITAS[ruta]) {
  YA_ESCRITAS[ruta]().then(({ default: Pagina }) => {
    const pagina = <React.StrictMode><Pagina /></React.StrictMode>;
    if (raiz.hasChildNodes()) hydrateRoot(raiz, pagina);
    else createRoot(raiz).render(pagina); // `npm run dev`: sin HTML del build
  });
} else {
  createRoot(raiz).render(
    <React.StrictMode>
      {esMiSML ? <Suspense fallback={null}><MiSML /></Suspense>
        : legalTipo ? <Suspense fallback={null}><LegalPage tipo={legalTipo} /></Suspense>
        : <NotFound />}
    </React.StrictMode>
  );
}
