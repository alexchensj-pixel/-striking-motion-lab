import { Cabecera, ClientView } from './MiSMLDashboard.jsx';

// La zona del alumno con datos inventados, para verla sin cuenta. Solo existe en las vistas previas (ver MiSML.jsx).
const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lunes = -((new Date().getDay() + 6) % 7);

const NUEVO = { nombre: 'Noa Ejemplo', plan: {}, pago: {}, clases: { contratadas: 0, realizadas: 0, restantes: 0 }, sessionReports: [], rutinas: [], movementAnalysis: [] };
const CON_CLASES = {
  nombre: 'Noa Ejemplo',
  plan: { tipo: 'Bono de 8 clases', frecuencia: '2 por semana', precio: null },
  pago: { estado: 'Pagado', importePendiente: 0 },
  clases: { contratadas: 8, realizadas: 5, restantes: 3 },
  sessionReports: [
    { id: 'e1', fecha: dia(-2), disciplina: 'Muay Thai', duracionMinutos: 60, tecnicas: 'Low kick, jab', contenido: 'Jab con pasito y salida en diagonal para el low kick.', puntosFuertes: 'Ya sales en diagonal antes de patear, sin que te lo diga.', correcciones: 'Al patear, la mano de delante se cae y la cara queda descubierta.', siguienteObjetivo: 'Low kick con las dos manos arriba hasta el final.' },
    { id: 'e2', fecha: dia(-6), disciplina: 'Muay Thai', duracionMinutos: 60, tecnicas: 'Jab, cross', contenido: 'El 1-2 con entrada y salida.', puntosFuertes: 'El pie de atrás gira en casi todos los cross.', correcciones: 'La mano del jab vuelve baja.', siguienteObjetivo: 'Que la mano vuelva a la cara después de cada golpe.' },
    { id: 'e3', fecha: dia(-9), disciplina: 'Muay Thai', duracionMinutos: 60, tecnicas: 'Guardia, desplazamientos, jab', contenido: 'La guardia en movimiento y el primer jab.', puntosFuertes: 'Te mueves sin cruzar los pies.', correcciones: 'Al dar el jab te inclinas hacia delante.', siguienteObjetivo: 'Llegar con el paso, no con la cabeza.' },
  ],
  rutinas: [{ id: 'er1', titulo: 'Jab, low kick y manos arriba', objetivo: 'Que el low kick salga sin bajar las manos.', nivel: 'Inicial', sesionesPorSemana: 2, semanaInicio: dia(lunes), semanaFin: dia(lunes + 6), contenido: 'Día 1\n- 3 minutos de desplazamientos en guardia\n- 3 rondas de 2 minutos: paso, jab y un paso atrás\n- 3 rondas de 2 minutos: low kick despacio, sin bajar las manos\n\nDía 2\n- 3 minutos de sombra suave\n- 3 rondas de 2 minutos: jab y cross\n- 4 series de 8 low kicks por lado\n\nNotas\nDescansa 1 minuto entre rondas. Si algo te duele, para y dímelo.' }],
  movementAnalysis: [{ id: 'ea1', 'Fecha evaluación': dia(-9), Disciplina: 'Muay Thai', 'Texto cliente — Observación': 'Al dar el jab te inclinas para llegar.', 'Texto cliente — Por qué importa': 'Pierdes la base y tardas más en volver a la guardia.', 'Texto cliente — Qué trabajamos': 'Entrar con el pasito corto y dejar la cabeza donde está.', 'Texto cliente — Evolución': 'En sombra ya te sale. Con manoplas, todavía no siempre.', 'Texto cliente — Siguiente objetivo': 'Que te salga también con manoplas.' }],
};
const CHARLA = [
  { role: 'user', at: 'ejemplo-1', text: 'Hoy tengo 20 minutos y no tengo saco. ¿Qué hago?' },
  { role: 'assistant', at: 'ejemplo-2', text: 'Con 20 minutos y sin material te da para el **low kick** en sombra y un poco de jab.\n\n## EJERCICIO: Jab con pasito\n**DOSIS:** 3 rondas de 2 minutos, 1 de descanso\n- El pasito y la mano salen a la vez.\n- La otra mano no se mueve de la mejilla.\n\n## EJERCICIO: Low kick en diagonal\n**DOSIS:** 3 series de 8 por lado\n1. Sal en diagonal con el pie de delante.\n2. Patea sin bajar las manos.\n3. Vuelve a la guardia antes de repetir.\n\n## Al terminar\nEstira un poco y cuéntame cómo te ha ido.' },
];

export default function Ejemplo({ nuevo }) {
  return <section className="msml__panel msml__dashboard" aria-label="Mi SML">
    <p className="msml__example"><strong>Ejemplo con datos inventados.</strong> <a href={nuevo ? '?ejemplo' : '?ejemplo=nuevo'}>{nuevo ? 'Ver a alguien con clases' : 'Ver a alguien que acaba de llegar'}</a></p>
    <Cabecera titulo="Tu progreso" subtitulo="Tu entrenamiento. Tu evolución. Tu sistema." alSalir={() => window.location.assign('/mi-sml')} />
    <ClientView client={nuevo ? NUEVO : CON_CLASES} ejemplo={nuevo ? [] : CHARLA} />
  </section>;
}
