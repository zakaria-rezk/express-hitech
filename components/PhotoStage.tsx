'use client';

import { useState } from 'react';

type Obj = 'lamp' | 'blinds' | 'screen' | 'ac';

// All positions are fractions of the photograph itself, so the layers stay on
// their objects at every viewport width. The frame keeps the image's own aspect.
const OBJS: { id: Obj; label: string; x: number; y: number }[] = [
  { id: 'lamp', label: 'المصباح', x: 0.067, y: 0.45 },
  { id: 'blinds', label: 'الستائر', x: 0.765, y: 0.44 },
  { id: 'screen', label: 'الشاشة', x: 0.29, y: 0.48 },
  { id: 'ac', label: 'التكييف', x: 0.68, y: 0.055 },
];

export default function PhotoStage() {
  const [on, setOn] = useState<Record<Obj, boolean>>({ lamp: false, blinds: false, screen: false, ac: false });
  const toggle = (id: Obj) => setOn((s) => ({ ...s, [id]: !s[id] }));

  return (
    <div className="photo-stage">
      <div className="photo-box">
        <img className="photo-img" src="/photos/stage-living.jpg" alt="غرفة معيشة حقيقية، صورة توضيحية" width={1600} height={1068} />

        {/* warm light from the floor lamp, anchored on the lamp in the photo */}
        <div className="layer warm-wash" data-on={on.lamp} />
        <div className="layer lamp-glow" data-on={on.lamp} />
        <div className="layer lamp-shadow" data-on={on.lamp} />

        {/* blinds, clipped to the window's own quad in the photo */}
        <div className="blinds-mask">
          <div className="blinds-slat" data-on={on.blinds} />
        </div>

        {/* screen on the wall, with its spill on the floor */}
        <div className="screen-rect" data-on={on.screen} />
        <div className="layer screen-spill" data-on={on.screen} />

        {/* cool wash from the ceiling unit */}
        <div className="layer ac-wash" data-on={on.ac} />

        {OBJS.map((o) => (
          <button
            key={o.id}
            type="button"
            className="hotspot"
            style={{ insetInlineStart: `${o.x * 100}%`, top: `${o.y * 100}%` }}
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
