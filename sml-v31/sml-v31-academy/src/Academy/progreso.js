// Progreso del curso. Se guarda en el dispositivo y, con la sesión de MI SML iniciada, también en la ficha del alumno.
// En el dispositivo cada lección se guarda con su `clave`; en la ficha (/api/academy/progress), con su título.
import { useEffect, useRef, useState } from 'react';
import { getAccessToken, getSession } from '../Client/clientApi.js';

const CLAVE = { completadas: 'sml-academy-muaythai-v1-completed', vistas: 'sml-academy-v42-visited', practicas: 'sml-academy-v42-practice', niveles: 'sml-academy-v42-self-checks', marcas: 'sml-academy-marcas' };
const NIVELES = ['needs-work', 'getting-there', 'controlled'];
const leer = (clave, vacio) => { try { return JSON.parse(window.localStorage.getItem(clave)) ?? vacio; } catch { return vacio; } };
const unir = (a, b) => [...new Set([...a, ...b])];
const pedir = async (opciones) => fetch('/api/academy/progress', {
  cache: 'no-store', credentials: 'omit', ...opciones,
  headers: { Authorization: `Bearer ${await getAccessToken()}`, Accept: 'application/json', ...(opciones && { 'Content-Type': 'application/json' }) },
});

const useGuardado = (nombre, vacio, prueba) => {
  const [valor, setValor] = useState(() => (prueba ? prueba[nombre] || vacio : leer(CLAVE[nombre], vacio)));
  useEffect(() => { if (prueba) return; try { window.localStorage.setItem(CLAVE[nombre], JSON.stringify(valor)); } catch { /* sin almacenamiento */ } }, [nombre, valor, prueba]);
  return [valor, setValor];
};

// `prueba`: un progreso inventado (el ejemplo, o el entrenador viéndolo como su alumno). No se guarda ni se pide nada.
export function useProgreso(lecciones, prueba = null) {
  const [completadas, setCompletadas] = useGuardado('completadas', [], prueba);
  const [vistas, setVistas] = useGuardado('vistas', [], prueba);
  const [practicas, setPracticas] = useGuardado('practicas', {}, prueba);
  const [niveles, setNiveles] = useGuardado('niveles', {}, prueba);
  const [marcas, setMarcas] = useGuardado('marcas', {}, prueba);
  const [conFicha, setConFicha] = useState(false);
  const [estado, setEstado] = useState(prueba ? 'prueba' : 'checking'); // prueba · checking · local · access-required · synced · sync-error
  const enviado = useRef(null); // último progreso que ya está en la ficha

  useEffect(() => {
    if (prueba) return undefined;
    let vivo = true;
    (async () => {
      if (!(await getSession()).authenticated) { if (vivo) setEstado('local'); return; }
      const respuesta = await pedir();
      if (respuesta.status === 401 || respuesta.status === 403) { if (vivo) setEstado('access-required'); return; } // sin ficha de alumno: el progreso queda en el dispositivo
      if (!respuesta.ok) throw new Error('academy-progress');
      const remoto = (await respuesta.json())?.progress?.academy || {};
      if (!vivo) return;
      const clave = (titulo) => lecciones.find((l) => l.title === titulo)?.clave;
      const claves = (titulos) => (Array.isArray(titulos) ? titulos.map(clave).filter(Boolean) : []);
      setCompletadas((previo) => unir(previo, claves(remoto.completed)));
      setVistas((previo) => unir(previo, claves(remoto.visited)));
      setPracticas((previo) => {
        const junto = { ...previo };
        for (const [titulo, p] of Object.entries(remoto.practiced || {})) {
          const k = clave(titulo); if (!k || !p?.count) continue;
          junto[k] = { ...junto[k], count: Math.max(junto[k]?.count || 0, p.count), minutes: Math.max(junto[k]?.minutes || 0, p.minutes || 0), lastAt: junto[k]?.lastAt || p.lastAt };
        }
        return junto;
      });
      setNiveles((previo) => ({ ...Object.fromEntries(Object.entries(remoto.checks || {}).map(([titulo, v]) => [clave(titulo), NIVELES[v?.[0]]]).filter(([k, v]) => k && v)), ...previo }));
      setConFicha(true); setEstado('synced');
    })().catch(() => { if (vivo) setEstado('sync-error'); });
    return () => { vivo = false; };
  }, [lecciones, prueba, setCompletadas, setVistas, setPracticas, setNiveles]);

  useEffect(() => {
    if (!conFicha) return undefined;
    const titulo = (k) => lecciones.find((l) => l.clave === k)?.title;
    const porTitulo = (objeto, valor) => Object.fromEntries(Object.entries(objeto).map(([k, v]) => [titulo(k), valor(v)]).filter(([t, v]) => t && v));
    const cuerpo = JSON.stringify({ progress: { academy: {
      completed: completadas.map(titulo).filter(Boolean),
      visited: vistas.map(titulo).filter(Boolean),
      practiced: porTitulo(practicas, (p) => (p?.count ? { count: p.count, minutes: p.minutes || 0, lastAt: p.lastAt || null } : null)),
      checks: porTitulo(niveles, (n) => (NIVELES.includes(n) ? [NIVELES.indexOf(n)] : null)),
    } } });
    if (enviado.current === cuerpo) return undefined;
    const id = window.setTimeout(() => {
      pedir({ method: 'POST', body: cuerpo, keepalive: true }).then((r) => { if (r.ok) enviado.current = cuerpo; setEstado(r.ok ? 'synced' : 'sync-error'); }).catch(() => setEstado('sync-error'));
    }, 900);
    return () => window.clearTimeout(id);
  }, [conFicha, lecciones, completadas, vistas, practicas, niveles]);

  const poner = (set) => (k, valor) => set((previo) => ({ ...previo, [k]: valor }));
  return {
    completadas, vistas, practicas, niveles, marcas, estado,
    ver: (k) => setVistas((previo) => (previo.includes(k) ? previo : [...previo, k])),
    completar: (k, si = true) => setCompletadas((previo) => (previo.includes(k) === si ? previo : si ? [...previo, k] : previo.filter((x) => x !== k))),
    practicar: (k, minutos = 0) => setPracticas((previo) => ({ ...previo, [k]: { ...previo[k], count: (previo[k]?.count || 0) + 1, minutes: (previo[k]?.minutes || 0) + minutos, lastAt: new Date().toISOString() } })),
    nivel: poner(setNiveles),
    marcar: (k, i) => setMarcas((previo) => ({ ...previo, [k]: (previo[k] || []).includes(i) ? previo[k].filter((x) => x !== i) : [...(previo[k] || []), i] })),
  };
}
