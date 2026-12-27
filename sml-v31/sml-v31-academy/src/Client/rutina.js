// La rutina llega como texto libre (de la IA, revisada por el entrenador, o escrita a mano). Aquí se parte en días y en cosas que se pueden marcar.
const DIA = /^(d[ií]a|sesi[oó]n|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b/i;
const NOTA = /^(notas?|importante|recomendaci[oó]n(es)?|criterios?|consejos?|recuerda|recordatorios?|seguridad|cu[aá]ndo parar|observaciones)\b/i;
const VINETA = /^([-*•+–]|\d{1,2}[.)])\s+/;
const limpio = (linea) => linea.replace(/^#{1,6}\s*/, '').replace(/^\*\*(.+?)\*\*:?$/, '$1').replace(/[:：]\s*$/, '').trim();

// → [{ titulo, nota, lineas: [{ texto, tipo: 'hacer' | 'rotulo' | 'texto' }] }]
export function partesDe(texto) {
  const partes = []; let parte = null;
  const abre = (titulo, nota = false) => { parte = { titulo, nota, lineas: [] }; partes.push(parte); };
  for (const cruda of String(texto || '').split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea || /^([-*_])\1{2,}$/.test(linea)) continue;
    const vineta = VINETA.test(linea) && !/^\*\*/.test(linea);
    const sinMarcas = linea.replace(VINETA, vineta ? '' : '$&').replace(/^#{1,6}\s*/, '').replace(/\*\*/g, '').trim();
    if (!vineta && (DIA.test(sinMarcas) || NOTA.test(sinMarcas))) {
      const [, nombre, resto = ''] = /^([^:]*):?\s*(.*)$/.exec(sinMarcas);
      const largo = resto.length > 60 || nombre.length > 90; // «Día 1: cinco minutos de comba, tres rondas de…»: el título es solo «Día 1»
      abre(largo || !resto ? limpio(nombre) : `${limpio(nombre)}: ${limpio(resto)}`, NOTA.test(sinMarcas));
      if (largo && resto) parte.lineas.push({ texto: resto, tipo: 'texto' });
      continue;
    }
    if (!parte) abre('');
    const rotulo = !vineta && (/^#{1,6}\s/.test(linea) || /^\*\*[^*]+\*\*:?$/.test(linea) || (/:$/.test(linea) && linea.length < 60));
    parte.lineas.push({ texto: rotulo ? limpio(linea) : linea.replace(VINETA, vineta ? '' : '$&'), tipo: rotulo ? 'rotulo' : vineta ? 'hacer' : 'texto' });
  }
  // Un día sin guiones: cada línea es algo que hacer. En las notas no se marca nada.
  for (const p of partes) {
    if (p.nota) p.lineas.forEach((l) => { if (l.tipo === 'hacer') l.tipo = 'texto'; });
    else if (!p.lineas.some((l) => l.tipo === 'hacer')) p.lineas.forEach((l) => { if (l.tipo === 'texto') l.tipo = 'hacer'; });
  }
  return partes.filter((p) => p.lineas.length || p.titulo);
}

const aDia = (fecha) => new Date(`${String(fecha).slice(0, 10)}T12:00:00`);
export const fechaLarga = (fecha, hoy = new Date()) => {
  const d = aDia(fecha); if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', ...(d.getFullYear() !== hoy.getFullYear() && { year: 'numeric' }) });
};
// «Esta semana», «Tu próxima semana» o, si ya pasó, «Tu última rutina»; y sus fechas.
export const cuando = ({ semanaInicio, semanaFin }, hoy = new Date()) => {
  const de = semanaInicio && aDia(semanaInicio), a = semanaFin && aDia(semanaFin);
  if (!de || Number.isNaN(de.getTime())) return { titulo: 'Tu rutina', fechas: '' };
  const fin = a && !Number.isNaN(a.getTime()) ? a : new Date(de.getTime() + 6 * 864e5);
  const dia = (d) => d.getFullYear() * 1e4 + d.getMonth() * 100 + d.getDate();
  const titulo = dia(hoy) < dia(de) ? 'Tu próxima semana' : dia(hoy) > dia(fin) ? 'Tu última rutina' : 'Esta semana';
  const mismoMes = de.getMonth() === fin.getMonth();
  return { titulo, fechas: `Del ${mismoMes ? de.getDate() : de.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} al ${fin.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}` };
};
