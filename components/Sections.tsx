import { copy, type Locale } from '@/lib/copy';

export function Systems({ locale }: { locale: Locale }) {
  const t = copy[locale].systems;
  return (
    <section className="sec" id="systems" aria-labelledby="systems-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="systems-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <div className="sys-wrap">
          <div className="sys-bar" aria-hidden="true"><span /></div>
          <ul className="sys-list">
            {t.items.map((it, i) => (
              <li className="sys-item" key={it.t} data-reveal>
                <span className="sys-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="sys-t">{it.t}</h3>
                  <p className="sys-d">{it.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Process({ locale }: { locale: Locale }) {
  const t = copy[locale].process;
  return (
    <section className="sec" id="process" aria-labelledby="process-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <h2 className="sec-title" id="process-title" data-reveal>{t.title}</h2>
        </div>
        <ol className="steps">
          {t.steps.map((s, i) => (
            <li className="step" key={s.t} data-reveal>
              <span className="step-line" aria-hidden="true" />
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="step-t">{s.t}</h3>
              <p className="step-d">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Category art: a real photograph where one exists for the category, otherwise the drawn mark.
const CAT_PHOTO: Record<number, string> = {
  0: '/devices/p16003905.jpg',
  1: '/devices/p5240145.jpg',
};

export function Devices({ locale }: { locale: Locale }) {
  const t = copy[locale].devices;
  const wa = (text: string) => `https://wa.me/201212810004?text=${encodeURIComponent(text)}`;
  return (
    <section className="sec" id="devices" aria-labelledby="devices-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="devices-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>

        <figure className="shop-figure" data-reveal>
          <img
            src="/brand/store.jpg"
            alt={locale === 'ar' ? 'واجهة فرع إكسبريس هاي تك في الكوثر بالغردقة' : 'The Express Hi-Tech shopfront in El Kawthar, Hurghada'}
            width={960}
            height={960}
            loading="lazy"
          />
          <figcaption>
            <span>{t.photoCaption}</span>
            <span className="shop-note">{t.photoNote}</span>
          </figcaption>
        </figure>

        <ul className="cat-cards">
          {t.cats.map((cat, i) => (
            <li className="cat-card" key={cat.t} data-reveal>
              <span className={`cat-art${CAT_PHOTO[i] ? ' has-photo' : ''}`} aria-hidden="true">
                {CAT_PHOTO[i] ? <img src={CAT_PHOTO[i]} alt="" width={640} height={400} loading="lazy" /> : <CatGlyph i={i} />}
              </span>
              <h3 className="cat-title">{cat.t}</h3>
              <p className="cat-line">{cat.d}</p>
              <a className="cat-ask" href={wa(cat.ask)} target="_blank" rel="noopener noreferrer">
                {t.ask}
                <span className="ar" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="brands" data-reveal>
          <p className="brands-label">{t.brandsLabel}</p>
          <ul className="brand-list">
            {t.brands.map((b) => <li key={b}>{b}</li>)}
          </ul>
          <p className="wa-note">{t.note}</p>
        </div>
      </div>
    </section>
  );
}

function CatGlyph({ i }: { i: number }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
      {i === 0 && (<><rect x="15" y="8" width="18" height="32" rx="2.5" {...s} /><line x1="21" y1="35" x2="27" y2="35" {...s} /><line x1="15" y1="13" x2="33" y2="13" {...s} /></>)}
      {i === 1 && (<><rect x="8" y="12" width="32" height="20" rx="1.5" {...s} /><path d="M6 36h36l-3-4H9z" {...s} /><line x1="24" y1="18" x2="24" y2="26" {...s} /></>)}
      {i === 2 && (<><rect x="10" y="26" width="28" height="9" rx="1.5" {...s} /><line x1="16" y1="26" x2="16" y2="20" {...s} /><line x1="24" y1="26" x2="24" y2="17" {...s} /><line x1="32" y1="26" x2="32" y2="22" {...s} /><circle cx="16" cy="19" r="1.4" {...s} /><circle cx="24" cy="16" r="1.4" {...s} /><circle cx="32" cy="21" r="1.4" {...s} /></>)}
      {i === 3 && (<><path d="M12 22a12 12 0 0 1 24 0" {...s} /><rect x="9" y="22" width="6" height="10" rx="1.5" {...s} /><rect x="33" y="22" width="6" height="10" rx="1.5" {...s} /><path d="M18 34h12" {...s} /></>)}
      {i === 4 && (<><path d="M24 12a4 4 0 0 1 4 4v10a4 4 0 0 1-8 0V16a4 4 0 0 1 4-4Z" {...s} /><path d="M15 25a9 9 0 0 0 18 0" {...s} /><line x1="24" y1="34" x2="24" y2="39" {...s} /></>)}
    </svg>
  );
}

export function Contact({ locale }: { locale: Locale }) {
  const t = copy[locale].contact;
  const wa = `https://wa.me/201212810004?text=${encodeURIComponent(t.waText)}`;
  return (
    <section className="sec" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="sec-label">{t.label}</p>
          <div>
            <h2 className="sec-title" id="contact-title" data-reveal>{t.title}</h2>
            <p className="lead sec-lead" data-reveal>{t.lead}</p>
          </div>
        </div>
        <div className="contact-grid">
          <div className="rows" data-reveal>
            {t.rows.map((r) => (
              <div className="row" key={r.k}>
                <span className="row-k">{r.k}</span>
                {r.href ? (
                  <a className="row-v" href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{r.v}</a>
                ) : (
                  <span className="row-v">{r.v}</span>
                )}
              </div>
            ))}
          </div>
          <div className="contact-cta" data-reveal>
            <a className="btn-wa" href={wa} target="_blank" rel="noopener noreferrer">
              {t.cta}
              <span className="ar" aria-hidden="true">→</span>
            </a>
            <span className="footer-plate contact-plate">
              <img src="/brand/eh-logo.png" alt={copy[locale].brand} width={88} height={30} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
