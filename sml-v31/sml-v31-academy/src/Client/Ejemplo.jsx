import Distancia from './Distancia.jsx';
import { Cabecera, ClientView } from './MiSMLDashboard.jsx';

// La zona del alumno con datos inventados, para verla sin cuenta: subir un vídeo y entrenar funciona de verdad, pero no se guarda nada. Solo existe en las vistas previas (ver MiSML.jsx).
const hace = (dias) => new Date(Date.now() - dias * 864e5).toISOString();
const SIN_NADA = { sessionReports: [], rutinas: [], movementAnalysis: [] };
const NUEVO = { ...SIN_NADA, nombre: 'Noa Ejemplo', plan: {}, pago: {}, clases: { contratadas: 0, realizadas: 0, restantes: 0 } };
const CON_CLASES = {
  ...SIN_NADA, nombre: 'Noa Ejemplo', manuales: true,
  plan: { tipo: 'Bono de 8 clases', frecuencia: '2 por semana', precio: null },
  pago: { estado: 'Pagado', importePendiente: 0 },
  clases: { contratadas: 8, realizadas: 5, restantes: 3 },
  entreno: {
    clases: [
      { fecha: hace(2), dura: 48, visto: 97, ven: ['manos', 'cuerpo', 'pies'], primero: 'esquivar', veces: { esquivar: 3 } },
      { fecha: hace(6), dura: 40, visto: 95, ven: ['manos', 'cuerpo'], primero: 'esquivar', veces: { esquivar: 5 } },
      { fecha: hace(9), dura: 36, visto: 92, ven: ['manos', 'cuerpo', 'pies'], primero: 'guardia', veces: { guardia: 6, esquivar: 6 } },
    ],
    combos: { '1c': { veces: 6, fecha: hace(7) }, '1d': { veces: 5, fecha: hace(5) }, '3a': { veces: 2, fecha: hace(1) } }, va: '3a', sesiones: 3, ultima: hace(1),
  },
};
const CHARLA = [
  { role: 'user', at: 'ejemplo-1', text: 'Hoy tengo 20 minutos y no tengo saco. ¿Qué hago?' },
  { role: 'assistant', at: 'ejemplo-2', text: 'Con 20 minutos y sin material te da para el **low kick** en sombra y un poco de jab.\n\n## EJERCICIO: Jab con pasito\n**DOSIS:** 3 rondas de 2 minutos, 1 de descanso\n- El pasito y la mano salen a la vez.\n- La otra mano no se mueve de la oreja.\n\n## EJERCICIO: Low kick en diagonal\n**DOSIS:** 3 series de 8 por lado\n1. Sal en diagonal con el pie de delante.\n2. Patea sin bajar las manos.\n3. Vuelve a la guardia antes de repetir.\n\n## Al terminar\nEstira un poco y cuéntame cómo te ha ido.' },
];

const SIN_FICHA = { distancia: true }, COMPRADOR = { aDistancia: true, manuales: true };
const CUALES = [['', 'Alumno con clases'], ['nuevo', 'Alumno que acaba de llegar'], ['distancia', 'A distancia, cuenta gratis'], ['comprador', 'A distancia, Mi SML comprado']];
export default function Ejemplo({ cual }) {
  const nuevo = cual === 'nuevo', comprador = cual === 'comprador', lejos = comprador || cual === 'distancia';
  return <section className="msml__panel msml__dashboard" aria-label="Mi SML">
    <p className="msml__example"><strong>{lejos ? 'Ejemplo para probarlo entero.' : 'Ejemplo con datos inventados.'}</strong> {lejos && 'Lo que hagas se queda en este dispositivo. '}{CUALES.filter(([c]) => c !== cual).map(([c, texto], i) => <span key={c}>{i > 0 && ' · '}<a href={c ? `?ejemplo=${c}` : '?ejemplo'}>{texto}</a></span>)}</p>
    <Cabecera titulo="Tu progreso" subtitulo={lejos ? 'Aprende. Entrena. Corrige. Desde donde estés.' : 'Tu entrenamiento. Tu evolución. Tu sistema.'} alSalir={() => window.location.assign('/mi-sml')} />
    {lejos ? <Distancia client={comprador ? COMPRADOR : SIN_FICHA} ejemplo /> : <ClientView client={nuevo ? NUEVO : CON_CLASES} ejemplo={nuevo ? [] : CHARLA} />}
  </section>;
}
