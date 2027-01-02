// LA VOZ Y LOS GOLPES DEL ENTRENADOR. La voz es la del propio móvil. Nada suena hasta el primer toque: el iPhone no lo permite.
// Cómo se lee y cómo se dice cada movimiento: escrito «crochet», una voz en español lo dice mal.
export const SE_LEE = { 1: 'uno', 2: 'dos', 3: 'tres', up: 'uppercut', upi: 'uppercut', crd: 'crochet atrás', teep: 'teep', low: 'low', mid: 'middle', rod: 'rodilla', esd: 'esquiva', esi: 'esquiva', mld: 'media luna', blo: 'bloquea', dev: 'devuelve', fuera: 'fuera', entra: 'entra', piv: 'pivota' };
const SUENA = [[/uppercut/gi, 'úpercat'], [/crochet/gi, 'croché'], [/teep/gi, 'tip'], [/low kick|low/gi, 'lou'], [/middle/gi, 'mídel'], [/jab/gi, 'yab']];
export const comoSuena = (texto) => SUENA.reduce((t, [de, a]) => t.replace(de, a), texto);
export const canta = (piezas) => piezas.map((x) => SE_LEE[x]).join(', ');
// Lo que tarda en decirlo, más o menos: por si el móvil no avisa de que ha terminado.
export const tarda = (texto) => 0.25 + texto.length * 0.072;

let audio = null, ruido = null, voz = null, dicho = null, callada = false;
const sintesis = () => (typeof window !== 'undefined' && window.speechSynthesis) || null;
const eligeVoz = () => { // en español de España y, si la hay, de hombre
  const v = sintesis()?.getVoices().filter((x) => /^es/i.test(x.lang)) || []; const es = v.filter((x) => /^es[-_]ES/i.test(x.lang));
  return es.find((x) => /jorge|álvaro|alvaro|pablo|enrique/i.test(x.name)) || es[0] || v[0] || null;
};
export const contexto = () => audio;
export const calla = (si) => { callada = si; if (si) sintesis()?.cancel(); };

// Con el dedo todavía en el botón: deja preparados el sonido y la voz.
export function despierta(texto) {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); } catch { /* sin sonido se puede entrenar igual */ }
  if (texto) di(texto);
}
// Dice algo y avisa al acabar. Si había algo a medias, lo corta.
export function di(texto, alAcabar) {
  const s = sintesis(); if (callada || !s) return;
  const u = new SpeechSynthesisUtterance(comoSuena(texto)); voz ||= eligeVoz(); if (voz) u.voice = voz; u.lang = voz?.lang || 'es-ES'; u.rate = 1.08; u.pitch = 0.95; u.onend = () => alAcabar?.();
  dicho = u; // si no se guarda, algunos navegadores lo tiran antes de acabar
  if (s.speaking || s.pending) { s.cancel(); setTimeout(() => { if (dicho === u) s.speak(u); }, 60); } else s.speak(u);
}
// Un pitido, para avisar aunque no se mire la pantalla.
export function pita(tono, dura = 0.18) {
  if (callada || audio?.state !== 'running') return; const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = tono; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + dura); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dura);
}
export const callate = () => { dicho = null; sintesis()?.cancel(); };

// Los golpes: seco para las manos, más hondo para las piernas, un toquecito para la guardia y un soplo cuando el golpe es suyo.
const SON = { mano: [1500, 0.05, 0.55, 150, 0.5], pierna: [700, 0.09, 0.6, 92, 0.9], toque: [2300, 0.03, 0.35, 260, 0.2], pasa: [900, 0.22, 0.10, 0, 0] };
export function golpe(tipo) {
  if (callada || audio?.state !== 'running') return; const [tono, cuerpo, fuerza, bajo, peso] = SON[tipo], t = audio.currentTime;
  if (!ruido) { ruido = audio.createBuffer(1, audio.sampleRate * 0.4, audio.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1; }
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); n.buffer = ruido; f.type = 'bandpass'; f.frequency.value = tono; f.Q.value = 0.8;
  if (tipo === 'pasa') { g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(fuerza, t + 0.08); f.frequency.exponentialRampToValueAtTime(420, t + cuerpo); } else g.gain.setValueAtTime(fuerza, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + cuerpo + 0.05); n.connect(f).connect(g).connect(audio.destination); n.start(t); n.stop(t + 0.35);
  if (!peso) return; const o = audio.createOscillator(), h = audio.createGain(); o.frequency.setValueAtTime(bajo, t); o.frequency.exponentialRampToValueAtTime(bajo * 0.55, t + 0.12); h.gain.setValueAtTime(peso * 0.6, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(h).connect(audio.destination); o.start(t); o.stop(t + 0.18);
}
