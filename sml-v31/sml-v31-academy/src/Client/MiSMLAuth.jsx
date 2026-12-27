import { useState } from 'react';
import { waLink } from '../Data/Content.js';
import { isAuthConfigured, signIn } from './clientApi.js';

// MI SML · entrada privada. Es lo ÚNICO que ve quien no está autenticado: ningún dato de cliente y ningún formulario de contraseña propio.
// El acceso lo presenta el proveedor (Auth0 Universal Login): las credenciales se escriben allí, nunca en SML. Este botón solo existe cuando
// el proveedor está configurado (VITE_AUTH0_DOMAIN y VITE_AUTH0_CLIENT_ID). Los fallos se muestran sin detalles técnicos.
export default function MiSMLAuth({ status, onRetry }) {
  const [entrando, setEntrando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const listo = isAuthConfigured();

  const entrar = async () => {
    setEntrando(true); setFallo(false);
    try { await signIn(); } catch { setFallo(true); setEntrando(false); } // si va bien, el navegador sale hacia el acceso del proveedor
  };

  return <main className="ms-puerta">
    <h1>Mi SML</h1>
    <p className="ms-entrada">Lo que trabajamos en clase, en tu móvil. Para que entre una clase y otra sepas qué practicar.</p>
    <ul><li>Qué corregir y tu siguiente objetivo.</li><li>Tu rutina para casa.</li><li>Las técnicas en 3D, paso a paso.</li></ul>

    {status === 'error' ? <div role="alert"><p>No hemos podido comprobar tu acceso.</p><button type="button" className="ac-enlace" onClick={onRetry}>Probar otra vez</button></div>
      : listo ? <button type="button" className="ac-boton" onClick={entrar} disabled={entrando}>{entrando ? 'Abriendo…' : 'Entrar'}</button>
        : <p>El acceso de clientes todavía no está activo.</p>}
    {fallo && <p role="alert">No se ha podido abrir el acceso. Inténtalo de nuevo.</p>}
    <p>¿Entrenas conmigo y no puedes entrar? <a className="ac-enlace" href={waLink('Hola, entreno contigo y no puedo entrar en Mi SML.')} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp</a></p>
  </main>;
}
