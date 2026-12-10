import { create } from 'zustand';
import { SECTIONS, CHAPTER_SECTION, sectionForChapter } from './sections.js';

// Estado DISCRETO (cambia a saltos). El progreso continuo del scroll vive en Scene/Transitions/scrollState.js
// Aquí solo viven decisiones que algún componente lee o escribe hoy. Los campos retirados (intake, chenReviewed, b2bStep,
// umbralOpen) están documentados en _legacy/storeRetirado.js.
export const useStore = create((set) => ({
  // SECCIÓN activa (V22): lo que la persona está viendo / ha elegido ver. La fija la navegación directa (goToSection) y, mientras
  // se desplaza, la sigue el capítulo en pantalla — el scroll ya no es el único mecanismo que la decide.
  activeSection: 'home',
  setActiveSection: (id) => set((s) => (SECTIONS.includes(id) ? { activeSection: id } : s)),

  // Capítulo 3D en pantalla (lo marca el scroll). Mientras el B2B está abierto, la sección es EXPERIENCES y el scroll no la cambia.
  activeChapter: 'entrada',
  exploreOpen: false,
  openExplore: (focus = 'modos') => set({ exploreOpen: true, estudioOpen: false, b2bOpen: false, exploreFocus: focus, activeSection: focus === 'disciplinas' ? 'disciplinas' : 'explore' }),
  closeExplore: () => set((s) => ({ exploreOpen: false, activeSection: sectionForChapter(s.activeChapter) ?? 'home' })),
  // character-select lo comparten DISCIPLINAS y DESCUBRIR: si la persona venía de 'disciplinas' se conserva; en cualquier otro caso
  // (home por scroll/Bridge, otra sección) pasa a 'explore' y el foco vuelve a 'modos'.
  setActiveChapter: (id) => set((s) => {
    if (s.b2bOpen || s.estudioOpen || s.exploreOpen) return { activeChapter: id };
    if (id === 'character-select') {
      const section = s.activeSection === 'disciplinas' ? 'disciplinas' : 'explore';
      return { activeChapter: id, activeSection: section, exploreFocus: section === 'disciplinas' ? 'disciplinas' : 'modos' };
    }
    return { activeChapter: id, activeSection: CHAPTER_SECTION[id] ?? s.activeSection };
  }),

  // Foco de character-select (PASO 1): 'disciplinas' (puerta DISCIPLINAS) | 'modos' (puerta DESCUBRIR). Solo lo fija la navegación;
  // la UI de Explore lo leerá en un paso posterior. No toca selectedTrainingMode ni selectedDiscipline.
  exploreFocus: 'modos',
  setExploreFocus: (f) => set((s) => (f === 'disciplinas' || f === 'modos' ? (s.exploreFocus === f ? s : { exploreFocus: f }) : s)),

  // Decisiones de la persona que viajan entre secciones (se rellenan según cada sección las implemente).
  selectedTrainingMode: null,
  selectTrainingMode: (id) => set({ selectedTrainingMode: id }),
  selectedDiscipline: null,
  selectDiscipline: (id) => set({ selectedDiscipline: id }),

  // TRAINING
  selectedGoal: null,
  selectGoal: (id) => set({ selectedGoal: id }),
  selectedFormat: null,
  selectFormat: (id) => set({ selectedFormat: id }),
  selectedFrequency: null,
  selectFrequency: (v) => set({ selectedFrequency: v }),

  // Plan mensual elegido: habilita el upsell de kit solo en el flujo de planes mensuales.
  bookingPlan: null,
  setBookingPlan: (id) => set({ bookingPlan: id }),

  // 03 Método (Asesoría + Lab): subestado de la pantalla; lo escribe AsesoriaLab y lo lee el HUD.
  substage: 'apertura',
  setSubstage: (id) => set({ substage: id }),

  // 04 Slot
  planHibrido: null,
  setPlanHibrido: (plan) => set({ planHibrido: plan }),

  // 06 Reserva
  bookingState: 'idle',
  setBookingState: (v) => set({ bookingState: v }),
  openBooking: () => set((s) => (s.bookingState === 'idle' ? { bookingState: 'open' } : s)),

  // B2B
  b2bOpen: false,
  openB2B: () => set({ b2bOpen: true, estudioOpen: false, activeSection: 'experiences' }),
  closeB2B: () => set((s) => ({ b2bOpen: false, activeSection: sectionForChapter(s.activeChapter, s.exploreFocus) ?? 'home' })),

  // ESTUDIO DE COMBATE
  estudioOpen: false,
  openEstudio: () => set({ estudioOpen: true, b2bOpen: false, activeSection: 'estudio' }),
  closeEstudio: () => set((s) => ({ estudioOpen: false, activeSection: sectionForChapter(s.activeChapter, s.exploreFocus) ?? 'home' })),

  debug: false,
  toggleDebug: () => set((s) => ({ debug: !s.debug })),
}));
