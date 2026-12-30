import { useSyncExternalStore } from 'react';

// Si quiere voz y si es zurdo: se queda en su móvil y vale para todo lo que se entrena aquí.
const GUSTOS = 'sml-entrenador', oyen = new Set();
let suyos = null;
const lee = () => { if (!suyos) { try { suyos = JSON.parse(localStorage.getItem(GUSTOS)) || {}; } catch { suyos = {}; } } return suyos; };
const gusto = (x) => { suyos = { ...lee(), ...x }; try { localStorage.setItem(GUSTOS, JSON.stringify(suyos)); } catch { /* sin sitio donde guardarlo */ } oyen.forEach((f) => f()); };
export const useGustos = () => [useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, lee), gusto];
