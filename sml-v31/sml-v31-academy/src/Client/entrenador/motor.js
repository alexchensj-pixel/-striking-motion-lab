// EL MOTOR DEL ENTRENADOR: qué repetición toca, cuándo la canta y cuándo la hace. No dibuja: dice cómo está él en cada instante y avisa de lo que cambia.
import { combo, llevaEscudo, PIEZA } from './combos.js';
import { mezcla, postura, QUIETO, QUIETO_E, repeticion, suave } from './guion.js';
import { ladoDelToque, pasosDe } from './sesion.js';
import { canta, tarda } from './voz.js';

export const ETAPAS = ['Por piezas', 'Seguido', 'Más rápido', 'Sin avisar'];
const ETAPA = { piezas: 0, suave: 1, seguido: 1, rapido: 2, sorpresa: 3 }, RITMO = { suave: 1.25, seguido: 1.05, rapido: 0.82, sorpresa: 1.12 };
export const NOMBRE = { 1: 'Jab', 2: 'Cross', 3: 'Crochet', up: 'Uppercut', upi: 'Uppercut', crd: 'Crochet', teep: 'Teep', low: 'Low kick', mid: 'Middle', rod: 'Rodilla', esd: 'Esquiva', esi: 'Esquiva', mld: 'Media luna', blo: 'Bloquea', dev: 'Devuelve', fuera: 'Fuera', entra: 'Entra', piv: 'Pivota', toque: 'Manos arriba' };
// Una idea por movimiento, la misma que se explica en su lección. Se dice entre repeticiones, nunca mientras pega.
export const PISTA = {
  1: 'La mano vuelve por el mismo camino.', 2: 'Gira el pie de atrás.', 3: 'El codo, doblado: es un golpe corto.', up: 'Empujan las piernas, no el brazo.', upi: 'Empujan las piernas, no el brazo.', crd: 'Gira la cadera y el brazo acompaña.',
  teep: 'Primero la rodilla. Después, estira.', low: 'Primero sal en diagonal. Después, patea.', mid: 'Ponte de puntillas y mete la cintura.', rod: 'La rodilla va hacia delante.', esd: 'Con un palmo basta. Sigue mirándome.', esi: 'Con un palmo basta. Sigue mirándome.',
  mld: 'Baja con las rodillas y sube en el otro lado.', blo: 'Sube la rodilla. Las manos no bajan.', dev: 'El pie baja atrás y devuelves.', fuera: 'Sal con las manos arriba.', entra: 'Entra en guardia.', piv: 'Gira sobre la punta del pie.',
};
const SIGUE = ['Otra.', 'Va.', 'Una más.', 'Sigue.'];
const frase = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const NADA = { piezas: [], hay: 0, encendidas: 0, ahora: null, voz: '', etapa: 1, oculto: false };

