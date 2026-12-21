'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { postJson } from '@/lib/api-client';
import type { VideoSource } from '@/lib/schemas';
import { useUi } from '@/stores/ui';

export interface PlayerLabels { loading: string; error: string; retry: string; full: string; notice: string; away: string }
type State = { k: 'loading' | 'locked' | 'soon' | 'error' } | { k: 'ready'; url: string; watermark: string };

/** Watermark positions (percent of the free space, so it never leaves the picture). It moves so it cannot simply be cropped away. Keep the top right clear: the full-screen button is there. */
const SPOTS = [[4, 8], [96, 44], [30, 42], [90, 68], [6, 66], [30, 14]];

/**
 * Plays a protected video: asks the server for a signed link, then shows a moving viewer code over the picture.
 * `placeholder` shows until the file is published; `locked` shows when the server says the course is not owned.
 * Leaving the page (another tab or window, a snipping tool, Print Screen) pauses and blurs the picture.
 * This deters copying and makes leaks traceable. It cannot stop screen recording; only DRM hardware can limit that (docs/ARCHITECTURE.md).
 */
export function SecurePlayer({ source, title, labels, placeholder, locked }: { source: VideoSource; title: string; labels: PlayerLabels; placeholder: ReactNode; locked?: ReactNode }) {
  const [state, setState] = useState<State>({ k: 'loading' });
  const [spot, setSpot] = useState(0);
  const [canFull, setCanFull] = useState(false);
  const [away, setAway] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const resumeAt = useRef(0);
  const retried = useRef(false);
  const alive = useRef(0);
  const buying = useUi((s) => !!s.buy);
  const wasBuying = useRef(false);
  const body = JSON.stringify(source);

  const load = useCallback(async () => {
    const turn = ++alive.current;
    const r = await postJson<{ url: string; watermark: string }>('/api/video/session', JSON.parse(body));
    if (turn !== alive.current) return;
    if (r.ok) setState({ k: 'ready', url: r.data.url, watermark: r.data.watermark });
    else setState({ k: r.error === 'locked' ? 'locked' : r.error === 'not_published' ? 'soon' : 'error' });
  }, [body]);

  useEffect(() => {
    setState({ k: 'loading' }); resumeAt.current = 0; retried.current = false;
    // The timer lets React's development double-mount cancel before a second viewer cookie is requested.
    const id = setTimeout(load, 0);
    return () => { clearTimeout(id); alive.current++; };
  }, [load]);

  // Ask again when the purchase dialog closes over a locked lesson.
  useEffect(() => {
    if (wasBuying.current && !buying && state.k === 'locked') void load();
    wasBuying.current = buying;
  }, [buying, state.k, load]);

  useEffect(() => {
    setCanFull(document.fullscreenEnabled);
    const id = setInterval(() => setSpot((s) => (s + 1) % SPOTS.length), 9000);
    // If the browser puts the bare <video> in full screen the watermark would be lost: leave again.
    const guard = () => { if (video.current && document.fullscreenElement === video.current) void document.exitFullscreen(); };
    document.addEventListener('fullscreenchange', guard);
    return () => { clearInterval(id); document.removeEventListener('fullscreenchange', guard); };
  }, []);

  // Pause and blur while the page is not in front: switching tabs or windows, a recorder's or snipping tool's window, Print Screen.
  // A deterrent only: a phone camera or a determined viewer still gets through (docs/ARCHITECTURE.md, Video).
  useEffect(() => {
    if (state.k !== 'ready') return;
    const leave = () => { video.current?.pause(); setAway(true); };
    const back = () => { if (!document.hidden && document.hasFocus()) setAway(false); };
    const vis = () => (document.hidden ? leave() : back());
    const key = (e: KeyboardEvent) => { if (e.key === 'PrintScreen') leave(); };
    window.addEventListener('blur', leave); window.addEventListener('focus', back);
    document.addEventListener('visibilitychange', vis); window.addEventListener('keyup', key);
    return () => {
      window.removeEventListener('blur', leave); window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', vis); window.removeEventListener('keyup', key);
    };
  }, [state.k]);

  function onError() {
    // Usually an expired link: get a new one once and carry on from the same place.
    if (retried.current) { setState({ k: 'error' }); return; }
    retried.current = true;
    void load();
  }

  if (state.k === 'locked' && locked) return locked;
  if (state.k === 'soon') return placeholder;
  if (state.k !== 'ready') {
    return (
      <div className="vframe tint-oat" role="status">
        <span>{state.k === 'loading' ? labels.loading : labels.error}</span>
        {state.k !== 'loading' && <button type="button" className="btn btn-quiet btn-sm" onClick={() => { retried.current = false; setState({ k: 'loading' }); void load(); }}>{labels.retry}</button>}
      </div>
    );
  }
  const mark = `Magic Needle · ${state.watermark}`;
  const [left, top] = SPOTS[spot];
  return (
    <>
      <div className={`vsecure${away ? ' away' : ''}`} ref={box} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
        {/* TODO(video): add one <track kind="captions"> per language when caption files exist. */}
        <video ref={video} src={state.url} aria-label={title} controls playsInline preload="metadata" controlsList="nodownload nofullscreen noremoteplayback" disablePictureInPicture disableRemotePlayback draggable={false}
          onLoadedMetadata={(e) => { if (resumeAt.current) { e.currentTarget.currentTime = resumeAt.current; void e.currentTarget.play().catch(() => {}); } }}
          onTimeUpdate={(e) => { if (e.currentTarget.currentTime) resumeAt.current = e.currentTarget.currentTime; }}
          onPlaying={() => { retried.current = false; }} onError={onError} />
        <span className="vmark" aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, transform: `translate(-${left}%, -${top}%)` }}>{mark}</span>
        {away && <p className="vaway" role="status">{labels.away}</p>}
        {canFull && <button type="button" className="vfull" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())}>{labels.full}</button>}
      </div>
      <p className="fine">{labels.notice}</p>
    </>
  );
}
