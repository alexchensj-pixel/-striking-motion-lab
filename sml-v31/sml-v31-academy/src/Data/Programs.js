// Variables del Slot. El precio NO es una variable: se resuelve después, como consecuencia.

export const variables = [
  {
    // Opciones tomadas de la FAQ «¿Tengo que competir?»: «técnica y bienestar sin ninguna intención de competir».
    id: 'objetivo', label: 'Objetivo',
    options: [
      { id: 'tecnica', label: 'Técnica' },
      { id: 'bienestar', label: 'Bienestar' },
      { id: 'competir', label: 'Competir' },
    ],
  },
  {
    id: 'frecuencia', label: 'Frecuencia', question: '¿Cuánto entrenamiento puedes mantener de verdad?',
    options: [
      { id: '1-dia', label: '1 día' },
      { id: '2-dias', label: '2 días' },
      { id: '3-dias', label: '3 días' },
      { id: 'variable', label: 'Variable' },
    ],
  },
  {
    id: 'formato', label: 'Formato',
    options: [
      { id: '1-1', label: '1:1' },
      { id: 'duo', label: 'Parejas' },
      { id: 'grupo', label: 'Grupo reducido' },
      { id: 'hibrido', label: 'Híbrido' },
    ],
  },
  // «Personas» se elimina: sin fuente real y ya lo implica el formato (1:1, Parejas, Grupo reducido).
  {
    id: 'ubicacion', label: 'Ubicación',
    options: [{ id: 'domicilio', label: 'A domicilio en Madrid' }], // FAQ: «¿Entrenáis a domicilio en toda Madrid? Sí, con todo el material incluido».
  },
];

// "Híbrido" no es un plan: es una combinación de estas modalidades.
export const hybridBase = variables.find((v) => v.id === 'formato').options.filter((o) => o.id !== 'hibrido');

// Planes y precios EXISTENTES (web anterior, sección «Entrenamiento»). No se inventa nada.
//  tipo 'formato' → sesión suelta por modalidad (el id coincide con la opción de la variable «formato»).
//  tipo 'mensual' → plan mensual por frecuencia semanal (sesionesSemana).
export const existingPlans = [
  {
    id: '1-1', tipo: 'formato', nombre: '1:1', precio: 35, unidad: '€ / sesión suelta',
    texto: 'Una sesión individual para conocer tu nivel, trabajar la técnica y descubrir qué necesitas mejorar.',
  },
  {
    // Ya no se ofrece en la web (31-12-2026): solo hay demanda de 1:1 y de grupo. Se queda por las reservas para dos ya hechas.
    id: 'duo', tipo: 'formato', nombre: 'Parejas', precio: 20, unidad: '€ / persona / sesión',
    texto: 'Mismo formato personalizado, entrenando junto a otra persona — pareja, amigo o familiar.',
  },
  {
    id: 'grupo', tipo: 'formato', nombre: 'Grupo reducido', precio: 15, unidad: '€ / sesión', desde: 'desde 55€/mes',
    alMes: [55, 95], // con 1 y con 2 días por semana
    texto: 'Entrenamiento en grupos pequeños, máximo 4 personas, con más interacción sin perder la corrección individual. Si hay demanda en tu zona, podemos crear un grupo ahí.',
  },
  {
    id: 'arsenal', tipo: 'mensual', nombre: 'Arsenal', sesionesSemana: 1, precio: 110, unidad: '€ / mes',
    lema: 'Construye tus herramientas de combate.',
    enfasis: [['Técnica', 70], ['Personalización', 35], ['Estrategia', 20]],
    incluye: ['Evaluación técnica inicial', 'Análisis técnico en vídeo', 'Entrenamientos enfocados en técnica y condición física', 'Comba de entrenamiento de boxeo'],
    objetivo: 'Mejorar tu técnica y dar un paso firme.',
  },
  {
    id: 'striker', tipo: 'mensual', nombre: 'Striker', sesionesSemana: 2, precio: 200, unidad: '€ / mes',
    lema: 'Desarrolla tu capacidad como peleador.',
    enfasis: [['Técnica', 80], ['Personalización', 75], ['Estrategia', 50]],
    incluye: ['Base Arsenal', 'Plan de entrenamiento personalizado', 'Biblioteca de ejercicios personalizada', 'Trabajo específico según objetivos', 'Comba de entrenamiento de boxeo'],
    objetivo: 'Más estructura, foco y resultados para el siguiente paso.',
  },
  {
    id: 'fight-iq', tipo: 'mensual', nombre: 'Fight IQ', sesionesSemana: 3, precio: 285, unidad: '€ / mes',
    lema: 'Aprende a leer y dominar el combate.',
    enfasis: [['Técnica', 90], ['Personalización', 90], ['Estrategia', 95]],
    incluye: ['Base Striker', 'Preparación específica para combate', 'Trabajo de estrategia y táctica', 'Desarrollo de estilo de pelea', 'Sparring supervisado con peleador', 'Comba de entrenamiento de boxeo'],
    objetivo: 'Para quien quiere ir más allá de mejorar: entender el combate y prepararse con criterio. Compromiso, disciplina y resultados.',
  },
];

// Kit opcional (no se suma automáticamente; se decide al reservar). Único sitio donde se cambia su precio.
export const kitInicio = { nombre: 'Kit de Inicio', precio: 65, contenido: 'Guantes + vendas + protector bucal' };

// Packs: el kit, una comba y la primera sesión. Precio y contenido, los que anuncia el entrenador en Instagram (27-12-2026).
// `formato`: la sesión que llevan (su id en existingPlans). `ademas`: lo que suman al kit, con su detalle.
const EN_CASA = [['Rutinas para entrenar en casa', 'ejercicios, repeticiones y rounds'], ['Tu curso en Mi SML', 'cursos y guías, paso a paso']];
export const packs = [
  {
    id: 'starter', nombre: 'Starter', precio: 79, formato: 'grupo', sesion: 'En grupo',
    ademas: [['Comba'], ['1 sesión de iniciación en grupo', 'boxeo, Muay Thai y K1, también desde cero'], ...EN_CASA],
  },
  {
    id: 'private', nombre: 'Private', precio: 99, formato: '1-1', sesion: 'Individual',
    ademas: [['Comba'], ['1 sesión privada 1:1', 'adaptada a tu nivel, también desde cero'], ['Corrección técnica y análisis'], ...EN_CASA],
  },
];

// Utilidad de lectura de `variables`; hoy no la llama ningún componente (Data/Slot.js construye sus etiquetas con LABELS).
export function labelFor(variableId, optionId) {
  const v = variables.find((x) => x.id === variableId);
  return v?.options.find((o) => o.id === optionId)?.label ?? null;
}
