// Las fotos 3D de cada lección, apartado por apartado y en el orden en que salen. Cada foto: [nombre, lo que se lee debajo, 'bien' o 'mal'].
// `que` y `para`: una fila debajo de cada párrafo. `cuando` y `antes`: una foto por punto. `anchas`: las de dos personas.
const fila = (f, pie) => ({ f, pie }), anchas = (f, pie) => ({ f, pie, anchas: true });

export const FOTOS = {
  desplazamientos: {
    que: [fila([['bien', 'Separados', 'bien'], ['cruzados', 'Cruzados', 'mal'], ['juntos', 'Juntos', 'mal']]), fila([['guardia', 'Guardia'], ['primero', '1 · Pie de delante'], ['segundo', '2 · El otro pie']], 'Yendo hacia delante. La huella apagada es donde estaba el pie.')],
    para: [anchas([['lejos', 'Lejos: no llegas'], ['llegas', 'Te acercas: llegas', 'bien'], ['note', 'Te alejas: no te dan', 'bien']], 'Tú, a la izquierda.'), anchas([['base', 'Con base', 'bien'], ['sinbase', 'Pies cruzados: sin base', 'mal']])],
    cuando: anchas(['delante', 'atras', 'lado']),
    cuandoNo: fila([['levanta', 'En cada paso, un solo pie apoyado', 'mal'], ['quieto', 'Buena distancia: quieto en guardia', 'bien']]),
    antes: ['cercano', 'mismo', 'corto', 'orejas'],
  },
  guardia: {
    que: [fila([['manos', 'Manos en las orejas'], ['codos', 'Codos en las costillas'], ['piernas', 'Una pierna delante']]), fila([['empieza', 'Sales de la guardia'], ['golpeas', 'Lanzas'], ['vuelves', 'Vuelves a ella', 'bien']])],
    para: [anchas([['cubres', 'Te cubres'], ['mueves', 'Te mueves'], ['pegas', 'Y pegas sin prepararte']], 'Tú, a la izquierda.'), anchas([['atras', 'El peso, atrás'], ['patada', 'Levantas la de delante y paras'], ['frenas', 'Frenas a quien se acerca']])],
    cuando: anchas(['cerca', 'antesdespues', 'moviendo']),
    cuandoNo: anchas([['relaja', 'Lejos: sin tensión, respira'], ['alerta', 'Cerca: guardia en su sitio', 'bien']]),
    antes: ['fuerte', 'peso', 'protege', 'lista'],
  },
  jab: {
    que: [fila([['sale', 'Sale de la guardia'], ['recto', 'Recto, a la barbilla'], ['vuelve', 'Vuelve igual', 'bien']]), anchas([['paso', 'El paso te acerca y le da fuerza']])],
    para: [fila([['corto', 'Jab: camino corto'], ['largo', 'Cross: camino largo']]), anchas([['mide', 'Mides la distancia'], ['detras', 'Y detrás entra el fuerte']], 'Tú, a la izquierda.')],
    cuando: anchas(['primero', 'frena', 'distancia']),
    cuandoNo: anchas([['pegado', 'Tan cerca no puedes estirar', 'mal']]),
    antes: ['alavez', 'pie', 'oreja', 'acaba'],
  },
  cross: {
    que: [fila([['jab', 'Jab: más corto'], ['cross', 'Cross: más largo']]), fila([['pie', '1 · El pie'], ['cadera', '2 · La cadera'], ['brazo', '3 · El brazo']])],
    para: [anchas([['cuerpo', 'Todo el cuerpo detrás']], 'Tú, a la izquierda.'), anchas([['abre', '1 · El jab abre el hueco'], ['entra', '2 · El cross entra']])],
    cuando: anchas(['unodos', 'baja', 'fallo']),
    cuandoNo: anchas([['lejos', 'De primeras y desde lejos: no llega', 'mal']]),
    antes: ['orden', 'talon', 'otra', 'recto'],
  },
  crochet: {
    que: [fila([['curva', 'Curva corta, por el lado'], ['codo', 'Codo doblado']]), fila([['delante', 'Con la de delante'], ['atras', 'Con la de atrás']])],
    para: [anchas([['choca', 'El recto choca con la guardia', 'mal'], ['rodea', 'El crochet la rodea', 'bien']], 'Tú, a la izquierda.'), anchas([['fuerte', 'De cerca llega con todo el giro']])],
    cuando: anchas(['cerca', 'trasrecto', 'lados']),
    cuandoNo: anchas([['lejos', 'De lejos: no llega', 'mal']]),
    antes: ['giro', 'pie', 'corto', 'otra'],
  },
  uppercut: {
    que: [fila([['sube', 'De abajo arriba'], ['codo', 'Codo doblado']]), fila([['dobla', '1 · Doblas las piernas'], ['empuja', '2 · Empujas arriba']])],
    para: [anchas([['hueco', 'Sube por el hueco']], 'Tú, a la izquierda.'), anchas([['agacha', 'Se echa delante: se lo encuentra']])],
    cuando: anchas(['cerca', 'tapa', 'inclina']),
    cuandoNo: anchas([['lejos', 'De lejos: no llega', 'mal']]),
    antes: ['piernas', 'poco', 'pegado', 'otra'],
  },
};
