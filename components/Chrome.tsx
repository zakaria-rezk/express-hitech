import { copy, type Locale } from '@/lib/copy';
import ThemeToggle from './ThemeToggle';

export function Header({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <a className="brand" href="#top" aria-label={t.brand}>
          <span className="brand-plate">
            <img src="/brand/eh-logo.png" alt={t.brand} width={76} height={26} />
          </span>
        </a>
        <nav className="nav" aria-label={locale === 'ar' ? 'التنقل' : 'Sections'}>
          {t.nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>{n.label}</a>
          ))}
        </nav>
        <div className="hdr-end">
          <ThemeToggle locale={locale} />
          <a className="lang" href={t.langSwitch.href} hrefLang={locale === 'ar' ? 'en' : 'ar'} aria-label={t.langSwitch.aria}>
            {t.langSwitch.label}
          </a>
        </div>
      </div>
    </header>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <span className="footer-plate">
            <img src="/brand/eh-logo.png" alt={t.brand} width={88} height={30} />
          </span>
          <p className="footer-line">{t.footer.line}</p>
        </div>
        <p className="footer-small">{t.footer.small}</p>
      </div>
    </footer>
  );
}