// `di(texto, alAcabar)`, `golpe(tipo)`: la voz y el sonido. `alCambiar(estado)`: qué fichas hay, cuántas están encendidas, qué movimiento toca y qué dice.
export function motor({ di = () => {}, golpe = () => {}, alCambiar = () => {}, azar = Math.random }) {
  let ronda = null, parada = null, veces = 0, sueltas = 0, paso = 0, pasos = [], fase = 'quieto', rep = null, inicio = 0, sale = 0, turno = 0, marcados = 0, sonados = 0, factor = 1, corte = null, ultima = QUIETO, estado = NADA, repite = null, espera = false, escudo = false, viene = null; // `escudo`: si lo lleva en esta ronda; lo coge y lo deja en el descanso
  const reposo = () => (escudo ? QUIETO_E : QUIETO), pide = (r) => r.ids.some((id) => llevaEscudo(combo(id).p));
  const pon = (x) => { estado = { ...estado, ...x }; alCambiar(estado); };
  const corta = (ya) => { corte = { de: ultima, ya }; };
  // Lo dice y, cuando acaba, empieza. Si el móvil no avisa de que ha acabado, empieza igual al rato.
  const habla = (texto, ya, hay) => { const yo = ++turno, t = tarda(texto); pon({ voz: texto, ...hay }); fase = 'canta'; sale = ya + (espera ? Math.max(t * 1.35, t + 0.8) : t); di(texto, () => { if (yo === turno && fase === 'canta') sale = Math.min(sale, reloj + 0.12); }); };
  let reloj = 0;
  // Ya no da tiempo a otra: se queda en guardia hasta la campana, y él también.
  const cierra = (queda) => { const voz = ronda && queda > 2.4 ? 'Manos arriba hasta el final.' : ''; fase = 'quieto'; rep = null; turno += 1; if (voz) di(voz); pon({ encendidas: 0, ahora: null, voz }); };

  function siguiente(ya, queda) {
    if (!ronda || queda < 2) { cierra(queda); return; } const cabe = (canto) => canto + rep.golpes[rep.golpes.length - 1].t <= queda + 0.5; // el último golpe, antes de la campana
    const { modo, ids, aviso, toque } = ronda; veces += 1; marcados = sonados = 0;
    if (modo === 'sorpresa' && !repite) {
      const { p } = combo(ids[Math.floor(azar() * ids.length)]); rep = repeticion(p, { ritmo: RITMO.sorpresa * factor, avisa: false, escudo }); if (!cabe(1)) { cierra(queda); return; }
      if (veces === 1) habla('Sin avisar. Mira lo que te pongo y responde.', ya, { piezas: p, hay: p.length, encendidas: 0, ahora: null, etapa: 3, oculto: true });
      else { turno += 1; fase = 'canta'; sale = ya + 0.5 + azar() * 1.1; pon({ piezas: p, hay: p.length, encendidas: 0, ahora: null, voz: '', etapa: 3, oculto: true }); }
      return;
    }
    const p = repite || combo(ids[0]).p; repite = null; let hay = p.length, ritmo, texto, larga = true, etapa = ETAPA[modo];
    if (modo === 'piezas' && paso < pasos.length) { // va añadiendo de una en una
      const antes = pasos[paso - 1] || 0; hay = pasos[paso]; paso += 1; ritmo = hay === p.length ? 1.3 : 1.45; const suma = canta(p.slice(antes, hay));
      if (hay === antes) { texto = 'Otra.'; larga = false; } else texto = !antes ? `Por piezas. Primero, ${suma}.` : hay === p.length ? `Y al final, ${suma}.` : `Añade ${suma}.`;
    } else {
      sueltas += 1; ritmo = RITMO[modo === 'piezas' ? 'seguido' : modo]; if (modo === 'piezas') etapa = 1; const todo = canta(p);
      if (sueltas === 1) texto = { suave: `Calentamos. ${frase(todo)}. Suelto.`, piezas: `Ahora, seguido. ${frase(todo)}.`, rapido: `Más rápido. ${frase(todo)}.` }[modo] || `${frase(todo)}.`;
      else if (sueltas % 4 === 0) texto = aviso && sueltas % 8 === 4 ? aviso.split(/(?<=[.:])\s/)[0] : PISTA[p[(sueltas / 4 - 1) % p.length]]; else { texto = SIGUE[sueltas % SIGUE.length]; larga = false; }
    }
    const q = p.slice(0, hay); rep = repeticion(q, { ritmo: ritmo * factor, toque: toque && hay === p.length ? ladoDelToque(p) : null, escudo });
    if (larga && veces > 1 && !cabe(tarda(texto))) { texto = 'Una más.'; larga = false; } if (!cabe(larga ? 0 : 0.22)) { cierra(queda); return; }
    const fichas = { piezas: p, hay, encendidas: 0, ahora: null, etapa, oculto: false };
    if (larga) habla(texto, ya, fichas); else { turno += 1; di(texto); pon({ ...fichas, voz: texto }); fase = 'canta'; sale = ya + 0.22; }
  }

  return {
    // `conVoz`: si la voz suena, se espera a que acabe; si no, basta con el tiempo de leerlo.
    empieza(r, ya, conVoz = true) { ronda = r; espera = conVoz; viene = null; escudo = pide(r); veces = sueltas = paso = 0; pasos = r.modo === 'piezas' ? pasosDe(combo(r.ids[0]).p) : []; repite = null; corta(ya); siguiente(ya, Infinity); },
    quieto(r) { fase = 'quieto'; rep = null; turno += 1; if (r) escudo = pide(r); viene = null; ultima = reposo(); }, // se cambia de vista: lo que estuviera haciendo, lo deja
    para(r) { parada = ronda || parada; ronda = null; viene = r || null; turno += 1; if (fase !== 'hace') { fase = 'quieto'; rep = null; } pon({ voz: '' }); }, // lo que está a medias, lo acaba, y se prepara para la ronda `r`
    sigue(ya, queda = Infinity) { if (!ronda && parada) { ronda = parada; if (fase === 'quieto') siguiente(ya, queda); } }, // después de una pausa, por donde iba
    otra(ya, queda = Infinity) { if (!ronda) return; corta(ya); if (ronda.modo === 'sorpresa') { repite = estado.piezas; pasos = []; sueltas = 0; } else { ronda = { ...ronda, modo: 'piezas' }; pasos = pasosDe(combo(ronda.ids[0]).p); paso = sueltas = 0; } siguiente(ya, queda); },
    ritmo(mas) { factor = Math.min(1.75, Math.max(0.6, factor * (mas > 0 ? 0.87 : 1.15))); return factor; },
    // Cómo está el entrenador en el segundo `ya`. `queda`: lo que falta de ronda; si otra no cabe, no la empieza.
    en(ya, queda = Infinity) {
      reloj = ya; if (fase === 'canta' && ya >= sale) { fase = 'hace'; inicio = ya; }
      if (viene && fase === 'quieto') { if (pide(viene) !== escudo) { corta(ya); escudo = !escudo; } viene = null; }
      let s = reposo();
      if (fase === 'hace') {
        const t = ya - inicio; s = rep.en(t); const antes = estado.oculto ? 0 : 0.2;
        while (marcados < rep.golpes.length && t >= rep.golpes[marcados].t - antes) { const { x } = rep.golpes[marcados]; marcados += 1; pon({ encendidas: Math.min(marcados, estado.hay), ahora: x, ...(marcados === 1 && { voz: '' }) }); }
        while (sonados < rep.golpes.length && t >= rep.golpes[sonados].t - 0.01) { const { x } = rep.golpes[sonados]; sonados += 1; if (x === 'toque') golpe('toque'); else if (x === 'blo' || PIEZA[x].clase === 'pierna') golpe('pierna'); else if (PIEZA[x].clase === 'mano') golpe('mano'); else if (PIEZA[x].clase === 'defensa') golpe('pasa'); }
        if (t >= rep.dura) { s = reposo(); siguiente(ya, queda); }
      }
      const { brillo, agita, ...forma } = s; const hecha = corte && ya - corte.ya < 0.3 ? mezcla(corte.de, forma, suave(0, 0.3, ya - corte.ya)) : forma; ultima = hecha;
      return postura({ ...hecha, brillo, agita }, ya);
    },
  };
}

