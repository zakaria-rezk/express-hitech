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

export function Devices({ locale }: { locale: Locale }) {
  const t = copy[locale].devices;
  const c = copy[locale];
  const wa = `https://wa.me/201212810004?text=${encodeURIComponent(t.waText)}`;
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
        <div className="dev-grid">
          <div data-reveal>
            <ul className="cats">
              {t.cats.map((cat) => (
                <li className="cat" key={cat.t}>
                  <span className="cat-t">{cat.t}</span>
                  <span className="cat-d">{cat.d}</span>
                </li>
              ))}
            </ul>
            <p className="wa-note">{t.note}</p>
          </div>
          <div>
            <figure className="dev-photo" data-reveal>
              <img src="/brand/store.jpg" alt={locale === 'ar' ? 'فرع إكسبريس هاي تك في الكوثر بالغردقة' : 'The Express Hi-Tech shop in El Kawthar, Hurghada'} width={960} height={960} loading="lazy" />
              <figcaption>{locale === 'ar' ? 'فرع الكوثر — الغردقة' : 'El Kawthar branch — Hurghada'}</figcaption>
            </figure>
            <div className="why-block" data-reveal>
              <p className="why-title">{t.whyTitle}</p>
              <ul className="why">
                {t.why.map((w) => <li key={w}>{w}</li>)}
              </ul>
              <div className="wa-card">
                <a className="btn-wa" href={wa} target="_blank" rel="noopener noreferrer">
                  {t.wa}
                  <span className="ar" aria-hidden="true">→</span>
                </a>
                <a className="btn-ghost" href={`tel:+201212810004`}>{t.call}</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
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
