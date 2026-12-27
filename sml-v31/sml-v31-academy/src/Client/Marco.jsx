import '../Academy/academia.css';
import './alumno.css';

// El marco de la zona privada: la misma barra, letra y botones que la Academy.
export default function Marco({ alSalir, salir = 'Salir', children }) {
  return <div className="ac ms">
    <header className="ac-barra">
      <a className="ac-marca-sml" href="/"><strong>S<i>/</i>ML</strong><span>Mi SML</span><span className="ac-oculto">, ir al inicio de Striking Motion Lab</span></a>
      <nav aria-label="Mi SML"><a href="/academia">El curso</a>{alSalir && <button type="button" onClick={alSalir}>{salir}</button>}</nav>
    </header>
    {children}
    <footer className="ac-pie"><a href="/">Striking Motion Lab</a><a href="/privacidad">Privacidad</a><a href="/aviso-legal">Aviso legal</a></footer>
  </div>;
}
