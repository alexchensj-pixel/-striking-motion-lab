// Las fotos 3D de cada lección, apartado por apartado y en el orden en que salen. Cada foto: [nombre, lo que se lee debajo, 'bien' o 'mal'].
// `que` y `para`: una fila debajo de cada párrafo. `cuando` y `antes`: una foto por punto. `anchas`: las de dos personas.
const fila = (f, pie) => ({ f, pie }), anchas = (f, pie) => ({ f, pie, anchas: true });

export const FOTOS = {
  combinaciones: {
    que: [fila([['uno', '1 · Jab'], ['dos', '2 · Cross'], ['tres', '3 · Crochet']]), fila([['undos', '1-2'], ['undostres', '1-2-3']])],
    para: [anchas([['primero', 'Se ocupa del primero'], ['segundo', 'El siguiente llega por otro sitio']], 'Tú, a la izquierda.'), fila([['giro', 'El giro de uno…'], ['impulso', '…impulsa el siguiente']])],
    cuando: anchas(['llega', 'cubre', 'salir']),
    cuandoNo: anchas([['responden', 'Te responden entre golpes: corta', 'mal'], ['corta', 'Vuelve a la guardia', 'bien']]),
    antes: ['oreja', 'cadera', 'huecos', 'acaba'],
  },
  'juego-de-pies': {
    que: [fila([['entra', '1 · Entras'], ['golpea', '2 · Golpeas'], ['sale', '3 · Sales']]), anchas([['alavez', 'El pie y la mano llegan a la vez']])],
    para: [anchas([['junto', 'A la vez: llega con fuerza', 'bien'], ['sola', 'La mano va sola', 'mal']], 'Tú, a la izquierda.'), anchas([['ciclo', 'Y sales: no te quedas delante']])],
    cuando: anchas(['lejos', 'calienta', 'descoordina']),
    cuandoNo: fila([['nivel1', 'Solo el paso'], ['nivel2', 'Un golpe'], ['nivel3', 'Dos golpes']], 'Cada nivel añade una cosa.'),
    antes: ['pisa', 'delante', 'guardia', 'vista'],
  },
  esquiva: {
    que: [anchas([['pasa', 'El puño pasa de largo']], 'Tú, en negro.'), fila([['rodillas', 'Doblas las rodillas'], ['gira', 'Giras un poco'], ['cabeza', 'La cabeza sale']])],
    para: [fila([['quietos', 'Sin dar un paso', 'bien'], ['libres', 'Las dos manos libres']]), anchas([['responde', 'Tarda en recoger: respondes']])],
    cuando: anchas(['jab', 'cross', 'contesta']),
    cuandoNo: anchas([['crochet', 'Contra un crochet: te lo encuentras', 'mal'], ['rodillazo', 'Con rodillazos: esquiva corto', 'mal']]),
    antes: ['palmo', 'estable', 'manos', 'centro'],
  },
  'media-luna': {
    que: [fila([['u', 'La cabeza dibuja una U']]), fila([['abajo', '1 · Abajo'], ['arriba', '2 · Al otro lado']])],
    para: [anchas([['porencima', 'El golpe pasa por encima']], 'Tú, en negro.'), anchas([['sube', 'Subes y respondes']])],
    cuando: anchas(['crochet', 'cerca', 'despues']),
    cuandoNo: anchas([['recto', 'Contra un recto: llega antes', 'mal'], ['rodillazo', 'Con rodillazos: cuidado', 'mal']]),
    antes: ['rodillas', 'lado', 'peso', 'manos'],
  },
  'pegar-y-esquivar': {
    que: [fila([['ultimo', '1 · Último golpe'], ['esquivas', '2 · Esquivas']]), fila([['derecha', 'Acabas con la derecha'], ['izquierda', 'Acabas con la izquierda']])],
    para: [anchas([['pasa', 'Su respuesta pasa de largo']], 'Tú, en negro.'), anchas([['vuelve', 'Y vuelves a pegar']])],
    cuando: anchas(['combo', 'contesta', 'sinpaso']),
    cuandoNo: anchas([['fuera', 'Fuera de su alcance: no hace falta', 'bien'], ['curvos', 'Si contesta en curvo: media luna']]),
    antes: ['golpe', 'lado', 'orejas', 'pies'],
  },
  'esquivar-y-responder': {
    que: [anchas([['esquiva', '1 · Esquiva lateral'], ['upper', '2 · Uppercut'], ['luna', '1 · Media luna'], ['gancho', '2 · Crochet']], 'Tú, en negro.'), fila([['subiendo', 'El golpe sale mientras subes']])],
    para: [anchas([['hueco', 'Su cara se queda sin esa mano']]), fila([['carga', 'Cargas la pierna'], ['sale', 'Y de ahí sale el golpe']])],
    cuando: anchas(['recto', 'curvo', 'ataca']),
    cuandoNo: anchas([['desequilibrio', 'Sin equilibrio: no respondas', 'mal'], ['guardia', 'Vuelve a la guardia', 'bien']]),
    antes: ['lado', 'mientras', 'pierna', 'otra'],
  },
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
