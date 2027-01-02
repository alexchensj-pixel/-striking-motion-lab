import { useState } from 'react';
import { waLink } from '../Data/Content.js';
import { isAuthConfigured, signIn } from './clientApi.js';
import { SEMANAS } from '../Academy/lecciones.js';
import Prueba from './Prueba.jsx';

const VISTA_PREVIA = !/(^|\.)strikingmotionlab\.com$/.test(window.location.hostname);
const probar = new URLSearchParams(window.location.search).has('prueba'); // viene a probar las manoplas: primero la prueba, después la cuenta

// MI SML · entrada privada. Es lo ÚNICO que ve quien no está autenticado: ningún dato de cliente y ningún formulario de contraseña propio.
// El acceso lo presenta el proveedor (Auth0 Universal Login): las credenciales se escriben allí, nunca en SML. Este botón solo existe cuando
// el proveedor está configurado (VITE_AUTH0_DOMAIN y VITE_AUTH0_CLIENT_ID). Los fallos se muestran sin detalles técnicos.
export default function MiSMLAuth({ status, onRetry }) {
  const [entrando, setEntrando] = useState(''); // '' · mia · nueva
  const [fallo, setFallo] = useState(false);
  const listo = isAuthConfigured();

  const entrar = async (nueva) => {
    setEntrando(nueva ? 'nueva' : 'mia'); setFallo(false);
    try { await signIn(undefined, { nueva }); } catch { setFallo(true); setEntrando(''); } // si va bien, el navegador sale hacia el acceso del proveedor
  };
  const empezar = <button type="button" className="msml__btn" onClick={() => entrar(true)} disabled={Boolean(entrando)}>{entrando === 'nueva' ? 'Abriendo…' : 'Crear mi cuenta y empezar'}</button>;

  return (
    <section className="msml__gate" aria-labelledby="msml-gate-h">
      <p className="msml__kicker">Striking Motion Lab</p>
      <h1 className="msml__title" id="msml-gate-h">Mi SML</h1>
      <p className="msml__lead">Tu espacio para aprender, entrenar y corregir. Vengas a clase o entrenes desde casa.</p>
      {VISTA_PREVIA && <p className="msml__example"><strong>Vista previa.</strong> Aquí no se puede entrar con cuenta. Míralo por dentro: <a href="?ejemplo">alumno</a> · <a href="?ejemplo=distancia">a distancia</a></p>}

      {status === 'error' && (
        <div className="msml__note" role="alert">
          <p>No hemos podido comprobar tu acceso.</p>
          <button type="button" className="msml__btn msml__btn--ghost" onClick={onRetry}>Reintentar</button>
        </div>
      )}

      {status !== 'error' && listo && <>
        <div className="msml__puerta">
          <h2>Ya tengo cuenta</h2>
          <p>Tus clases, lo que estás corrigiendo y tu curso, donde lo dejaste.</p>
          <button type="button" className="msml__btn msml__btn--ghost" onClick={() => entrar(false)} disabled={Boolean(entrando)}>{entrando === 'mia' ? 'Accediendo…' : 'Acceder'}</button>
        </div>
        <div className="msml__puerta is-distancia">
          <span className="msml__eyebrow">DESDE CERO · SIN VENIR A CLASE</span>
          <h2>Quiero aprender a distancia</h2>
          <p>Cinco semanas, tres días por semana, unos 20 minutos. Sin material.</p>
          <ol className="msml__rondas"><li><b>1</b><span><strong>Aprendes la lección</strong><small>En vídeo y paso a paso, con el error más común.</small></span></li><li><b>2</b><span><strong>La entrenas con las manoplas</strong><small>El entrenador en 3D te canta el combo y tú pegas al aire.</small></span></li><li><b>3</b><span><strong>Te grabas y corriges</strong><small>La web mira tu vídeo y te dice qué cambiar primero. El vídeo no sale de tu móvil.</small></span></li></ol>
          <div className="msml__clase-botones">{!probar && empezar}<Prueba abierta={probar}><p className="msml__probado" role="status"><strong>Ese ha sido tu primer combo.</strong> En la primera semana aprendes a colocarte, a moverte y a pegar el 1-2.</p></Prueba>{probar && empezar}</div>
          <details className="msml__temario"><summary>Ver qué se aprende en las cinco semanas</summary>
            <ol className="msml__rondas">{SEMANAS.map((s, i) => <li key={s.id}><b>{i + 1}</b><span><strong>{s.cambio}</strong><small>{s.alAcabar}</small></span></li>)}<li><b>+</b><span><strong>Codos y combos</strong><small>Los 7 codos del Muay Thai, 5 combos y una rutina de cadera, en 3D.</small></span></li></ol>
          </details>
        </div>
        {fallo && <p className="msml__note" role="alert">No se ha podido iniciar el acceso. Inténtalo de nuevo.</p>}
      </>}

      {status !== 'error' && !listo && <p className="msml__note">El acceso todavía no está activo.</p>}

      <a className="msml__back" href={waLink('Hola, entreno contigo y no puedo entrar en Mi SML.')} target="_blank" rel="noopener noreferrer">¿No puedes entrar? Escríbeme por WhatsApp ↗︎</a>
      <a className="msml__back" href="/">← Volver a Striking Motion Lab</a>
    </section>
  );
}
