'use client';

import { useEffect, useRef, useState } from 'react';

const ROOMS = [
  { id: 'bedroom', label: 'غرفة النوم', photo: '/photos/r19751426.jpg', d: 'M6 8 h30 v24 h-30 z' },
  { id: 'living', label: 'المعيشة', photo: '/photos/stage-living.jpg', d: 'M6 32 h38 v30 h-38 z' },
  { id: 'kitchen', label: 'المطبخ', photo: '/photos/r19227245.jpg', d: 'M44 32 h30 v30 h-30 z' },
  { id: 'terrace', label: 'التراس', photo: '/photos/r18331431.jpg', d: 'M36 8 h38 v24 h-38 z' },
];

export default function PlanStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      setProgress(p);
      setActive(Math.min(ROOMS.length - 1, Math.floor(p * ROOMS.length * 0.999)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  return (
    <div className="plan-stage" ref={wrap}>
      <div className="plan-sticky">
        <div className="plan-col">
          <svg viewBox="0 0 80 70" className="plan-svg" role="img" aria-label="مخطط الشقة من أعلى">
            <defs>
              <radialGradient id="pool" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFC178" stopOpacity="0.95" />
                <stop offset="70%" stopColor="#EE8F2B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#EE8F2B" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="spill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFD9A8" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FFD9A8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect x="4" y="6" width="72" height="58" fill="none" stroke="rgba(243,238,230,.5)" strokeWidth="0.5" />
            {ROOMS.map((r, i) => (
              <g key={r.id} className={`plan-room${i <= active ? ' lit' : ''}`}>
                <path d={r.d} fill={i <= active ? 'url(#pool)' : 'rgba(255,255,255,.03)'} />
                <path d={r.d} fill="none" stroke={i === active ? '#EE8F2B' : 'rgba(243,238,230,.35)'} strokeWidth={i === active ? 0.6 : 0.35} />
                <text x={r.id === 'living' ? 25 : r.id === 'kitchen' ? 59 : r.id === 'bedroom' ? 21 : 55} y={r.id === 'bedroom' || r.id === 'terrace' ? 21 : 49} textAnchor="middle" className="plan-label">{r.label}</text>
              </g>
            ))}
            <rect x="4" y="6" width="72" height="58" fill="none" stroke="rgba(243,238,230,.25)" strokeWidth="0.25" />
          </svg>
          <div className="plan-rail" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} /></div>
        </div>
        <div className="plan-photo">
          {ROOMS.map((r, i) => (
            <img key={r.id} src={r.photo} alt={`${r.label} — صورة توضيحية`} className={i === active ? 'on' : ''} width={1600} height={1067} loading="lazy" />
          ))}
          <span className="plan-cap">{ROOMS[active].label}</span>
        </div>
      </div>
    </div>
  );
}
