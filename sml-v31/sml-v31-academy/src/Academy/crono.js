import { useEffect, useRef, useState } from 'react';

// Qué se lee encima del reloj.
export const rotuloDe = ({ fase, ronda }, rondas) => ({ preparate: 'PREPÁRATE', descanso: 'DESCANSO', hecho: 'HECHO' }[fase] || `RONDA ${ronda} / ${rondas}`);
export const reloj = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const minutosDe = (rondas, trabajo, descanso) => Math.round((rondas * trabajo + (rondas - 1) * descanso) / 60);

// Rondas de trabajo y descanso, con avisos de sonido y vibración para no tener que mirar la pantalla.
// Durante el descanso, `ronda` sigue siendo la que se acaba de hacer. `alTerminar(minutos)` recibe el tiempo que ha pasado de verdad.
// `contexto`: si el sonido ya se ha despertado en otro sitio, se usa ese. `mudo`: sin pitidos, si quien lo usa lleva su propio botón de sonido.
export function useCrono({ rondas, trabajo, descanso, preparacion = 5, alTerminar, contexto, mudo = false }) {
  const inicio = { fase: 'listo', ronda: 1, queda: trabajo };
  const [estado, setEstado] = useState(inicio);
  const [activo, setActivo] = useState(false);
  const [sonido, setSonido] = useState(true);
  const vivo = useRef(inicio); const fin = useRef(0); const segundos = useRef(0);
  const audio = useRef(null); const oir = useRef(true); oir.current = sonido && !mudo;

  const pitido = (tono, dura = 0.18) => {
    if (!oir.current || !audio.current) return;
    const c = audio.current; const o = c.createOscillator(); const g = c.createGain();
    o.frequency.value = tono; g.gain.setValueAtTime(0.25, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dura);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dura);
  };
  const poner = (nuevo) => { vivo.current = nuevo; fin.current = performance.now() + nuevo.queda * 1000; setEstado(nuevo); };
  const avanzar = () => {
    const { fase, ronda } = vivo.current;
    if (fase === 'trabajo' && ronda === rondas) {
      poner({ fase: 'hecho', ronda, queda: 0 }); setActivo(false); pitido(880, 0.5); navigator.vibrate?.([200, 100, 200]);
      alTerminar(Math.round(segundos.current / 60)); return;
    }
    if (fase === 'trabajo') { poner({ fase: 'descanso', ronda, queda: descanso }); pitido(392, 0.4); } else { poner({ fase: 'trabajo', ronda: fase === 'descanso' ? ronda + 1 : ronda, queda: trabajo }); pitido(880, 0.4); }
    navigator.vibrate?.(180);
  };

  useEffect(() => {
    if (!activo) return undefined;
    fin.current = performance.now() + vivo.current.queda * 1000;
    let pantalla = null;
    navigator.wakeLock?.request('screen').then((w) => { pantalla = w; }).catch(() => {}); // que no se apague la pantalla
    const id = window.setInterval(() => {
      const queda = Math.ceil((fin.current - performance.now()) / 1000);
      if (queda === vivo.current.queda) return;
      segundos.current += 1;
      if (queda <= 0) { avanzar(); return; }
      if (queda <= 3 && vivo.current.fase !== 'trabajo') pitido(520, 0.09);
      vivo.current = { ...vivo.current, queda }; setEstado(vivo.current);
    }, 100);
    return () => { window.clearInterval(id); pantalla?.release().catch(() => {}); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo]);

  return {
    ...estado, activo, sonido,
    dura: { listo: trabajo, preparate: preparacion, trabajo, descanso, hecho: 0 }[estado.fase],
    alternarSonido: () => setSonido((v) => !v),
    alternar: () => {
      if (activo) { setActivo(false); return; }
      try { audio.current ||= contexto?.() || new (window.AudioContext || window.webkitAudioContext)(); audio.current.resume(); } catch { /* sin sonido */ }
      if (estado.fase === 'listo' || estado.fase === 'hecho') { segundos.current = 0; poner({ fase: 'preparate', ronda: 1, queda: preparacion }); }
      setActivo(true);
    },
    saltar: () => avanzar(),
    reiniciar: () => { setActivo(false); poner(inicio); },
  };
}
