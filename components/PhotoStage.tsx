'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/lib/copy';

type Device = 'lights' | 'ac' | 'blinds' | 'screen' | 'security' | 'camera' | 'alarm' | 'music';
type Spot = { d: Device; x: number; y: number; w?: number; h?: number; clip?: string };

type Room = {
  id: string;
  ar: string;
  en: string;
  photo: string;
  ratio: number;
  defaults: Record<Device, boolean>;
  // switches in the panel; a ring is drawn only where a spot marks a real object
  devices: Device[];
  spots: Spot[];
  mCrop: string;
  photoClosed?: string;
};

// Every coordinate is a fraction of the photograph itself, never of the screen.
// The frame keeps the photo's aspect ratio and crops it to fill the viewport, so
// a hotspot lands on the same object at 390 as at 1440.
const ROOMS: Room[] = [
  {
    id: 'living', ar: 'المعيشة', en: 'Living room', photo: '/photos/stage-living.jpg', ratio: 1600 / 1068, mCrop: '34% 46%', photoClosed: '/photos/living-closed.jpg',
    defaults: { lights: false, ac: false, blinds: true, screen: false, security: true, camera: false, alarm: false, music: false },
    devices: ['lights', 'ac', 'blinds', 'screen', 'camera', 'alarm', 'music'],
    spots: [
      { d: 'lights', x: 0.067, y: 0.47 },
      { d: 'ac', x: 0.33, y: 0.115 },
      { d: 'blinds', x: 0.600, y: 0.200, w: 0.285, h: 0.545, clip: 'polygon(0% 6.4%, 100% 0%, 100% 89%, 0% 100%)' },
      { d: 'screen', x: 0.245, y: 0.405, w: 0.09, h: 0.165 },
    ],
  },
  {
    id: 'bedroom', ar: 'غرفة النوم', en: 'Bedroom', photo: '/photos/r19751426.jpg', ratio: 1313 / 875, mCrop: '42% 46%',
    defaults: { lights: false, ac: false, blinds: true, screen: false, security: true, camera: false, alarm: false, music: false },
    devices: ['lights', 'blinds', 'screen', 'security', 'music'],
    spots: [
      { d: 'lights', x: 0.485, y: 0.515 },
      { d: 'screen', x: 0.045, y: 0.22, w: 0.10, h: 0.17 },
      { d: 'security', x: 0.674, y: 0.47 },
    ],
  },
  {
    id: 'kitchen', ar: 'المطبخ', en: 'Kitchen', photo: '/photos/r19227245.jpg', ratio: 1313 / 875, mCrop: '18% 46%',
    defaults: { lights: true, ac: false, blinds: true, screen: false, security: true, camera: false, alarm: false, music: false },
    devices: ['lights', 'blinds'],
    spots: [
      { d: 'blinds', x: 0.0, y: 0.0, w: 0.155, h: 0.62, clip: 'polygon(0% 0%, 100% 0%, 100% 96%, 0% 100%)' },
    ],
  },
  {
    id: 'terrace', ar: 'التراس', en: 'Terrace', photo: '/photos/r18331431.jpg', ratio: 1336 / 860, mCrop: '44% 46%',
    defaults: { lights: true, ac: false, blinds: true, screen: false, security: true, camera: false, alarm: false, music: false },
    devices: ['lights', 'blinds', 'music'],
    spots: [
      { d: 'lights', x: 0.43, y: 0.42 },
    ],
  },
];

const DEVICES: { id: Device; ar: string; en: string }[] = [
  { id: 'lights', ar: 'الإضاءة', en: 'Lighting' },
  { id: 'ac', ar: 'التكييف', en: 'Air conditioning' },
  { id: 'blinds', ar: 'الستائر', en: 'Blinds' },
  { id: 'screen', ar: 'الشاشة', en: 'Screen' },
  { id: 'camera', ar: 'الكاميرا', en: 'Camera' },
  { id: 'alarm', ar: 'الإنذار', en: 'Alarm' },
  { id: 'music', ar: 'الموسيقى', en: 'Music' },
  { id: 'security', ar: 'الأمان', en: 'Security' },
];

