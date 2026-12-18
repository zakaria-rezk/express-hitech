'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { copy, type Locale } from '@/lib/copy';
import { scenes, sceneIds, roomIds, pct, type SceneId, type RoomId } from '@/lib/scenes';
import type { AnimValues } from './House3D';

const Room3D = dynamic(() => import('./House3D'), { ssr: false });

type Props = { locale: Locale };

const initialScene: SceneId = 'evening';

const SCENE_LIT: Record<SceneId, Record<RoomId, number>> = {
  morning: { living: 0, kitchen: 0.12, bedroom: 0, terrace: 0 },
  away: { living: 0, kitchen: 0, bedroom: 0, terrace: 0 },
  evening: { living: 0.85, kitchen: 0.62, bedroom: 0.4, terrace: 0.55 },
  cinema: { living: 0.1, kitchen: 0.05, bedroom: 0.05, terrace: 0.12 },
};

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
    screen: 0,
    climate: 1,
  });
  const [manual, setManual] = useState<string | null>(null);
  const [lit, setLit] = useState<Record<RoomId, number>>({ living: 0, kitchen: 0, bedroom: 0, terrace: 0 });
  const journeyEl = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [beat, setBeat] = useState(0);
  const [journeyDone, setJourneyDone] = useState(false);
  const [zoneLabel, setZoneLabel] = useState<string | null>(null);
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

  /* scroll-scrubbed journey: the scroll is the remote control */
  useEffect(() => {
    const el = journeyEl.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reduced ? true : 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        setBeat(Math.min(6, Math.floor(p * 7)));
        setJourneyDone(p > 0.985);
        const lab = p < 0.12 ? t.journey.labels.house
          : p < 0.26 ? t.journey.labels.gate
          : p < 0.4 ? t.journey.labels.entrance
          : p < 0.58 ? t.rooms.living
          : p < 0.76 ? t.rooms.bedroom
          : p < 0.92 ? t.rooms.terrace
          : t.journey.labels.house;
        setZoneLabel(lab);
        setLit({
          living: p > 0.4 ? Math.min(0.9, (p - 0.4) * 4) : 0,
          kitchen: p > 0.3 ? Math.min(0.6, (p - 0.3) * 3) : 0,
          bedroom: p > 0.55 ? Math.min(0.7, (p - 0.55) * 3) : 0,
          terrace: p > 0.68 ? Math.min(0.75, (p - 0.68) * 3) : 0,
        });
        anim.current.day = p < 0.25 ? 0.75 : Math.max(0.04, 0.75 - (p - 0.25) * 1.1);
        anim.current.screen = p > 0.6 && p < 0.95 ? 0.8 : 0.05;
        anim.current.climate = p > 0.66 ? 1 : 0;
      },
    });
    return () => st.kill();
  }, []);

  /* follow the page theme so the room reads correctly in both */
  useEffect(() => {
    const read = () => setTheme((document.documentElement.getAttribute('data-theme') as 'dark' | 'light') || 'dark');
    read();
    const onChange = (e: Event) => setTheme((e as CustomEvent<'dark' | 'light'>).detail);
    window.addEventListener('eh-theme', onChange);
    return () => window.removeEventListener('eh-theme', onChange);
  }, []);

  const paintNumbers = useCallback(() => {
    const { light, shade, audio } = num.current;
    if (cells.current.light) cells.current.light.textContent = pct(light);
    if (cells.current.shade) cells.current.shade.textContent = pct(shade);
    if (cells.current.audio) cells.current.audio.textContent = pct(audio);
  }, []);

  /* choreograph the scene */
  useEffect(() => {
    const s = scenes[scene];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduced || first.current ? 0 : 1.25;
    first.current = false;
    const tl = gsap.timeline();
    setManual(null);
    const screen = scene === 'cinema' ? 1 : 0;
    const climate = scene === 'away' ? 0 : 1;
    tl.to(anim.current, { light: s.light, shade: s.shade, audio: s.audio, day: s.day, screen, climate, duration: dur, ease: 'power2.inOut' }, 0);
    tl.to(num.current, {
      light: s.light, shade: s.shade, audio: s.audio, duration: dur, ease: 'power2.inOut',
      onUpdate: paintNumbers,
    }, 0);
    document.documentElement.style.setProperty('--amb-1', s.amb1);
    document.documentElement.style.setProperty('--amb-2', s.amb2);
    return () => { tl.kill(); };
  }, [scene, paintNumbers]);

  useEffect(() => {
    const base: Record<RoomId, number> = { ...SCENE_LIT[scene] };
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.9;
    const proxy = { ...lit };
    gsap.to(proxy, {
      ...base, duration: dur, ease: 'power2.inOut',
      onUpdate: () => setLit({ ...proxy }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  const onZone = useCallback((zone: RoomId) => {
    const next = lit[zone] > 0.15 ? 0 : 0.9;
    const proxy = { ...lit };
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.8;
    gsap.to(proxy, { [zone]: next, duration: dur, ease: 'power2.inOut', onUpdate: () => setLit({ ...proxy }) });
    setManual(`${t.rooms[zone]} — ${next > 0 ? t.parts.lampOn : t.parts.lampOff}`);
    setRoom(zone);
  }, [lit, t]);

  const onPart = useCallback((part: 'lamp' | 'blinds' | 'tv' | 'ac') => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduced ? 0 : 0.9;
    const a = anim.current;
    if (part === 'lamp') {
      const on = a.light < 0.2;
      gsap.to(a, { light: on ? 0.8 : 0, duration: dur, ease: 'power2.inOut' });
      gsap.to(num.current, { light: on ? 0.8 : 0, duration: dur, onUpdate: paintNumbers });
      setManual(on ? t.parts.lampOn : t.parts.lampOff);
    } else if (part === 'blinds') {
      const close = a.shade < 0.5;
      gsap.to(a, { shade: close ? 0.92 : 0.08, duration: dur, ease: 'power2.inOut' });
      gsap.to(num.current, { shade: close ? 0.92 : 0.08, duration: dur, onUpdate: paintNumbers });
      setManual(close ? t.parts.blindsClosed : t.parts.blindsOpen);
    } else if (part === 'tv') {
      const on = a.screen < 0.5;
      gsap.to(a, { screen: on ? 1 : 0, duration: dur, ease: 'power2.inOut' });
      setManual(on ? t.parts.tvOn : t.parts.tvOff);
    } else {
      const on = a.climate < 0.5;
      gsap.to(a, { climate: on ? 1 : 0, duration: dur, ease: 'power2.inOut' });
      setManual(on ? t.parts.acOn : t.parts.acOff);
    }
  }, [t, paintNumbers]);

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
    <div className="journey" ref={journeyEl}>
      <div className="journey-sticky">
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
            <Room3D scene={scene} v={anim} lowPower={lowPower} theme={theme} focus={room} onZone={onZone} lit={lit} progress={progressRef} journey={!journeyDone} />
          ) : (
            <img className="poster" src={`/room-${scene}.jpg`} alt={t.fallback.replace('{scene}', t.scenes[scene])} width={1280} height={800} />
          )}
          <span className="hint">{t.drag}</span>
          {zoneLabel && <span className="zone-label" aria-hidden="true">{zoneLabel}</span>}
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
          <span>{manual ?? status}</span>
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
        <p className="rail-foot">{t.tapHint}</p>
      </div>
    </div>
        <div className="beat" aria-live="polite">
          <span className="beat-dot" aria-hidden="true" />
          <span>{journeyDone ? t.journey.end : t.journey.beats[beat]}</span>
        </div>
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
