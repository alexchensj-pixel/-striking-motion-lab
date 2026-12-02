// MI SML Academy · taxonomía común. Fuente única de valores permitidos para biblioteca, currículo, evaluaciones y generador.
export const SPORTS = ['boxeo', 'muay-thai', 'k1'];
export const SPORT_NAMES = { boxeo: 'Boxeo', 'muay-thai': 'Muay Thai', k1: 'Kickboxing / K1' };
export const LEVELS = ['inicial', 'intermedio', 'avanzado'];
export const LEVEL_NAMES = { inicial: 'Inicial', intermedio: 'Intermedio', avanzado: 'Avanzado' };
export const MATERIALS = ['ninguno', 'saco', 'manoplas', 'paos', 'companero'];
export const MATERIAL_NAMES = { ninguno: 'Sin material', saco: 'Saco', manoplas: 'Manoplas', paos: 'Paos', companero: 'Compañero' };
export const GOALS = ['tecnica', 'potencia', 'velocidad', 'resistencia', 'coordinacion'];
export const GOAL_NAMES = { tecnica: 'Técnica', potencia: 'Potencia', velocidad: 'Velocidad', resistencia: 'Resistencia', coordinacion: 'Coordinación' };
export const CATEGORIES = ['sombra', 'saco', 'manoplas', 'paos', 'companero', 'fisica'];
export const CATEGORY_NAMES = { sombra: 'Sombra', saco: 'Saco', manoplas: 'Manoplas', paos: 'Paos', companero: 'Trabajo con compañero', fisica: 'Preparación física' };
export const PHASES = ['calentamiento', 'tecnica', 'round', 'fisica', 'vuelta-calma'];
export const KINDS = ['ejercicio', 'round', 'sesion'];
export const SUPERVISION = ['ninguna', 'recomendada', 'obligatoria'];
export const KNOWLEDGE_TOPICS = ['teoria', 'tecnica', 'biomecanica', 'tactica', 'fisica', 'ciencia', 'seguridad', 'psicologia'];

export const levelIndex = (level) => LEVELS.indexOf(level);
// Equivalencias con el perfil que ya usa el coach ('Principiante', 'Muay Thai'…).
export const fromProfileLevel = (value) => ({ principiante: 'inicial', inicial: 'inicial', intermedio: 'intermedio', avanzado: 'avanzado' })[String(value || '').trim().toLowerCase()] || 'inicial';
export const fromProfileSport = (value) => ({ boxeo: 'boxeo', 'muay thai': 'muay-thai', 'muay-thai': 'muay-thai', k1: 'k1', kickboxing: 'k1', 'kickboxing / k1': 'k1' })[String(value || '').trim().toLowerCase()] || 'muay-thai';
