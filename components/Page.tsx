import { copy, type Locale } from '@/lib/copy';
import { Header, Footer } from './Chrome';
import PhotoStage from './PhotoStage';
import Motion from './Motion';
import { Systems, Process, Devices, Contact } from './Sections';

export default function Page({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <a className="skip" href="#home">{t.skip}</a>
      <Header locale={locale} />
      <main id="top">
        <section className="hero wrap">
          <div className="hero-top">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="hero-grid">
            <div className="m-hero">
              <h1 className="display">
                {t.hero.h1a}
                <br />
                {t.hero.h1b}
              </h1>
              <p className="lead hero-lead">{t.hero.lead}</p>
              <div className="hero-cta">
                <a className="cta-btn" href="#home">
                  {t.hero.cta}
                  <span className="ar" aria-hidden="true">→</span>
                </a>
                <span className="hero-note">{t.hero.ctaNote}</span>
              </div>
            </div>
            <aside className="hero-side">
              <ul className="facts">
                {t.hero.facts.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <p className="hero-loc">{locale === 'ar' ? 'الغردقة، البحر الأحمر' : 'Hurghada, Red Sea'}</p>
            </aside>
          </div>
        </section>

        <section className="demo-sec" id="home" aria-labelledby="demo-title">
          <div className="wrap demo-head">
            <p className="sec-label">{t.demo.label}</p>
            <h2 className="sec-title" id="demo-title">{t.demo.title}</h2>
          </div>
          <div className="m-demo">
            <PhotoStage locale={locale} />
          </div>
        </section>

        <Systems locale={locale} />
        <Process locale={locale} />
        <Devices locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer locale={locale} />
      <Motion />
    </>
  );
}
