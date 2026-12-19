import { copy, type Locale } from '@/lib/copy';

const WA = 'https://wa.me/20121281004';

export function Inside({ locale }: { locale: Locale }) {
  const t = copy[locale].smart.inside;
  return (
    <section className="sec" id="inside" aria-labelledby="inside-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="inside-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <ol className="in-list">
          {t.items.map((it, i) => (
            <li className="in-row" key={it.t} data-reveal>
              <span className="in-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="in-t">{it.t}</h3>
              <div className="in-cell">
                <span className="in-k">{t.visible}</span>
                <p className="in-d">{it.d}</p>
              </div>
              <div className="in-cell in-cell-h">
                <span className="in-k">{t.hidden}</span>
                <p className="in-d">{it.h}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const ROOM_PHOTOS = [
  { src: '/photos/stage-living-900.jpg', hour: 'dusk' },
  { src: '/photos/r19227245.jpg', hour: 'morning' },
  { src: '/photos/r19751426.jpg', hour: 'night' },
  { src: '/photos/r18331431.jpg', hour: 'late' },
];

export function Rooms({ locale }: { locale: Locale }) {
  const t = copy[locale].smart.rooms;
  return (
    <section className="sec" id="rooms" aria-labelledby="rooms-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="rooms-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <ul className="rm-grid">
          {t.cards.map((c, i) => (
            <li className={`rm-card rm-${ROOM_PHOTOS[i].hour}`} key={c.t} data-reveal>
              <figure className="rm-fig">
                <img src={ROOM_PHOTOS[i].src} alt="" loading="lazy" decoding="async" />
                <span className="rm-tint" aria-hidden="true" />
                <span className="rm-tint2" aria-hidden="true" />
                <span className="rm-glow" aria-hidden="true" />
                <figcaption className="rm-time">{c.time}</figcaption>
              </figure>
              <h3 className="rm-t">{c.t}</h3>
              <p className="rm-d">{c.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Night({ locale }: { locale: Locale }) {
  const t = copy[locale].smart.night;
  return (
    <section className="sec sh-night" id="security" aria-labelledby="night-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="night-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <figure className="nt-fig" data-reveal>
          <img src="/photos/r18331431.jpg" alt="" loading="lazy" decoding="async" />
          <span className="nt-scrim" aria-hidden="true" />
        </figure>
        <ol className="nt-steps">
          {t.steps.map((s, i) => (
            <li className="nt-step" key={s.t} data-reveal>
              <span className="nt-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="nt-t">{s.t}</h3>
              <p className="nt-d">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="nt-note">{t.note}</p>
      </div>
    </section>
  );
}

export function Packages({ locale }: { locale: Locale }) {
  const t = copy[locale].smart.packages;
  return (
    <section className="sec" id="packages" aria-labelledby="pk-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="pk-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <ul className="pk-grid">
          {t.items.map((p) => (
            <li className="pk-card" key={p.t} data-reveal>
              <h3 className="pk-t">{p.t}</h3>
              <p className="pk-d">{p.d}</p>
              <ul className="pk-list">
                {p.list.map((l) => <li key={l}>{l}</li>)}
              </ul>
              <a className="pk-cta" href={`${WA}?text=${encodeURIComponent(t.waText + p.t)}`} target="_blank" rel="noopener noreferrer">
                {t.cta}
                <span className="ar" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="pk-note">{t.note}</p>
      </div>
    </section>
  );
}

export function Faq({ locale }: { locale: Locale }) {
  const t = copy[locale].smart.faq;
  return (
    <section className="sec" id="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <h2 className="sec-title" id="faq-title" data-reveal>{t.title}</h2>
        </div>
        <div className="fq-list">
          {t.items.map((f) => (
            <details className="fq" key={f.q} data-reveal>
              <summary>
                <span>{f.q}</span>
                <span className="fq-mark" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
