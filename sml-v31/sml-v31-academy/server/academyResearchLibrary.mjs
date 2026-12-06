const STUDIES = [
  {
    id: 'gavagan-sayers-2017-roundhouse',
    title: 'A biomechanical analysis of the roundhouse kicking technique of expert practitioners: Muay Thai, Karate, and Taekwondo',
    authors: 'Gavagan CG, Sayers MGL', year: 2017, journal: 'PLOS ONE', doi: '10.1371/journal.pone.0182645',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28841670/',
    tags: ['biomecanica','roundhouse','low kick','patada circular','muay thai','karate','taekwondo','cadera','pelvis','velocidad'],
    finding: 'Estudio comparativo con 8 practicantes expertos por disciplina y captura 3D. Describe diferencias cinemáticas entre estilos; la velocidad lineal del pie al impacto se correlacionó moderadamente con la fuerza relativa de impacto. En el grupo Muay Thai se observó menor tiempo de ejecución que en taekwondo en las condiciones estudiadas.',
    limits: 'Muestra pequeña de expertos y tarea de patada máxima a un objetivo concreto. No establece una técnica universal ni una receta para principiantes o todas las variantes de low kick.'
  },
  {
    id: 'diniz-2021-roundhouse-kinematic',
    title: 'Kinematic Comparison of the Roundhouse Kick Between Taekwondo, Karate, and Muaythai',
    authors: 'Diniz R et al.', year: 2021, journal: 'Journal of Strength and Conditioning Research',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29952865/',
    tags: ['biomecanica','roundhouse','patada circular','muaythai','taekwondo','karate','distancia','cadera','cinematica'],
    finding: 'Comparó 47 atletas y encontró diferencias entre disciplinas en distancia autoseleccionada y variables de velocidad de pie y cadera durante la roundhouse.',
    limits: 'Comparación transversal en condiciones de prueba; no demuestra que una variable aislada cause mejor rendimiento ni define la ejecución correcta para todas las situaciones tácticas.'
  },
  {
    id: 'favre-bulle-2024-attentional-focus',
    title: 'The effectiveness of different attentional foci on the acquisition of sport-specific motor skills in healthy adults: systematic review and network meta-analysis',
    authors: 'Favre-Bulle et al.', year: 2024, journal: 'Frontiers in Sports and Active Living',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39119107/',
    tags: ['aprendizaje motor','feedback','atencion','foco externo','correccion','retencion','transferencia','pedagogia'],
    finding: 'Revisión con network meta-analysis de 12 estudios. El foco externo mostró ventajas en la fase posterior a la adquisición; un foco holístico mostró resultados prometedores para retención y transferencia.',
    limits: 'Evidencia procedente de tareas deportivas variadas, no específicamente de Muay Thai. Los autores señalan incertidumbre y limitaciones en algunos análisis.'
  },
  {
    id: 'chua-2021-external-focus',
    title: 'Superiority of external attentional focus for motor performance and learning: Systematic reviews and meta-analyses',
    authors: 'Chua et al.', year: 2021,
    url: 'https://pubmed.ncbi.nlm.nih.gov/34843301/',
    tags: ['aprendizaje motor','feedback','foco externo','atencion','retencion','transferencia','coaching'],
    finding: 'Meta-análisis de 73 estudios de rendimiento y 40 estudios de aprendizaje: el foco externo superó al interno en medidas de rendimiento, retención y transferencia.',
    limits: 'No significa que toda consigna interna sea incorrecta ni que el efecto sea idéntico en cada técnica o deportista.'
  },
  {
    id: 'core-strength-striking-2025',
    title: 'Effects of core strength training on the technical skill performance of striking combat sport players: a systematic review',
    authors: 'Systematic review', year: 2025,
    url: 'https://pubmed.ncbi.nlm.nih.gov/40755806/',
    tags: ['fuerza','core','preparacion fisica','potencia','golpeo','muay thai','boxeo','estabilidad'],
    finding: 'La revisión incluyó 8 estudios de 826 identificados y reportó mejoras en algunas medidas de frecuencia, fuerza de impacto o velocidad en disciplinas de golpeo tras intervenciones de fuerza del tronco.',
    limits: 'Pocos estudios cumplieron criterios; las intervenciones y deportes fueron heterogéneos. No permite prescribir una rutina única ni afirmar que cualquier ejercicio de core mejore automáticamente la técnica.'
  },
  {
    id: 'combat-sport-injury-2017',
    title: 'A systematic review of prospective epidemiological research into injury and illness in Olympic combat sport',
    authors: 'Systematic review', year: 2017,
    url: 'https://pubmed.ncbi.nlm.nih.gov/28954799/',
    tags: ['lesiones','prevencion','carga','boxeo','seguridad','epidemiologia'],
    finding: 'Revisión de nueve estudios prospectivos; describe patrones de zonas lesionadas por disciplina y destaca problemas de heterogeneidad en la recogida de datos.',
    limits: 'Los datos no permiten comparar directamente incidencia o gravedad entre todos los deportes; no es una guía clínica ni sustituye evaluación individual.'
  }
  ,{
    id: 'boxing-punch-performance-review-2026',
    title: 'Punching performance, physiological responses and lower-limb neuromuscular characteristics in boxing: A systematic review',
    authors: 'Penna G, Jelaska I, Altavilla G', year: 2026, journal: 'Journal of Human Sport and Exercise', doi: '10.55860/9304ke09',
    url: 'https://www.jhse.es/index.php/jhse/article/view/components-boxing-performance',
    tags: ['boxeo','golpeo','punch','punching','jab','cross','directo','puños','biomecanica','rendimiento','fisiologia','pierna','neuromuscular','fuerza'],
    finding: 'La revisión sintetiza 46 estudios sobre rendimiento de golpeo, respuestas fisiológicas y características neuromusculares del tren inferior. El golpeo es el ámbito más estudiado; las respuestas fisiológicas incluyen frecuencia cardiaca, consumo de oxígeno, lactato y esfuerzo percibido.',
    limits: 'Los autores describen alta heterogeneidad metodológica y evidencia fragmentada; el tren inferior está menos estudiado. No permite convertir una variable aislada en una receta universal de técnica o preparación.'
  },
  {
    id: 'amateur-boxing-injury-meta-2022',
    title: 'Epidemiology of injuries in amateur boxing: A systematic review and meta-analysis',
    authors: 'Systematic review and meta-analysis', year: 2022,
    url: 'https://pubmed.ncbi.nlm.nih.gov/36195527/',
    tags: ['boxeo','lesiones','amateur','prevencion','epidemiologia','carga','entrenamiento','competicion'],
    finding: 'Incluyó 17 estudios. Estimó tasas agrupadas de lesión diferenciando exposición en competición y horas de entrenamiento; cabeza/cuello fueron regiones frecuentes en competición y miembro superior en entrenamiento.',
    limits: 'Las estimaciones dependen de definiciones, muestras y medidas de exposición de los estudios incluidos. No predicen el riesgo individual ni identifican por sí solas la causa de una lesión.'
  },
  {
    id: 'boxing-injury-meta-2023',
    title: 'Incidence Rates and Pathology Types of Boxing-Specific Injuries: A Systematic Review and Meta-analysis of Epidemiology Studies in the 21st Century',
    authors: 'Systematic review and meta-analysis', year: 2023,
    url: 'https://pubmed.ncbi.nlm.nih.gov/37025124/',
    doi: '10.1177/23259671221127669',
    tags: ['boxeo','lesiones','conmocion','traumatismo','prevencion','epidemiologia','profesional','amateur'],
    finding: 'Revisión de 14 estudios. La contusión de tejidos blandos fue la categoría más frecuente en el conjunto analizado; la revisión observó diferencias entre boxeo profesional y amateur y reclamó mejores medidas de exposición.',
    limits: 'La mayoría de estudios tenían calidad moderada y los resultados dependen del contexto y definición de lesión. Las frecuencias agrupadas no son probabilidades personales ni sustituyen protocolos médicos.'
  }
];

