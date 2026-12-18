'use client';

import { useState } from 'react';

type Obj = 'lamp' | 'blinds' | 'screen' | 'ac';

const OBJS: { id: Obj; label: string; x: number; y: number }[] = [
  { id: 'lamp', label: 'المصباح', x: 6.5, y: 47 },
  { id: 'blinds', label: 'الستائر', x: 76, y: 44 },
  { id: 'screen', label: 'الشاشة', x: 29, y: 44 },
  { id: 'ac', label: 'التكييف', x: 66, y: 10 },
];

export default function PhotoStage() {
  const [on, setOn] = useState<Record<Obj, boolean>>({ lamp: false, blinds: false, screen: false, ac: false });
  const toggle = (id: Obj) => setOn((s) => ({ ...s, [id]: !s[id] }));
  const any = Object.values(on).some(Boolean);

  return (
    <div className={`photo-stage${any ? ' is-on' : ''}`}>
      <div className="photo-frame">
        <img className="photo-img" src="/photos/stage-living.jpg" alt="غرفة معيشة حقيقية، صورة توضيحية" width={1600} height={1068} />
        <div className="layer warm-wash" data-on={on.lamp} />
        <div className="layer lamp-glow" data-on={on.lamp} />
        <div className="layer lamp-shadow" data-on={on.lamp} />
        <div className="layer blinds-slat" data-on={on.blinds} />
        <div className="layer screen-glow" data-on={on.screen} />
        <div className="layer screen-spill" data-on={on.screen} />
        <div className="layer ac-wash" data-on={on.ac} />
        {OBJS.map((o) => (
          <button
            key={o.id}
            type="button"
            className="hotspot"
            style={{ insetInlineStart: `${o.x}%`, top: `${o.y}%` }}
            aria-pressed={on[o.id]}
            onClick={() => toggle(o.id)}
          >
            <span className="hs-ring" aria-hidden="true" />
            <span className="hs-label">{o.label}</span>
          </button>
        ))}
      </div>
      <div className="stage-pill photo-pill">
        <div className="pill-row">
          <div className="scenes">
            {OBJS.map((o) => (
              <button key={o.id} type="button" className="scene-btn" aria-pressed={on[o.id]} onClick={() => toggle(o.id)}>
                {o.label}
              </button>
            ))}
          </div>
          <span className="photo-note">الصورة حقيقية، والحالات تمثيلية</span>
        </div>
      </div>
    </div>
  );
}