const SCENES: { id: string; ar: string; en: string; set: Record<Device, boolean>; blinds: number; setpoint: number }[] = [
  { id: 'morning', ar: 'الصباح', en: 'Morning', set: { lights: false, ac: false, blinds: true, screen: false, security: true, camera: false, alarm: false, music: false }, blinds: 0, setpoint: 24 },
  { id: 'evening', ar: 'المساء', en: 'Evening', set: { lights: true, ac: true, blinds: false, screen: true, security: true, camera: false, alarm: false, music: true }, blinds: 100, setpoint: 22 },
  { id: 'away', ar: 'وضع الغياب', en: 'Away', set: { lights: false, ac: false, blinds: false, screen: false, security: true, camera: true, alarm: true, music: false }, blinds: 100, setpoint: 24 },
];

const COPY = {
  ar: { room: 'الغرفة', note: 'الصورة حقيقية، والحالات تمثيلية', devices: 'الأجهزة', scenes: 'المشاهد', on: 'مفتوح', off: 'مغلق', closed: 'مغلق', open: 'مفتوح',
        armed: 'مُسلّح', disarmed: 'غير مُسلّح', locked: 'مقفل', test: 'تجربة الإنذار', soundOn: 'الصوت مفعّل', soundOff: 'الصوت مكتوم', cool: 'بارد', warm: 'دافئ', temp: 'درجة الحرارة' },
  en: { room: 'Room', note: 'A real photograph; the states are illustrative', devices: 'Devices', scenes: 'Scenes', on: 'On', off: 'Off', closed: 'Closed', open: 'Open',
        armed: 'Armed', disarmed: 'Disarmed', locked: 'Locked', test: 'Test siren', soundOn: 'Sound on', soundOff: 'Sound muted', cool: 'Cool', warm: 'Warm', temp: 'Temperature' },
};

