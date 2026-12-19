import { copy, type Locale } from '@/lib/copy';
import { Header, Footer } from './Chrome';
import Motion from './Motion';
import SmartDay from './SmartDay';
import { Inside, Rooms, Night, Packages, Faq } from './SmartSections';
import { Contact } from './Sections';
import NowChip from './NowChip';

export default function SmartPage({ locale }: { locale: Locale }) {
  const base = copy[locale];
  const s = base.smart;
  const href = locale === 'ar' ? '/smart-home/' : '/en/smart-home/';

  return (
    <>
      <a className="skip" href="#day">{base.skip}</a>
      <Header
        locale={locale}
        items={s.nav}
        brandHref={locale === 'ar' ? '/' : '/en/'}
        langHref={locale === 'ar' ? '/en/smart-home/' : '/smart-home/'}
        langLabel={locale === 'ar' ? 'EN' : 'ع'}
        langAria={locale === 'ar' ? 'EN — Read this page in English' : 'ع — اقرأ الصفحة بالعربية'}
      />
      <main id="top" data-page={href}>
        <section className="hero wrap">
          <div className="hero-top">
            <p className="eyebrow">{s.hero.eyebrow}</p>
            <span className="rule" aria-hidden="true" />
            <NowChip locale={locale} label={s.hero.nowLabel} states={s.hero.nowStates} />
          </div>
          <div className="hero-grid">
            <div className="m-hero">
              <h1 className="display">
                {s.hero.h1a}
                <br />
                {s.hero.h1b}
              </h1>
              <p className="lead hero-lead">{s.hero.lead}</p>
              <div className="hero-cta">
                <a className="cta-btn" href="#day">
                  {s.hero.cta}
                  <span className="ar" aria-hidden="true">→</span>
                </a>
                <span className="hero-note">{s.hero.note}</span>
              </div>
            </div>
            <aside className="hero-side">
              <ul className="facts">
                {s.hero.facts.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <p className="hero-loc">{locale === 'ar' ? 'الغردقة، البحر الأحمر' : 'Hurghada, Red Sea'}</p>
            </aside>
          </div>
        </section>

        <SmartDay locale={locale} />
        <Inside locale={locale} />
        <Rooms locale={locale} />
        <Night locale={locale} />
        <Packages locale={locale} />
        <Faq locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer locale={locale} />
      <Motion />
    </>
  );
}
