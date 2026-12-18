'use client';

import { useEffect, useRef, useState } from 'react';

const ROOMS = [
  { id: 'bedroom', label: 'غرفة النوم', photo: '/photos/r19751426.jpg', x: 6, y: 8, w: 30, h: 24, d: 'M6 8 h30 v24 h-30 z', light: [21, 16] },
  { id: 'living', label: 'المعيشة', photo: '/photos/stage-living.jpg', x: 6, y: 32, w: 38, h: 30, d: 'M6 32 h38 v30 h-38 z', light: [25, 45] },
  { id: 'kitchen', label: 'المطبخ', photo: '/photos/r19227245.jpg', x: 44, y: 32, w: 30, h: 30, d: 'M44 32 h30 v30 h-30 z', light: [59, 45] },
  { id: 'terrace', label: 'التراس', photo: '/photos/r18331431.jpg', x: 36, y: 8, w: 38, h: 24, d: 'M36 8 h38 v24 h-38 z', light: [55, 18] },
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
        <div className="plan-wrap">
          <aside className="plan-list" aria-hidden="true">
            {ROOMS.map((r, i) => (
              <span key={r.id} className={i === active ? 'on' : i < active ? 'done' : ''}>{r.label}</span>
            ))}
          </aside>
          <div className="plan-hero">
          <svg viewBox="0 0 80 70" className="plan-svg" role="img" aria-label="مخطط البيت من أعلى، وكل غرفة تنوّر بصورتها">
            <defs>
              {ROOMS.map((r) => (
                <clipPath key={r.id} id={`clip-${r.id}`}>
                  <path d={r.d} />
                </clipPath>
              ))}
              {ROOMS.map((r) => (
                <radialGradient key={`g-${r.id}`} id={`light-${r.id}`} cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#FFD9A0" stopOpacity="0.55" />
                  <stop offset="55%" stopColor="#F2A55B" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1A1622" stopOpacity="0.35" />
                </radialGradient>
              ))}
            </defs>

            <rect x="4" y="6" width="72" height="58" fill="#0D0C15" stroke="rgba(243,238,230,.35)" strokeWidth="0.4" />

            {ROOMS.map((r, i) => (
              <g key={r.id} className={`plan-room${i <= active ? ' lit' : ''}`}>
                <g clipPath={`url(#clip-${r.id})`}>
                  <image
                    href={r.photo}
                    x={r.x} y={r.y} width={r.w} height={r.h}
                    preserveAspectRatio="xMidYMid slice"
                    className="plan-photo-img"
                    opacity={i === active ? 0.95 : i < active ? 0.72 : 0}
                  />
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#light-${r.id})`} opacity={i === active ? 1 : i < active ? 0.55 : 0} />
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#0B0A12" opacity={i === active ? 0.1 : i < active ? 0.35 : 0.85} />
                </g>
                <path d={r.d} fill="none" stroke={i === active ? '#EE8F2B' : 'rgba(243,238,230,.3)'} strokeWidth={i === active ? 0.55 : 0.3} />
                <circle cx={r.light[0]} cy={r.light[1]} r="0.9" fill={i === active ? '#FFE6BE' : 'rgba(243,238,230,.35)'} />
                <text x={r.x + r.w - 1.8} y={r.y + 3.6} textAnchor="start" className="plan-label">{r.label}</text>
              </g>
            ))}
          </svg>
          <div className="plan-foot">
            <span className="plan-active">{ROOMS[active].label}</span>
            <span className="plan-rail" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} /></span>
          </div>
          <p className="plan-note">الصور توضيحية، والمخطط تمثيلي</p>
          </div>
        </div>
      </div>
    </div>
  );
}
