'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { copy, type Locale } from '@/lib/copy';
import { scenes, sceneIds, roomIds, pct, type SceneId, type RoomId } from '@/lib/scenes';
import type { AnimValues } from './Room3D';

const Room3D = dynamic(() => import('./Room3D'), { ssr: false });

type Props = { locale: Locale };

const initialScene: SceneId = 'evening';

export default function Demo({ locale }: Props) {
  const t = copy[locale].demo;
  const [scene, setScene] = useState<SceneId>(initialScene);
  const [room, setRoom] = useState<RoomId>('living');
  const [inView, setInView] = useState(false);
  const [gl, setGl] = useState<'unknown' | 'ok' | 'none'>('unknown');
  const [lowPower, setLowPower] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const holdRef = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimValues>({
    light: scenes[initialScene].light,
    shade: scenes[initialScene].shade,
    audio: scenes[initialScene].audio,
    day: scenes[initialScene].day,
  });
  const num = useRef({ light: scenes[initialScene].light, shade: scenes[initialScene].shade, audio: scenes[initialScene].audio });
  const cells = useRef<Record<'light' | 'shade' | 'audio', HTMLSpanElement | null>>({ light: null, shade: null, audio: null });
  const first = useRef(true);

  /* capability + lazy mount */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 820px)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
    setLowPower(reduced || small || cores <= 4 || mem <= 4);
    let ok = false;
    try {
      const c = document.createElement('canvas');
      ok = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      ok = false;
    }
    setGl(ok ? 'ok' : 'none');
    const el = holdRef.current;
    if (!el || !('IntersectionObserver' in window)) { setInView(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        const go = () => window.setTimeout(() => setInView(true), 700);
        if ('requestIdleCallback' in window) (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(go);
        else go();
      }
    }, { rootMargin: '0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* follow the page theme so the room reads correctly in both */
  useEffect(() => {
    const read = () => setTheme((document.documentElement.getAttribute('data-theme') as 'dark' | 'light') || 'dark');
    read();
    const onChange = (e: Event) => setTheme((e as CustomEvent<'dark' | 'light'>).detail);
    window.addEventListener('eh-theme', onChange);
    return () => window.removeEventListener('eh-theme', onChange);
  }, []);

  /* choreograph the scene */
  useEffect(() => {
    const s = scenes[scene];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduced || first.current ? 0 : 1.25;
    first.current = false;
    const tl = gsap.timeline();
    tl.to(anim.current, { light: s.light, shade: s.shade, audio: s.audio, day: s.day, duration: dur, ease: 'power2.inOut' }, 0);
    tl.to(num.current, {
      light: s.light, shade: s.shade, audio: s.audio, duration: dur, ease: 'power2.inOut',
      onUpdate: () => {
        const { light, shade, audio } = num.current;
        if (cells.current.light) cells.current.light.textContent = pct(light);
        if (cells.current.shade) cells.current.shade.textContent = pct(shade);
        if (cells.current.audio) cells.current.audio.textContent = pct(audio);
      },
    }, 0);
    document.documentElement.style.setProperty('--amb-1', s.amb1);
    document.documentElement.style.setProperty('--amb-2', s.amb2);
    return () => { tl.kill(); };
  }, [scene]);

  const pick = useCallback((group: 'room' | 'scene', dir: 1 | -1, current: string) => {
    const list: string[] = group === 'room' ? roomIds : sceneIds;
    const i = list.indexOf(current);
    const next = list[(i + dir + list.length) % list.length];
    if (group === 'room') setRoom(next as RoomId); else setScene(next as SceneId);
    const el = document.getElementById(`${group}-${next}`);
    el?.focus();
  }, []);

  const keyHandler = (group: 'room' | 'scene') => (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const rtl = locale === 'ar';
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); pick(group, rtl ? -1 : 1, id); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); pick(group, rtl ? 1 : -1, id); }
  };

  const status = useMemo(() => t.status[scene].replace('{room}', t.rooms[room]), [scene, room, t]);

  return (
    <div className="demo-grid" data-scene={scene} data-room={room}>
      <div className="demo-stage">
        <div className="stage-bar">
          <span className="stage-dot" aria-hidden="true" />
          <span className="stage-name">{t.rooms[room]}</span>
          <span className="stage-sep">·</span>
          <span>{t.scenes[scene]}</span>
          <span className="stage-chips">
            {scene === 'away' && <span className="chip armed"><i className="led" />{t.armed}</span>}
            {scene !== 'away' && scene !== 'morning' && (
              <span className="chip" aria-hidden="true"><span className="eq"><i /><i /><i /></span></span>
            )}
          </span>
        </div>

        <div className="canvas-hold" ref={holdRef}>
          {inView && gl === 'ok' ? (
            <Room3D room={room} scene={scene} v={anim} lowPower={lowPower} theme={theme} />
          ) : (
            <img className="poster" src={`/room-${scene}.jpg`} alt={t.fallback.replace('{scene}', t.scenes[scene])} width={1280} height={800} />
          )}
          <span className="hint">{t.drag}</span>
        </div>

        <div className="readouts">
          {(['light', 'shade', 'audio'] as const).map((k) => (
            <div className="ro" key={k}>
              <span className="ro-k">{t.readouts[k]}</span>
              <span className="ro-v" ref={(el) => { cells.current[k] = el; }}>{pct(scenes[initialScene][k])}</span>
            </div>
          ))}
        </div>
        <p className="status" aria-live="polite">
          <span className="status-dot" aria-hidden="true" />
          <span>{status}</span>
        </p>
      </div>

      <div className="rail">
        <div>
          <p className="rail-label" id="rooms-label">{t.roomLabel}</p>
          <div className="rooms" role="radiogroup" aria-labelledby="rooms-label">
            {roomIds.map((id) => (
              <button
                key={id}
                id={`room-${id}`}
                role="radio"
                aria-checked={room === id}
                tabIndex={room === id ? 0 : -1}
                className="room-btn"
                onClick={() => setRoom(id)}
                onKeyDown={(e) => keyHandler('room')(e, id)}
              >
                <RoomIcon id={id} />
                {t.rooms[id]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="rail-label" id="scenes-label">{t.sceneLabel}</p>
          <div className="scenes" role="radiogroup" aria-labelledby="scenes-label">
            {sceneIds.map((id) => (
              <button
                key={id}
                id={`scene-${id}`}
                role="radio"
                aria-checked={scene === id}
                tabIndex={scene === id ? 0 : -1}
                className="scene-btn"
                onClick={() => setScene(id)}
                onKeyDown={(e) => keyHandler('scene')(e, id)}
              >
                {t.scenes[id]}
              </button>
            ))}
          </div>
        </div>
        <p className="rail-foot">{t.hint}</p>
      </div>
    </div>
  );
}

function RoomIcon({ id }: { id: RoomId }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg className="room-ico" viewBox="0 0 24 24" aria-hidden="true">
      {id === 'living' && <><path d="M4 13V9.5A1.5 1.5 0 0 1 5.5 8h13A1.5 1.5 0 0 1 20 9.5V13" {...common} /><path d="M3 13.5h18V17H3z" {...common} /><path d="M6 17v2M18 17v2" {...common} /></>}
      {id === 'bedroom' && <><path d="M3 16V9m0 4h18v3" {...common} /><path d="M6 12.5V10h6v2.5" {...common} /><path d="M21 16v2M3 18v-2" {...common} /></>}
      {id === 'kitchen' && <><path d="M4 10h16v9H4z" {...common} /><path d="M4 14h16M9 10v4" {...common} /></>}
      {id === 'terrace' && <><path d="M3 12h18M6 12v8M18 12v8" {...common} /><path d="M3 8h18l-2-3H5z" {...common} /></>}
    </svg>
  );
}
