import { useEffect, useMemo, useState } from 'react';
import { getAcademyProgress, saveAcademyProgress, signIn } from './academyProgressApi.js';
import { MODULES } from '../../server/academyContent.mjs';
import { LESSON_VIDEOS } from './lessonVideos.js';
import { DISCIPLINES, DISCIPLINE_IMAGES, STORAGE_KEY } from './academyCatalog.js';
import stillBoxeo from '../Assets/Images/still-boxeo.jpg';
import stillMuayThai from '../Assets/Images/still-muay-thai.jpg';
import stillK1 from '../Assets/Images/still-k1.jpg';
import './academia-next.css';

const IMAGES = { boxeo: stillBoxeo, muay: stillMuayThai, k1: stillK1 };
const ALL_LESSONS = MODULES.flatMap((module) => module.lessons);
const LESSON_MAP = new Map(ALL_LESSONS.map((lesson) => [lesson.title, lesson]));
const EMPTY_PROGRESS = { completed: [], practiced: {}, checks: {} };

function mergeProgress(local, remote) {
  const merged = {};
  for (const id of ['boxeo', 'muay-thai', 'k1']) {
    const a = local?.[id] || {};
    const b = remote?.[id] || {};
    const practiced = { ...(a.practiced || {}) };
    for (const [title, entry] of Object.entries(b.practiced || {})) {
      const previous = practiced[title];
      if (!previous || Number(entry?.count || 0) >= Number(previous.count || 0)) practiced[title] = entry;
    }
    const checks = { ...(a.checks || {}) };
    for (const [title, values] of Object.entries(b.checks || {})) {
      checks[title] = [...new Set([...(checks[title] || []), ...(Array.isArray(values) ? values : [])])].sort((x, y) => x - y);
    }
    merged[id] = {
      completed: [...new Set([...(a.completed || []), ...(b.completed || [])])],
      practiced,
      checks,
    };
  }
  return merged;
}

