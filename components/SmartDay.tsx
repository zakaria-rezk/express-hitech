'use client';

import { useEffect, useMemo, useState } from 'react';
import { copy, type Locale } from '@/lib/copy';

type Grade = { t: number; b: number; c: number; s: number; sep: number; warm: number; cool: number; night: number; lamp: number };

// One grade per stop of the day. The photograph is never replaced: it is graded,
// and the lamps that are already in the photograph are lifted in place.
const GRADE: Grade[] = [
  { t: 0.0, b: 0.72, c: 1.03, s: 0.82, sep: 0.02, warm: 0.0, cool: 0.3, night: 0.26, lamp: 0.0 },
  { t: 0.142857, b: 1.05, c: 1.0, s: 1.0, sep: 0.0, warm: 0.05, cool: 0.0, night: 0.0, lamp: 0.0 },
  { t: 0.4, b: 1.07, c: 1.02, s: 0.95, sep: 0.0, warm: 0.0, cool: 0.03, night: 0.0, lamp: 0.0 },
  { t: 0.714286, b: 0.8, c: 1.05, s: 1.06, sep: 0.07, warm: 0.38, cool: 0.0, night: 0.14, lamp: 0.62 },
  { t: 0.857143, b: 0.5, c: 1.08, s: 1.0, sep: 0.04, warm: 0.2, cool: 0.0, night: 0.55, lamp: 0.34 },
  { t: 1.0, b: 0.3, c: 1.12, s: 0.86, sep: 0.0, warm: 0.08, cool: 0.2, night: 0.78, lamp: 0.13 },
];

const LAMPS =
  'radial-gradient(26% 30% at 51.5% 14%, #000 0%, rgba(0,0,0,.62) 44%, transparent 76%), radial-gradient(12% 21% at 7.2% 48%, #000 0%, rgba(0,0,0,.5) 46%, transparent 82%), radial-gradient(9% 15% at 46.9% 49%, #000 0%, transparent 84%)';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);

function clock(t: number, locale: Locale) {
  const total = 6 * 60 + t * 17.5 * 60;
  const h24 = Math.min(23, Math.floor(total / 60));
  const m = Math.min(59, Math.round(total % 60));
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(m).padStart(2, '0');
  if (locale === 'ar') return `${arNum(h)}:${arNum(mm)} ${h24 < 12 ? 'ص' : 'م'}`;
  return `${h}:${mm} ${h24 < 12 ? 'am' : 'pm'}`;
}

