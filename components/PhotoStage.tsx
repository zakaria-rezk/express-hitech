'use client';

import { useMemo, useState } from 'react';
import type { Locale } from '@/lib/copy';

type Device = 'lights' | 'ac' | 'blinds' | 'screen' | 'security';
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
};

// Every coordinate is a fraction of the photograph itself, never of the screen.
// The frame keeps the photo's aspect ratio and crops it to fill the viewport, so
// a hotspot lands on the same object at 390 as at 1440.
const ROOMS: Room[] = [
  {
    id: 'living', ar: 'المعيشة', en: 'Living room', photo: '/photos/stage-living.jpg', ratio: 1600 / 1068,
    defaults: { lights: false, ac: false, blinds: true, screen: false, security: true },
    devices: ['lights', 'blinds', 'screen'],
    spots: [
      { d: 'lights', x: 0.067, y: 0.47 },
      { d: 'blinds', x: 0.600, y: 0.200, w: 0.285, h: 0.545, clip: 'polygon(0% 6.4%, 100% 0%, 100% 89%, 0% 100%)' },
      { d: 'screen', x: 0.245, y: 0.405, w: 0.09, h: 0.165 },
    ],
  },
  {
    id: 'bedroom', ar: 'غرفة النوم', en: 'Bedroom', photo: '/photos/r19751426.jpg', ratio: 1313 / 875,
    defaults: { lights: false, ac: false, blinds: true, screen: false, security: true },
    devices: ['lights', 'blinds', 'screen', 'security'],
    spots: [
      { d: 'lights', x: 0.485, y: 0.515 },
      { d: 'screen', x: 0.045, y: 0.22, w: 0.10, h: 0.17 },
      { d: 'security', x: 0.674, y: 0.47 },
    ],
  },
  {
    id: 'kitchen', ar: 'المطبخ', en: 'Kitchen', photo: '/photos/r19227245.jpg', ratio: 1313 / 875,
    defaults: { lights: true, ac: false, blinds: true, screen: false, security: true },
    devices: ['lights', 'blinds'],
    spots: [
      { d: 'blinds', x: 0.0, y: 0.0, w: 0.155, h: 0.62, clip: 'polygon(0% 0%, 100% 0%, 100% 96%, 0% 100%)' },
    ],
  },
  {
    id: 'terrace', ar: 'التراس', en: 'Terrace', photo: '/photos/r18331431.jpg', ratio: 1336 / 860,
    defaults: { lights: true, ac: false, blinds: true, screen: false, security: true },
    devices: ['lights', 'blinds'],
    spots: [
      { d: 'lights', x: 0.43, y: 0.42 },
    ],
  },
];

const DEVICES: { id: Device; ar: string; en: string }[] = [
  { id: 'lights', ar: 'الإضاءة', en: 'Lights' },
  { id: 'ac', ar: 'التكييف', en: 'Air conditioning' },
  { id: 'blinds', ar: 'الستائر', en: 'Blinds' },
  { id: 'screen', ar: 'الشاشة', en: 'Screen' },
  { id: 'security', ar: 'الأمان', en: 'Security' },
];

const SCENES: { id: string; ar: string; en: string; set: Record<Device, boolean> }[] = [
  { id: 'morning', ar: 'الصباح', en: 'Morning', set: { lights: false, ac: false, blinds: true, screen: false, security: true } },
  { id: 'evening', ar: 'المساء', en: 'Evening', set: { lights: true, ac: true, blinds: false, screen: true, security: true } },
  { id: 'away', ar: 'وضع الغياب', en: 'Away', set: { lights: false, ac: false, blinds: false, screen: false, security: true } },
];

const COPY = {
  ar: { room: 'الغرفة', note: 'الصورة حقيقية، والحالات تمثيلية', devices: 'الأجهزة', scenes: 'المشاهد', on: 'مفتوح', off: 'مغلق' },
  en: { room: 'Room', note: 'A real photograph; the states are illustrative', devices: 'Devices', scenes: 'Scenes', on: 'On', off: 'Off' },
};