function readProgress(key = STORAGE_KEY + ':guest') {
  try {
    const legacyGuestValue = key === STORAGE_KEY + ':guest' ? window.localStorage.getItem(STORAGE_KEY) : null;
    const value = JSON.parse(window.localStorage.getItem(key) || legacyGuestValue || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function disciplineProgress(progress, id) {
  return { ...EMPTY_PROGRESS, ...(progress[id] || {}) };
}

export default function AcademiaNext() {
  const [disciplineId, setDisciplineId] = useState(null);
  const [view, setView] = useState('home');
  const [tab, setTab] = useState('path');
  const [activeTitle, setActiveTitle] = useState(null);
  const [storageKey, setStorageKey] = useState(STORAGE_KEY + ':guest');
  const [progress, setProgress] = useState(() => readProgress(STORAGE_KEY + ':guest'));
  const [syncStatus, setSyncStatus] = useState('loading');
  const [remoteReady, setRemoteReady] = useState(false);
  const discipline = DISCIPLINES.find((item) => item.id === disciplineId);
  const currentLesson = activeTitle ? LESSON_MAP.get(activeTitle) : null;
  const currentProgress = discipline ? disciplineProgress(progress, discipline.id) : EMPTY_PROGRESS;

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // The academy remains usable if local storage is unavailable.
    }
  }, [progress, storageKey]);

  useEffect(() => {
    let current = true;
    getAcademyProgress()
      .then(({ progress: remote, scope }) => {
        if (!current) return;
        const accountKey = typeof scope === 'string' && /^[a-f0-9]{20}$/.test(scope)
          ? STORAGE_KEY + ':' + scope
          : STORAGE_KEY + ':guest';
        setStorageKey(accountKey);
        setProgress(mergeProgress(readProgress(accountKey), remote));
        setRemoteReady(true);
        setSyncStatus('synced');
      })
      .catch((error) => {
        if (!current) return;
        setSyncStatus(error?.code === 'unauthenticated' ? 'guest'
          : error?.code === 'forbidden' || error?.code === 'account-link-conflict' ? 'restricted'
          : 'offline');
      });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (!remoteReady) return undefined;
    let current = true;
    const timer = window.setTimeout(async () => {
      if (!current) return;
      setSyncStatus('saving');
      try {
        await saveAcademyProgress(progress);
        if (current) setSyncStatus('synced');
      } catch (error) {
        if (current) setSyncStatus(error?.code === 'forbidden' || error?.code === 'account-link-conflict' ? 'restricted' : 'offline');
      }
    }, 700);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [progress, remoteReady]);

  useEffect(() => {
    document.title = currentLesson
      ? `${currentLesson.title} · MI SML Academy`
      : 'MI SML Academy · Aprende, practica y progresa';
  }, [currentLesson]);

  const lessonsForDiscipline = useMemo(() => {
    if (!discipline) return [];
    const titles = discipline.levels.flatMap((level) => level.lessons);
    return [...new Set(titles)].map((title) => LESSON_MAP.get(title)).filter(Boolean);
  }, [discipline]);

  const completedCount = discipline
    ? lessonsForDiscipline.filter((lesson) => currentProgress.completed.includes(lesson.title)).length
    : 0;
  const percentage = lessonsForDiscipline.length
    ? Math.round((completedCount / lessonsForDiscipline.length) * 100)
    : 0;

  const openDiscipline = (id) => {
    setDisciplineId(id);
    setTab('path');
    setActiveTitle(null);
    setView('path');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLesson = (title) => {
    if (!LESSON_MAP.has(title)) return;
    setActiveTitle(title);
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateDisciplineProgress = (updater) => {
    if (!discipline) return;
    setProgress((previous) => {
      const current = disciplineProgress(previous, discipline.id);
      return { ...previous, [discipline.id]: updater(current) };
    });
  };

  const toggleCheck = (index) => {
    updateDisciplineProgress((current) => {
      const checks = { ...current.checks };
      const selected = new Set(checks[activeTitle] || []);
      if (selected.has(index)) selected.delete(index);
      else selected.add(index);
      checks[activeTitle] = [...selected];
      return { ...current, checks };
    });
  };

  const recordPractice = () => {
    updateDisciplineProgress((current) => {
      const previous = current.practiced[activeTitle] || { count: 0, lastAt: null };
      return {
        ...current,
        practiced: {
          ...current.practiced,
          [activeTitle]: { count: previous.count + 1, lastAt: new Date().toISOString() },
        },
      };
    });
  };

  const markComplete = () => {
    if (!currentLesson) return;
    updateDisciplineProgress((current) => ({
      ...current,
      completed: current.completed.includes(activeTitle)
        ? current.completed
        : [...current.completed, activeTitle],
    }));
  };

  const continueLearning = () => {
    const next = lessonsForDiscipline.find((lesson) => !currentProgress.completed.includes(lesson.title));
    openLesson((next || lessonsForDiscipline[0])?.title);
  };

  if (view === 'lesson' && currentLesson && discipline) {
    const videos = LESSON_VIDEOS[currentLesson.title] || [];
    const checked = new Set(currentProgress.checks[activeTitle] || []);
    const checklist = currentLesson.check || [];
    const practiced = currentProgress.practiced[activeTitle]?.count || 0;
    const isComplete = currentProgress.completed.includes(activeTitle);

    return (
      <main className="academy-next">
        <header className="an-topbar">
          <button className="an-brand" onClick={() => setView('path')}><strong>MI SML</strong><span>ACADEMY</span></button>
          <button className="an-toplink" onClick={() => setView('path')}>Volver al itinerario ↗</button>
        </header>
        <div className="an-sync-banner an-sync-${syncStatus}" role="status" aria-live="polite">
          <span>{syncStatus === 'loading' ? 'Comprobando tu cuenta…'
            : syncStatus === 'saving' ? 'Guardando progreso…'
            : syncStatus === 'synced' ? 'Progreso sincronizado con tu cuenta'
            : syncStatus === 'guest' ? 'Modo local: inicia sesión para sincronizar tu progreso'
            : syncStatus === 'restricted' ? 'Tu cuenta no está vinculada a un cliente activo. El progreso se conserva en este dispositivo.'
            : 'No se pudo sincronizar. Tu progreso local se conserva.'}</span>
          {syncStatus === 'guest' && <button onClick={() => signIn('/academia-next').catch(() => setSyncStatus('offline'))}>Iniciar sesión ↗</button>}
        </div>
        <section className="an-lesson">
          <button className="an-back" onClick={() => setView('path')}>← {discipline.name}</button>
          <p className="an-eyebrow">{discipline.name.toUpperCase()} · LECCIÓN</p>
          <h1>{currentLesson.title}</h1>
          <p className="an-lead">{currentLesson.short}</p>

          {videos.length > 0 && (
            <section className="an-panel">
              <div className="an-panel-head"><span>01</span><div><p className="an-eyebrow">OBSERVA</p><h2>Demostración técnica</h2></div></div>
              <div className="an-video-grid">
                {videos.map((video) => (
                  <figure className="an-video" key={video.src}>
                    <video controls playsInline preload="metadata" poster={video.poster} src={video.src} />
                    <figcaption>{video.title}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <section className="an-panel">
            <div className="an-panel-head"><span>02</span><div><p className="an-eyebrow">COMPRENDE</p><h2>Fundamento técnico</h2></div></div>
            {(currentLesson.foundation || []).map((paragraph, index) => <p className="an-copy" key={index}>{paragraph}</p>)}
            {currentLesson.steps?.length > 0 && (
              <div className="an-steps">
                <h3>Cómo se ejecuta</h3>
                {currentLesson.steps.map((step, index) => (
                  <article key={step.title}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{step.title}</strong><p>{step.text}</p></div></article>
                ))}
              </div>
            )}
            {currentLesson.commonErrors?.length > 0 && (
              <div className="an-errors">
                <h3>Errores frecuentes y correcciones</h3>
                {currentLesson.commonErrors.map((item, index) => (
                  <article key={index}><strong>{item.error}</strong><p>{item.correction}</p></article>
                ))}
              </div>
            )}
          </section>

          <section className="an-panel an-practice-panel">
            <div className="an-panel-head"><span>03</span><div><p className="an-eyebrow">PRACTICA</p><h2>Tu trabajo</h2></div></div>
            {currentLesson.practice && <p className="an-copy">{currentLesson.practice}</p>}
            {currentLesson.integrate && <div className="an-callout"><strong>Integra el movimiento</strong><p>{currentLesson.integrate}</p></div>}
            {currentLesson.test && <div className="an-callout"><strong>Prueba práctica</strong><p>{currentLesson.test}</p></div>}
            {currentLesson.advanceWhen && <div className="an-callout"><strong>Cuándo avanzar</strong><p>{currentLesson.advanceWhen}</p></div>}
            {checklist.length > 0 && (
              <div className="an-checklist">
                <h3>Comprueba tu ejecución</h3>
                <p>Marca cada punto solo si puedes realizarlo de forma consistente.</p>
                {checklist.map((item, index) => (
                  <label key={index} className="an-check">
                    <input type="checkbox" checked={checked.has(index)} onChange={() => toggleCheck(index)} />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}
            <div className="an-actions">
              <button className="an-button an-button--secondary" onClick={recordPractice}>He practicado esta lección</button>
              <button className="an-button an-button--primary" onClick={markComplete} disabled={checklist.length > 0 && checked.size < checklist.length}>
                {isComplete ? 'Lección completada ✓' : 'Marcar como completada'}
              </button>
            </div>
            <p className="an-progress-note">{practiced} prácticas registradas · {isComplete ? 'Completada' : 'Pendiente de completar'}</p>
          </section>
          <p className="an-safety">Practica en un espacio despejado y sin contacto. No realices sparring, golpes con compañero ni ejercicios de riesgo sin supervisión presencial.</p>
        </section>
      </main>
    );
  }

  if (view === 'path' && discipline) {
    return (
      <main className="academy-next">
        <header className="an-topbar">
          <button className="an-brand" onClick={() => setView('home')}><strong>MI SML</strong><span>ACADEMY</span></button>
          <button className="an-toplink" onClick={() => setView('home')}>Cambiar disciplina ↗</button>
        </header>
        <div className="an-sync-banner an-sync-${syncStatus}" role="status" aria-live="polite">
          <span>{syncStatus === 'loading' ? 'Comprobando tu cuenta…'
            : syncStatus === 'saving' ? 'Guardando progreso…'
            : syncStatus === 'synced' ? 'Progreso sincronizado con tu cuenta'
            : syncStatus === 'guest' ? 'Modo local: inicia sesión para sincronizar tu progreso'
            : syncStatus === 'restricted' ? 'Tu cuenta no está vinculada a un cliente activo. El progreso se conserva en este dispositivo.'
            : 'No se pudo sincronizar. Tu progreso local se conserva.'}</span>
          {syncStatus === 'guest' && <button onClick={() => signIn('/academia-next').catch(() => setSyncStatus('offline'))}>Iniciar sesión ↗</button>}
        </div>
        <section className="an-path">
          <button className="an-back" onClick={() => setView('home')}>← Disciplinas</button>
          <div className="an-path-hero">
            <div><p className="an-eyebrow">TU ITINERARIO · {discipline.name.toUpperCase()}</p><h1>Aprende.<br/><em>Practica. Progresa.</em></h1><p>{discipline.description}</p></div>
            <img src={IMAGES[discipline.image]} alt={discipline.name} />
          </div>
          <div className="an-progress-card">
            <div><span className="an-eyebrow">TU PROGRESO</span><strong>{completedCount}/{lessonsForDiscipline.length} lecciones</strong></div>
            <b>{percentage}%</b>
            <div className="an-progress-track"><span style={{ width: `${percentage}%` }} /></div>
          </div>
          <div className="an-tabs">
            <button className={tab === 'path' ? 'is-active' : ''} onClick={() => setTab('path')}>Itinerario por niveles</button>
            <button className={tab === 'skills' ? 'is-active' : ''} onClick={() => setTab('skills')}>Biblioteca de habilidades</button>
          </div>

          {tab === 'path' ? (
            <div className="an-levels">
              {discipline.levels.map((level) => {
                const levelLessons = level.lessons.map((title) => LESSON_MAP.get(title)).filter(Boolean);
                const done = levelLessons.filter((lesson) => currentProgress.completed.includes(lesson.title)).length;
                return (
                  <section className="an-level" key={level.id}>
                    <div className="an-level-head"><span>{level.id}</span><div><p className="an-eyebrow">NIVEL {level.id}</p><h2>{level.name}</h2><p>{level.goal}</p></div><small>{done}/{levelLessons.length}</small></div>
                    <div className="an-lesson-list">
                      {levelLessons.map((lesson) => {
                        const complete = currentProgress.completed.includes(lesson.title);
                        const count = currentProgress.practiced[lesson.title]?.count || 0;
                        return <button key={lesson.title} className="an-lesson-row" onClick={() => openLesson(lesson.title)}>
                          <span className={complete ? 'an-lesson-index is-complete' : 'an-lesson-index'}>{complete ? '✓' : '↗'}</span>
                          <span className="an-lesson-title"><strong>{lesson.title}</strong><small>{lesson.short}</small></span>
                          <span className="an-lesson-status">{complete ? 'COMPLETADA' : count ? `PRACTICADA ×${count}` : 'EMPEZAR'}</span>
                        </button>;
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="an-skill-groups">
              {discipline.groups.map((group) => (
                <section className="an-skill-group" key={group.name}>
                  <h2>{group.name}</h2>
                  <div>{group.lessons.map((title) => {
                    const lesson = LESSON_MAP.get(title);
                    if (!lesson) return null;
                    const complete = currentProgress.completed.includes(title);
                    return <button key={title} onClick={() => openLesson(title)}><span>{complete ? '✓' : '↗'}</span><strong>{title}</strong><small>{complete ? 'Dominio registrado' : 'Abrir lección'}</small></button>;
                  })}</div>
                </section>
              ))}
            </div>
          )}
          <div className="an-context-note"><strong>Contexto de la disciplina</strong><p>{discipline.context}</p></div>
          <button className="an-button an-button--primary an-continue" onClick={continueLearning}>{completedCount ? 'Continuar aprendiendo' : 'Empezar el itinerario'} ↗</button>
          <p className="an-local-note">{syncStatus === 'synced' ? 'Tu progreso queda asociado a tu cuenta y se sincroniza entre dispositivos.' : 'Mientras no inicies sesión o no tengas acceso activo, el progreso se conserva localmente en este dispositivo.'}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="academy-next">
      <header className="an-topbar">
        <a className="an-brand" href="/"><strong>MI SML</strong><span>ACADEMY</span></a>
        <a className="an-toplink" href="/mi-sml">Mi espacio ↗</a>
      </header>
      <div className="an-sync-banner an-sync-${syncStatus}" role="status" aria-live="polite">
        <span>{syncStatus === 'loading' ? 'Comprobando tu cuenta…'
          : syncStatus === 'saving' ? 'Guardando progreso…'
          : syncStatus === 'synced' ? 'Progreso sincronizado con tu cuenta'
          : syncStatus === 'guest' ? 'Modo local: inicia sesión para sincronizar tu progreso'
          : syncStatus === 'restricted' ? 'Tu cuenta no está vinculada a un cliente activo. El progreso se conserva en este dispositivo.'
          : 'No se pudo sincronizar. Tu progreso local se conserva.'}</span>
        {syncStatus === 'guest' && <button onClick={() => signIn('/academia-next').catch(() => setSyncStatus('offline'))}>Iniciar sesión ↗</button>}
      </div>
      <section className="an-home">
        <div className="an-home-hero">
          <p className="an-eyebrow">STRIKING MOTION LAB · LEARNING PLATFORM</p>
          <h1>Aprende el movimiento.<br/><em>Construye tu juego.</em></h1>
          <p>Una academia para aprender, practicar y progresar en deportes de combate. Elige tu disciplina y empieza por tu nivel.</p>
        </div>
        <div className="an-discipline-heading"><div><p className="an-eyebrow">ELIGE TU DISCIPLINA</p><h2>Tres disciplinas.<br/>Una metodología.</h2></div><span>01 — 03</span></div>
        <div className="an-discipline-grid">
          {DISCIPLINES.map((item, index) => (
            <button className="an-discipline-card" key={item.id} onClick={() => openDiscipline(item.id)}>
              <div className="an-discipline-image"><img src={IMAGES[item.image]} alt="" /><span>0{index + 1}</span></div>
              <div className="an-discipline-copy"><p className="an-eyebrow">DISCIPLINA</p><h3>{item.name}</h3><p>{item.short}</p><span className="an-card-link">Explorar itinerario ↗</span></div>
            </button>
          ))}
        </div>
        <div className="an-method">
          <p className="an-eyebrow">EL CICLO DE APRENDIZAJE</p>
          <div><article><span>01</span><strong>Aprende</strong><p>Comprende los fundamentos y observa la demostración.</p></article><article><span>02</span><strong>Practica</strong><p>Repite los ejercicios y registra tu práctica.</p></article><article><span>03</span><strong>Comprueba</strong><p>Utiliza las pruebas y listas de control para revisar tu ejecución.</p></article><article><span>04</span><strong>Progresa</strong><p>Consolida habilidades y continúa con el siguiente nivel.</p></article></div>
        </div>
      </section>
      <footer className="an-footer"><span>MI SML ACADEMY</span><span>Muay Thai · Boxeo · K1</span><span>Aprendizaje continuo</span></footer>
    </main>
  );
}