// ticks carry the hour only: six full times do not fit a phone track
function hourTick(t: number, locale: Locale) {
  const total = 6 * 60 + t * 17.5 * 60;
  const h24 = Math.min(23, Math.floor(total / 60));
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  if (locale === 'ar') return `${arNum(h)}${h24 < 12 ? 'ص' : 'م'}`;
  return `${h}${h24 < 12 ? 'am' : 'pm'}`;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function sample(t: number): Grade {
  let i = 0;
  while (i < GRADE.length - 2 && t > GRADE[i + 1].t) i += 1;
  const a = GRADE[i];
  const b = GRADE[i + 1];
  const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
  return {
    t,
    b: lerp(a.b, b.b, k),
    c: lerp(a.c, b.c, k),
    s: lerp(a.s, b.s, k),
    sep: lerp(a.sep, b.sep, k),
    warm: lerp(a.warm, b.warm, k),
    cool: lerp(a.cool, b.cool, k),
    night: lerp(a.night, b.night, k),
    lamp: lerp(a.lamp, b.lamp, k),
  };
}

export default function SmartDay({ locale }: { locale: Locale }) {
  const d = copy[locale].smart.day;
  const [t, setT] = useState(0.7);

  // open the page at the visitor's own hour: the house is where the day is
  useEffect(() => {
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    setT(Math.max(0, Math.min(1, (h - 6) / 17.5)));
  }, []);

  const g = useMemo(() => sample(t), [t]);
  const active = useMemo(() => {
    let idx = 0;
    GRADE.forEach((s, i) => { if (t + 0.0005 >= s.t) idx = i; });
    return idx;
  }, [t]);
  const scene = d.scenes[active];
  const securityValue = scene.security === 'armed' ? d.values.armed : d.values.open;

  return (
    <section className="sec sh-day" id="day" aria-labelledby="day-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{d.label}</p>
          <div>
            <h2 className="sec-title" id="day-title" data-reveal>{d.title}</h2>
            <p className="lead sec-lead" data-reveal>{d.lead}</p>
          </div>
        </div>
      </div>

      <div className="wrap sd-grid">
        <div className="sd-stage">
          <div className="sd-box">
            <div className="sd-frame">
              <img
                className="sd-img"
                src="/photos/stage-living.jpg"
                srcSet="/photos/stage-living-900.jpg 900w, /photos/stage-living.jpg 1600w"
                sizes="(max-width: 900px) 100vw, 60vw"
                alt={locale === 'ar' ? 'غرفة معيشة حقيقية، والنور بيتغيّر مع الوقت' : 'A real living room, its light changing with the hour'}
                width={1600}
                height={1068}
                fetchPriority="high"
                style={{ filter: `brightness(${g.b.toFixed(3)}) contrast(${g.c.toFixed(3)}) saturate(${g.s.toFixed(3)}) sepia(${g.sep.toFixed(3)})` }}
              />
              <img
                className="sd-lit"
                src="/photos/stage-living-900.jpg"
                alt=""
                aria-hidden="true"
                style={{
                  opacity: g.lamp,
                  maskImage: LAMPS,
                  WebkitMaskImage: LAMPS,
                }}
              />
              <div className="sd-tint sd-cool" style={{ opacity: g.cool }} aria-hidden="true" />
              <div className="sd-tint sd-warm" style={{ opacity: g.warm }} aria-hidden="true" />
              <div className="sd-tint sd-night" style={{ opacity: g.night }} aria-hidden="true" />
            </div>
          </div>
          <p className="sd-note">{d.photoNote}</p>
        </div>

        <div className="sd-control">
          <div className="sd-now">
            <span className="sd-scene">{scene.name}</span>
            <span className="sd-clock">{clock(t, locale)}</span>
          </div>
          <p className="sd-line">{scene.line}</p>

          <div className="sd-track">
            <div className="sd-rail" aria-hidden="true"><span style={{ width: `${t * 100}%` }} /></div>
            <input
              className="sd-range"
              type="range"
              min={0}
              max={1000}
              step={1}
              value={Math.round(t * 1000)}
              onChange={(e) => setT(Number(e.target.value) / 1000)}
              aria-label={d.label}
              aria-valuetext={`${clock(t, locale)} — ${scene.name}`}
            />
            <div className="sd-ticks">
              {GRADE.map((s, i) => (
                <button
                  key={s.t}
                  type="button"
                  className={`sd-tick${i === active ? ' is-on' : ''}`}
                  style={{ insetInlineStart: `${s.t * 100}%` }}
                  onClick={() => setT(s.t)}
                >
                  <span className="sd-tick-dot" aria-hidden="true" />
                  <span className="sd-tick-t">{hourTick(s.t, locale)}</span>
                </button>
              ))}
            </div>
          </div>

          <dl className="sd-reads">
            <div><dt>{d.readouts.lights}</dt><dd>{scene.lights}</dd></div>
            <div><dt>{d.readouts.climate}</dt><dd>{scene.climate}</dd></div>
            <div><dt>{d.readouts.security}</dt><dd>{securityValue}</dd></div>
            <div><dt>{d.readouts.audio}</dt><dd>{scene.audio}</dd></div>
          </dl>

          <div className="sd-log">
            <p className="sd-log-label">{d.logLabel}</p>
            <ol>
              {d.scenes.map((s, i) => (
                <li key={s.id} className={`${i <= active ? 'is-past' : ''}${i === active ? ' is-now' : ''}`}>
                  <span className="sd-log-t">{clock(GRADE[i].t, locale)}</span>
                  <span className="sd-log-d">{s.line}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
