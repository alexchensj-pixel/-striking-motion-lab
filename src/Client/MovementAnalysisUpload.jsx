import { useEffect, useState } from 'react';
import { getAccessToken } from './clientApi.js';
const API = '/api/mi-sml/movement-analysis';
const labelDiscipline = (v) => ({ boxeo: 'Boxeo', 'muay-thai': 'Muay Thai', k1: 'K1' }[v] || v);
const dateLabel = (v) => v && !Number.isNaN(Date.parse(v)) ? new Date(v).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) : 'Fecha no disponible';
const sizeLabel = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
export default function MovementAnalysisUpload() {
  const [discipline, setDiscipline] = useState('muay-thai'); const [file, setFile] = useState(null); const [consent, setConsent] = useState(false);
  const [videos, setVideos] = useState([]); const [loading, setLoading] = useState(true); const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [playing, setPlaying] = useState(null);
  async function request(path = '', options = {}) { const token = await getAccessToken(); const res = await fetch(`${API}${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, ...(options.headers || {}) }, cache: 'no-store', credentials: 'omit' }); const body = await res.json().catch(() => null); if (!res.ok) throw new Error(body?.error || 'request-failed'); return body; }
  async function refresh() { setLoading(true); try { const result = await request(); setVideos(result.videos || []); } catch { setError('No hemos podido cargar tus vídeos. Inténtalo de nuevo.'); } finally { setLoading(false); } }
  useEffect(() => { refresh(); return () => { if (playing?.url) URL.revokeObjectURL(playing.url); }; }, []);
  async function submit(event) { event.preventDefault(); setError(''); setMessage(''); if (!file) return setError('Selecciona un vídeo para continuar.'); if (!consent) return setError('Necesitamos tu consentimiento para guardar y tratar el vídeo.'); if (file.size > 150 * 1048576) return setError('El vídeo supera el límite de 150 MB.'); setUploading(true); try { const data = new FormData(); data.append('video', file); data.append('discipline', discipline); data.append('consent', 'true'); await request('', { method: 'POST', body: data }); setMessage('Vídeo guardado de forma privada. El análisis automático se activará cuando conectemos el motor de visión IA.'); setFile(null); setConsent(false); const input = document.getElementById('msml-video-file'); if (input) input.value = ''; await refresh(); } catch (e) { setError(e.message === 'file-too-large' ? 'El vídeo supera el límite de 150 MB.' : e.message === 'unsupported-video-type' ? 'Formato no compatible. Usa MP4, MOV o WebM.' : 'No hemos podido guardar el vídeo. Comprueba tu conexión e inténtalo de nuevo.'); } finally { setUploading(false); } }
  async function play(video) { setError(''); try { if (playing?.url) URL.revokeObjectURL(playing.url); const token = await getAccessToken(); const res = await fetch(`${API}/${video.id}/video`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', credentials: 'omit' }); if (!res.ok) throw new Error(); setPlaying({ id: video.id, url: URL.createObjectURL(await res.blob()) }); } catch { setError('No hemos podido reproducir este vídeo.'); } }
  return <section className="msml__section msml__video-section" aria-labelledby="msml-video-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">JAB AI · MOVEMENT ANALYSIS</span><h2 id="msml-video-title">Analiza tu entrenamiento</h2></div><span className="msml__count">{videos.length} vídeos</span></div>
    <p className="msml__video-intro">Sube una ronda grabada con el móvil. La guardaremos en tu espacio privado para preparar su análisis técnico.</p>
    <form className="msml__video-form" onSubmit={submit}>
      <label className="msml__video-label" htmlFor="msml-video-discipline">Disciplina</label>
      <select id="msml-video-discipline" className="msml__video-select" value={discipline} onChange={(e) => setDiscipline(e.target.value)}><option value="muay-thai">Muay Thai</option><option value="boxeo">Boxeo</option><option value="k1">K1</option></select>
      <label className="msml__video-drop" htmlFor="msml-video-file"><strong>{file ? file.name : 'Selecciona un vídeo'}</strong><span>{file ? sizeLabel(file.size) : 'MP4, MOV o WebM · Máximo 150 MB'}</span><input id="msml-video-file" type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
      <label className="msml__video-consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Consiento que mi vídeo se almacene de forma privada y se utilice para el análisis de mi entrenamiento. Puedo solicitar su eliminación.</span></label>
      <button className="msml__btn" type="submit" disabled={uploading || !file || !consent}>{uploading ? 'Guardando vídeo…' : 'Subir vídeo'}</button>
      {error && <p className="msml__video-error" role="alert">{error}</p>}{message && <p className="msml__video-message" role="status">{message}</p>}
    </form>
    <div className="msml__video-history"><div className="msml__video-history-head"><h3>Tus vídeos</h3><button type="button" className="msml__video-refresh" onClick={refresh} disabled={loading}>Actualizar</button></div>
      {loading ? <p className="msml__empty">Cargando vídeos…</p> : videos.length ? videos.map((v) => <article className="msml__video-item" key={v.id}><div><strong>{labelDiscipline(v.discipline)}</strong><span>{dateLabel(v.createdAt)} · {sizeLabel(v.size || 0)}</span><small>{v.analysisStatus === 'engine-not-connected' ? 'Guardado · análisis IA pendiente de conexión' : 'Análisis en preparación'}</small></div><button type="button" className="msml__video-play" onClick={() => play(v)}>Reproducir</button></article>) : <p className="msml__empty">Todavía no has subido ningún vídeo.</p>}
      {playing && <div className="msml__video-player"><video controls playsInline src={playing.url} /><button type="button" className="msml__video-refresh" onClick={() => { URL.revokeObjectURL(playing.url); setPlaying(null); }}>Cerrar vídeo</button></div>}
    </div>
    <p className="msml__video-footnote">Los recuentos, puntuaciones y correcciones solo se mostrarán cuando el motor de visión artificial esté conectado y validado. No se generan métricas ficticias.</p>
  </section>;
}
