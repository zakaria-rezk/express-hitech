'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/copy';

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (s: string) => s.replace(/[0-9]/g, (d) => AR[Number(d)]);

// The house at the visitor's own hour. It is only a clock — no claim about
// anything in the room, and it reads the device's time, not a guessed one.
export default function NowChip({ locale, label, states }: { locale: Locale; label: string; states: Record<string, string> }) {
  const [now, setNow] = useState<{ time: string; key: string } | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const h = d.getHours() + d.getMinutes() / 60;
      const h12 = d.getHours() % 12 === 0 ? 12 : d.getHours() % 12;
      const mm = String(d.getMinutes()).padStart(2, '0');
      const time = locale === 'ar'
        ? `${ar(String(h12))}:${ar(mm)} ${d.getHours() < 12 ? 'ص' : 'م'}`
        : `${h12}:${mm} ${d.getHours() < 12 ? 'am' : 'pm'}`;
      const key = h < 6 ? 'night' : h < 9 ? 'dawn' : h < 12 ? 'morning' : h < 16 ? 'midday' : h < 19 ? 'sunset' : h < 22 ? 'evening' : 'night';
      setNow({ time, key });
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [locale]);

  if (!now) return <span className="now-chip" aria-hidden="true" />;
  return (
    <span className="now-chip">
      <span className="now-dot" aria-hidden="true" />
      {label} · {now.time} · {states[now.key]}
    </span>
  );
}