export default function PhotoStage({ locale = 'ar' }: { locale?: Locale }) {
  const t = COPY[locale];
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const room = useMemo(() => ROOMS.find((r) => r.id === roomId) ?? ROOMS[0], [roomId]);
  const [states, setStates] = useState<Record<string, Record<Device, boolean>>>(() =>
    Object.fromEntries(ROOMS.map((r) => [r.id, { ...r.defaults }])));
  const on = states[room.id];
  const set = (d: Device, v?: boolean) =>
    setStates((s) => ({ ...s, [room.id]: { ...s[room.id], [d]: v ?? !s[room.id][d] } }));
  const spot = (d: Device) => room.spots.find((s) => s.d === d);
  const pct = (n: number) => `${n * 100}%`;

  return (
    <div className="stage photo-stage">
      <div className="photo-box" style={{ aspectRatio: `${room.ratio}` }}>
        <img className="photo-img" src={room.photo} alt={`${room[locale]} — ${t.note}`} width={1600} height={1068} />

        {/* ambient level: off is a touch cooler and darker, on lifts it warm */}
        <div className="fx ambient-off" data-on={!on.lights} />
        <div className="fx ambient-on" data-on={on.lights} />

        {/* lights: warm pool from the fixture, and the shadow it throws */}
        {spot('lights') && (
          <>
            <div className="fx warm-wash" data-on={on.lights} />
            <div
              className="fx lamp-pool"
              data-on={on.lights}
              style={{ background: `radial-gradient(7% 11% at ${pct(spot('lights')!.x)} ${pct(spot('lights')!.y)}, rgba(255,238,198,.95), rgba(255,196,120,.45) 42%, transparent 76%)` }}
            />
            <div
              className="fx lamp-shadow"
              data-on={on.lights}
              style={{ background: `radial-gradient(22% 18% at ${pct(spot('lights')!.x + 0.08)} ${pct(spot('lights')!.y + 0.32)}, rgba(0,0,0,.42), transparent 72%)` }}
            />
          </>
        )}

        {/* blinds: a fabric sheet in the glass's own perspective, travelling from the headrail */}
        {spot('blinds') && (
          <div
            className="blinds-clip"
            aria-hidden="true"
            style={{
              left: pct(spot('blinds')!.x), top: pct(spot('blinds')!.y),
              width: pct(spot('blinds')!.w ?? 0.2), height: pct(spot('blinds')!.h ?? 0.3),
              clipPath: spot('blinds')!.clip,
            }}
          >
            <div className="blinds-sheet" data-on={!on.blinds} />
          </div>
        )}

        {/* the daylight drops as the fabric covers the glass, not before */}
        <div className="blinds-veil" data-on={!on.blinds} aria-hidden="true" />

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

        {/* AC: the top of the room goes cooler in the highlights */}
        {spot('ac') && (
          <div
            className="fx ac-wash"
            data-on={on.ac}
            style={{ background: `linear-gradient(180deg, rgba(178,214,255,.22) 0%, rgba(178,214,255,.08) 26%, transparent 46%)` }}
          />
        )}

        {/* security: a live red indicator, and the room settles slightly darker */}
        {spot('security') && (
          <>
            <div className="fx security-dim" data-on={on.security} />
            <span
              className="security-led"
              data-on={on.security}
              style={{ left: pct(spot('security')!.x), top: pct(spot('security')!.y) }}
              aria-hidden="true"
            />
          </>
        )}

        {DEVICES.map((d) => {
          const s = spot(d.id);
          if (!s || d.id === 'blinds') return null;
          return (
            <button
              key={d.id}
              type="button"
              className="hotspot"
              style={{ left: pct(s.x + (s.w ? s.w / 2 : 0)), top: pct(s.y + (s.h ? s.h / 2 : 0)) }}
              aria-pressed={on[d.id]}
              aria-label={`${d[locale]}: ${on[d.id] ? t.on : t.off}`}
              onClick={() => set(d.id)}
            >
              <span className="hs-ring" aria-hidden="true" />
              <span className="hs-label">{d[locale]}</span>
            </button>
          );
        })}
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="rooms" role="tablist" aria-label={t.room}>
            {ROOMS.map((r) => (
              <button key={r.id} role="tab" aria-selected={r.id === room.id} className="room-btn" onClick={() => setRoomId(r.id)}>
                {r[locale]}
              </button>
            ))}
          </div>
          <span className="panel-note">{t.note}</span>
        </div>

        <div className="scenes" role="group" aria-label={t.scenes}>
          {SCENES.map((s) => (
            <button key={s.id} type="button" className="scene-btn" onClick={() => setStates((st) => ({ ...st, [room.id]: { ...s.set } }))}>
              {s[locale]}
            </button>
          ))}
        </div>

        <div className="switches" role="group" aria-label={t.devices}>
          {DEVICES.filter((d) => room.devices.includes(d.id)).map((d) => (
            <button
              key={d.id}
              type="button"
              role="switch"
              aria-checked={on[d.id]}
              className="switch-row"
              onClick={() => set(d.id)}
            >
              <span className="sw-name">{d[locale]}</span>
              <span className="sw-track" aria-hidden="true"><span className="sw-knob" /></span>
              <span className="sw-state">{on[d.id] ? t.on : t.off}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
