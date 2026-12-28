import React from 'react';
import { renderToString } from 'react-dom/server';
import SpatialApp from './Spatial/SpatialApp.jsx';
import MethodPage from './Spatial/MethodPage.jsx';
import SanBlasPage from './Spatial/SanBlasPage.jsx';

// Solo se usa en el build: escribe en el HTML las páginas que main.jsx tiene en YA_ESCRITAS.
const PAGINAS = { '/': SpatialApp, '/metodo': MethodPage, '/muay-thai-san-blas-canillejas': SanBlasPage };
export const escribir = (ruta) => {
  const Pagina = PAGINAS[ruta];
  return renderToString(<React.StrictMode><Pagina /></React.StrictMode>);
};