// LA MUESTRA: mientras descansas, el combo entero visto de lado. La primera vez, despacio; después, como lo vas a hacer tú. `combina`: el de manoplas.js.
const DESPACIO = { piezas: 1.4, suave: 1.35, seguido: 1.3, rapido: 1.1 }, LUEGO = { ...RITMO, piezas: 1.2 }, PAUSA = 0.55;
export function muestra({ ids: [id], modo }, combina, alCambiar = () => {}) {
  const { p } = combo(id), pon = (x) => alCambiar({ ...NADA, piezas: p, hay: p.length, ...x }); let hecho = combina(p, DESPACIO[modo]), veces = 0, inicio = null, marcados = 0; pon({});
  return (ya) => {
    inicio ??= ya + 0.15 - hecho.desde; let t = ya - inicio;
    if (t > hecho.dura + PAUSA) { veces += 1; if (veces === 1) hecho = combina(p, LUEGO[modo]); t = hecho.desde; inicio = ya - t; marcados = 0; pon({}); }
    if (marcados < p.length && t >= hecho.golpes[marcados].t - 0.2) { marcados += 1; pon({ encendidas: marcados, ahora: p[marcados - 1] }); }
    const s = hecho.en(Math.min(hecho.dura, Math.max(hecho.desde, t)), ya); return [postura(s.suya, ya), s];
  };
}
