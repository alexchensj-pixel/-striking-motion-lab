import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import LegalPage from './UI/Legal/LegalPage.jsx';
import InitialShell from './Spatial/InitialShell.jsx';
import { RUTAS } from './Data/Legal.js';
import './styles/global.css';

const MiSML = lazy(() => import('./Client/MiSML.jsx'));
const Academia = lazy(() => import('./Academy/Academia.jsx'));
const MethodPage = lazy(() => import('./Spatial/MethodPage.jsx'));
const SpatialApp = lazy(() => import('./Spatial/SpatialApp.jsx'));

function PublicHome() {
  return <Suspense fallback={<InitialShell />}><SpatialApp /></Suspense>;
}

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
      <p style={{ color: '#E05A2B', letterSpacing: '.18em', fontSize: '.8rem' }}>ERROR 404</p>
      <h1 style={{ fontSize: 'clamp(2rem, 6vw, 4rem)', margin: '0 0 1rem' }}>Esta página no existe</h1>
      <p style={{ maxWidth: '34rem', lineHeight: 1.6, color: '#b8b8b8' }}>Puede que el enlace esté desactualizado o que la dirección se haya escrito mal.</p>
      <a href="/" style={{ justifySelf: 'center', marginTop: '1.5rem', padding: '.9rem 1.3rem', border: '1px solid #E05A2B', color: '#fff', textDecoration: 'none' }}>Volver al inicio</a>
    </main>
  );
}

const ruta = window.location.pathname.replace(/\/$/, '') || '/';
if (ruta === '/academia-next' || ruta.startsWith('/academia-next/')) {
  window.location.replace('/academia');
}
const legalTipo = ruta === RUTAS.privacidad ? 'privacidad' : ruta === RUTAS.aviso ? 'aviso' : null;
const esMiSML = ruta === '/mi-sml' || ruta.startsWith('/mi-sml/');
const esAcademia = ruta === '/academia' || ruta.startsWith('/academia/');
const esMetodo = ruta === '/metodo';

if (!legalTipo && !esMiSML && !esAcademia && !esMetodo) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {esMiSML
      ? <Suspense fallback={null}><MiSML /></Suspense>
      : esAcademia ? <Suspense fallback={null}><Academia /></Suspense>
      : esMetodo ? <Suspense fallback={null}><MethodPage /></Suspense>
      : legalTipo ? <LegalPage tipo={legalTipo} />
      : ruta === '/' ? <PublicHome /> : <NotFound />}
  </React.StrictMode>
);