export default function PhotoStage({ locale = 'ar' }: { locale?: Locale }) {
  const t = COPY[locale];
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const room = useMemo(() => ROOMS.find((r) => r.id === roomId) ?? ROOMS[0], [roomId]);
  const [states, setStates] = useState<Record<string, Record<Device, boolean>>>(() =>
    Object.fromEntries(ROOMS.map((r) => [r.id, { ...r.defaults }])));
  const on = states[room.id];
  const [setpoint, setSetpoint] = useState(24);
  const [mode, setMode] = useState<'cool' | 'warm'>('cool');
  const [blindPct, setBlindPct] = useState(0);
  const [lightLevel, setLightLevel] = useState(80);
  const [muted, setMuted] = useState(true);
  const [sirenOn, setSirenOn] = useState(false);

  const set = (d: Device, v?: boolean) =>
    setStates((s) => ({ ...s, [room.id]: { ...s[room.id], [d]: v ?? !s[room.id][d] } }));
  const spot = (d: Device) => room.spots.find((s) => s.d === d);
  const pct = (n: number) => `${n * 100}%`;

  // ---- sound: everything is synthesised, nothing is loaded, nothing autoplays ----
  const ac = useRef<AudioContext | null>(null);
  const sirenNodes = useRef<{ osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null>(null);
  const audio = () => {
    if (typeof window === 'undefined') return null;
    if (!ac.current) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac.current = new C();
    }
    if (ac.current.state === 'suspended') void ac.current.resume();
    return ac.current;
  };
  const stopSiren = () => {
    const n = sirenNodes.current;
    if (n && ac.current) {
      const now = ac.current.currentTime;
      n.gain.gain.cancelScheduledValues(now);
      n.gain.gain.setValueAtTime(n.gain.gain.value, now);
      n.gain.gain.linearRampToValueAtTime(0, now + 0.15);
      try { n.osc.stop(now + 0.2); n.lfo.stop(now + 0.2); } catch { /* already stopped */ }
    }
    sirenNodes.current = null;
    setSirenOn(false);
  };
  const click = () => {
    if (muted) return;
    const c = audio(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = 'square'; o.frequency.value = 1180;
    g.gain.setValueAtTime(0.035, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.05);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.06);
  };
  const hum = () => {
    if (muted) return;
    const c = audio(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain(); const f = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(96, c.currentTime);
    o.frequency.linearRampToValueAtTime(124, c.currentTime + 0.5);
    f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.08);
    g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.62);
    o.connect(f).connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.66);
  };
  const startSiren = () => {
    stopSiren();
    const c = audio(); if (!c) return;
    const osc = c.createOscillator(); const gain = c.createGain(); const lfo = c.createOscillator(); const lfoGain = c.createGain();
    osc.type = 'sawtooth';
    // two-tone sweep, the way a real siren climbs and falls
    const now = c.currentTime; const dur = 4.2;
    osc.frequency.setValueAtTime(660, now);
    for (let i = 0; i < 6; i++) {
      osc.frequency.linearRampToValueAtTime(920, now + i * 0.7 + 0.35);
      osc.frequency.linearRampToValueAtTime(660, now + i * 0.7 + 0.7);
    }
    lfo.type = 'sine'; lfo.frequency.value = 5.2; lfoGain.gain.value = 0.035;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.12);
    gain.gain.setValueAtTime(0.14, now + dur - 0.25);
    gain.gain.linearRampToValueAtTime(0.0001, now + dur);
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(c.destination);
    osc.start(now); lfo.start(now); osc.stop(now + dur + 0.1); lfo.stop(now + dur + 0.1);
    sirenNodes.current = { osc, lfo, gain };
    setSirenOn(true);
    window.setTimeout(() => { if (sirenNodes.current?.osc === osc) stopSiren(); }, dur * 1000 + 120);
  };

  // the siren never outlives the section, the mute, or the room
  useEffect(() => () => stopSiren(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stopSiren(); }, [roomId]); // eslint-disable-line react-hooks/exhaustive-deps
  // muting stops the siren, but unmuting (which the test button does) must not
  useEffect(() => { if (muted) stopSiren(); }, [muted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hide = () => stopSiren();
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    try { const v = localStorage.getItem('eh-muted'); if (v) setMuted(v === '1'); } catch { /* private mode */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem('eh-muted', muted ? '1' : '0'); } catch { /* private mode */ }
  }, [muted]);

  const acDelta = mode === 'cool' ? Math.max(0, 24 - setpoint) : Math.max(0, setpoint - 24);
  const acStrength = Math.min(1, acDelta / 8);
  const blindFrac = blindPct / 100;

  return (
    <div className="stage photo-stage">
      <div className="photo-box" data-closed={room.photoClosed ? blindFrac > 0.45 : false} style={{ aspectRatio: `${room.ratio}`, ["--m-crop" as string]: room.mCrop }}>
        <img
          className="photo-img"
          src={room.photo}
          srcSet={room.id === 'living' ? '/photos/stage-living-900.jpg 900w, /photos/stage-living.jpg 1600w' : undefined}
          sizes={room.id === 'living' ? '100vw' : undefined}
          alt={`${room[locale]} — ${t.note}`}
          width={1600}
          height={1068}
          fetchPriority={room.id === 'living' ? 'high' : 'auto'}
          loading={room.id === 'living' ? 'eager' : 'lazy'}
          decoding="async"
        />
        {room.photoClosed && (
          <img
            className="photo-img photo-closed"
            src={room.photoClosed}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            style={{ opacity: blindFrac }}
          />
        )}

        {/* ambient level: off is a touch cooler and darker, on lifts it warm */}
        <div className="fx ambient-off" data-on={!on.lights} />
        <div className="fx ambient-on" data-on={on.lights} style={{ opacity: on.lights ? lightLevel / 100 : 0 }} />

        {/* lights: the pool from the fixture, and the shadow it throws */}
        {spot('lights') && (
          <>
            <div className="fx warm-wash" data-on={on.lights} style={{ opacity: on.lights ? lightLevel / 100 : 0 }} />
            <div
              className="fx lamp-pool"
              data-on={on.lights}
              style={{ opacity: on.lights ? lightLevel / 100 : 0, background: `radial-gradient(7% 11% at ${pct(spot('lights')!.x)} ${pct(spot('lights')!.y)}, rgba(255,238,198,.95), rgba(255,196,120,.45) 42%, transparent 76%)` }}
            />
            <div
              className="fx lamp-shadow"
              data-on={on.lights}
              style={{ background: `radial-gradient(22% 18% at ${pct(spot('lights')!.x + 0.08)} ${pct(spot('lights')!.y + 0.32)}, rgba(0,0,0,.42), transparent 72%)` }}
            />
          </>
        )}

        {/* air conditioning: a ceiling diffuser, a cold haze falling from it, and the
            colour temperature of the whole room moving with the set point */}
        {spot('ac') && (
          <>
            <div
              className="fx ac-haze"
              data-on={on.ac}
              style={{ opacity: on.ac ? 0.35 + acStrength * 0.5 : 0, background: `radial-gradient(38% 46% at ${pct(spot('ac')!.x)} ${pct(spot('ac')!.y + 0.16)}, ${mode === 'cool' ? 'rgba(176,214,255,.42)' : 'rgba(255,206,150,.34)'}, transparent 76%)` }}
            />
            <div
              className="fx ac-temp"
              style={{ opacity: on.ac ? 0.06 + acStrength * 0.22 : 0, background: mode === 'cool' ? '#7FB2FF' : '#FFB86B' }}
            />
          </>
        )}

        {/* blinds: fabric in the glass's own perspective, travelling from the headrail */}
        {spot('blinds') && !room.photoClosed && (
          <div
            className="blinds-clip"
            aria-hidden="true"
            style={{
              left: pct(spot('blinds')!.x), top: pct(spot('blinds')!.y),
              width: pct(spot('blinds')!.w ?? 0.2), height: pct(spot('blinds')!.h ?? 0.3),
              clipPath: spot('blinds')!.clip,
            }}
          >
            <div
              className="blinds-sheet"
              style={{
                transform: `perspective(1400px) rotateY(-3.2deg) skewY(-1.1deg) translateY(${-104 + blindFrac * 104}%)`,
                backgroundPosition: '0 0, 0 0, 0 0, 0 ' + (blindFrac * 30) + '%',
              }}
            />
            <div className="blinds-glow" style={{ opacity: on.blinds ? 0.35 + blindFrac * 0.45 : 0 }} />
          </div>
        )}
        <div className="blinds-veil" data-on={blindFrac > 0.15} style={{ opacity: blindFrac }} aria-hidden="true" />

        {/* screen: the panel plus the light it throws on wall and floor */}
        {spot('screen') && (
          <>
            <div
              className="screen-panel"
              data-on={on.screen}
              style={{ left: pct(spot('screen')!.x), top: pct(spot('screen')!.y), width: pct(spot('screen')!.w ?? 0.1), height: pct(spot('screen')!.h ?? 0.18) }}
            />
            <div
              className="fx screen-spill"
              data-on={on.screen}
              style={{ background: `radial-gradient(26% 20% at ${pct(spot('screen')!.x + 0.05)} ${pct(spot('screen')!.y + 0.22)}, rgba(150,190,255,.26), transparent 74%)` }}
            />
          </>
        )}

        {/* security sensor */}
        {spot('security') && (
          <>
            <div className="fx security-dim" data-on={on.security} />
            <span className="security-led" data-on={on.security} style={{ left: pct(spot('security')!.x), top: pct(spot('security')!.y) }} aria-hidden="true" />
          </>
        )}

        {/* camera recording dot, and the armed alarm settling the frame */}
        {room.devices.includes('camera') && (<>
          <span className="cam-dot" data-on={on.camera} aria-hidden="true" />
          <span className="cam-live" data-on={on.camera} aria-hidden="true">{locale === 'ar' ? 'كاميرا مباشرة' : 'LIVE'}</span>
        </>)}
        {room.devices.includes('alarm') && <div className="fx alarm-dim" data-on={on.alarm} />}
        <div className="fx siren-flash" data-on={sirenOn} />

        {DEVICES.map((d) => {
          const s = spot(d.id);
          if (!s || d.id === 'blinds' || d.id === 'ac') return null;
          return (
            <button
              key={d.id}
              type="button"
              className="hotspot"
              style={{ left: pct(s.x + (s.w ? s.w / 2 : 0)), top: pct(s.y + (s.h ? s.h / 2 : 0)) }}
              aria-pressed={on[d.id]}
              aria-label={`${d[locale]}: ${on[d.id] ? t.on : t.off}`}
              onClick={() => { click(); set(d.id); }}
            >
              <span className="hs-ring" aria-hidden="true" />
              <span className="hs-label">{d[locale]}</span>
            </button>
          );
        })}
      </div>

      <div className="panel">
        {room.devices.includes('alarm') && on.alarm && <span className="panel-alarm" aria-hidden="true" />}
        <div className="panel-head">
          <div className="rooms" role="tablist" aria-label={t.room}>
            {ROOMS.map((r) => (
              <button key={r.id} role="tab" aria-selected={r.id === room.id} className="room-btn" onClick={() => { click(); setRoomId(r.id); }}>
                {r[locale]}
              </button>
            ))}
          </div>
          <span className="panel-note">{t.note}</span>
        </div>

        <div className="scenes" role="group" aria-label={t.scenes}>
          {SCENES.map((s) => (
            <button key={s.id} type="button" className="scene-btn" onClick={() => { click(); setStates((st) => ({ ...st, [room.id]: { ...s.set } })); setBlindPct(s.blinds); setSetpoint(s.setpoint); }}>
              {s[locale]}
            </button>
          ))}
        </div>

        <div className="switches" role="group" aria-label={t.devices}>
          {DEVICES.filter((d) => room.devices.includes(d.id)).map((d) => (
            <div key={d.id} className="switch-row" data-device={d.id}>
              <button
                type="button"
                role="switch"
                aria-checked={on[d.id]}
                className="sw-toggle"
                onClick={() => { click(); if (d.id === 'blinds') { hum(); setBlindPct(blindPct > 50 ? 0 : 100); } else set(d.id); }}
              >
                <span className="sw-name">{d[locale]}</span>
                <span className="sw-track" aria-hidden="true"><span className="sw-knob" /></span>
                <span className="sw-state">
                  {d.id === 'blinds' ? (blindPct > 50 ? t.closed : t.open)
                    : d.id === 'alarm' ? (on.alarm ? t.armed : t.disarmed)
                    : d.id === 'camera' ? (on.camera ? t.on : t.off)
                    : on[d.id] ? t.on : t.off}
                </span>
              </button>

              {d.id === 'ac' && on.ac && (
                <div className="row-ctl">
                  <button type="button" className="ac-step" onClick={() => { click(); setSetpoint((v) => Math.min(30, v + 1)); }} aria-label="+">+</button>
                  <span className="ac-num">{setpoint}°</span>
                  <button type="button" className="ac-step" onClick={() => { click(); setSetpoint((v) => Math.max(16, v - 1)); }} aria-label="−">−</button>
                  <button type="button" className={`mode-chip${mode === 'cool' ? ' is-on' : ''}`} onClick={() => { click(); setMode('cool'); }}>{t.cool}</button>
                  <button type="button" className={`mode-chip${mode === 'warm' ? ' is-on' : ''}`} onClick={() => { click(); setMode('warm'); }}>{t.warm}</button>
                </div>
              )}

              {d.id === 'lights' && on.lights && (
                <div className="row-ctl">
                  <input className="level" type="range" min={20} max={100} value={lightLevel} onChange={(e) => setLightLevel(Number(e.target.value))} aria-label={t.devices} />
                  <span className="ac-num">{lightLevel}%</span>
                </div>
              )}

              {d.id === 'blinds' && (
                <div className="row-ctl">
                  <input className="level" type="range" min={0} max={100} value={blindPct} onChange={(e) => setBlindPct(Number(e.target.value))} onPointerUp={hum} aria-label={t.devices} />
                  <span className="ac-num">{blindPct}%</span>
                </div>
              )}

              {d.id === 'music' && on.music && (
                <span className="eq" aria-hidden="true"><i /><i /><i /><i /><i /></span>
              )}

              {d.id === 'alarm' && on.alarm && (
                <button type="button" className="test-siren" onClick={() => { if (muted) setMuted(false); startSiren(); }}>
                  {t.test}
                </button>
              )}
            </div>
          ))}
        </div>

        <button type="button" className="sound-toggle" aria-pressed={!muted} onClick={() => { setMuted((m) => !m); }}>
          <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span> {muted ? t.soundOff : t.soundOn}
        </button>
      </div>
    </div>
  );
}