const normalizeResearch = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function retrieveResearchEvidence(query, limit = 3) {
  const q = normalizeResearch(query);
  const terms = [...new Set(q.split(/[^a-z0-9]+/).filter(w => w.length > 2))];
  const ranked = STUDIES.map(study => {
    const haystack = normalizeResearch([study.title, ...study.tags, study.finding].join(' '));
    const title = normalizeResearch(study.title);
    const tags = normalizeResearch(study.tags.join(' '));
    const score = terms.reduce((n, term) => n + (title.includes(term) ? 4 : tags.includes(term) ? 2 : haystack.includes(term) ? 1 : 0), 0);
    return { study, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0, Math.max(1, Math.min(4, limit)));
  if (!ranked.length) return '';
  return ranked.map(({study}) => [
    `ESTUDIO: ${study.title} (${study.year})`,
    `Autores: ${study.authors}; publicación: ${study.journal || 'ver registro bibliográfico'}`,
    `Referencia: ${study.url}${study.doi ? ` | DOI: ${study.doi}` : ''}`,
    `Hallazgo resumido: ${study.finding}`,
    `Límites de aplicación: ${study.limits}`,
    'Estado: fuente científica catalogada; interpretación aplicada pendiente de validación del entrenador.'
  ].join('\n')).join('\n\n');
}
