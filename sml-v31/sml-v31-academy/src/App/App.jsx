import { lazy, Suspense, useEffect, useState } from 'react';
import TransitionVeil from '../Scene/Transitions/TransitionVeil.jsx';
import Experience from '../Experience/index.jsx';
import Explore from '../Experience/Explore/Explore.jsx';
import Navigation from '../UI/Navigation/Navigation.jsx';
import HUD from '../UI/HUD/HUD.jsx';
import Controls from '../UI/Controls/Controls.jsx';
import Footer from '../UI/Footer/Footer.jsx';
import StickyCTA from '../UI/StickyCTA/StickyCTA.jsx';
import B2B from '../Experience/B2B/B2B.jsx';
import Estudio from '../Experience/Estudio/Estudio.jsx';

// El código y el contexto WebGL se cargan después del primer pintado del contenido HTML.
const SceneCanvas = lazy(() => import('../Scene/SceneCanvas.jsx'));

function DeferredSceneCanvas() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let secondFrame;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setReady(true));
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  return (
    <Suspense fallback={<div className="scene" aria-hidden="true" />}>
      {ready ? <SceneCanvas /> : <div className="scene" aria-hidden="true" />}
    </Suspense>
  );
}

// Página pública: una sola experiencia persistente.
// El contenido se ancla a las estaciones del mundo 3D; navegación, precios y recorridos
// permanecen conectados al mismo estado.
export default function App() {
  return (
    <>
      <DeferredSceneCanvas />
      <Experience />
      <Explore />
      <Footer />
      <TransitionVeil />
      <HUD />
      <Navigation />
      <Controls />
      <StickyCTA />
      <B2B />
      <Estudio />
    </>
  );
}
