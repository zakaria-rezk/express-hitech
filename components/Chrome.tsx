import { copy, type Locale } from '@/lib/copy';
import ThemeToggle from './ThemeToggle';

type NavItem = { id: string; label: string };

export function Header({
  locale,
  items,
  brandHref = '#top',
  langHref,
  langLabel,
  langAria,
}: {
  locale: Locale;
  items?: NavItem[];
  brandHref?: string;
  langHref?: string;
  langLabel?: string;
  langAria?: string;
}) {
  const t = copy[locale];
  const nav = items ?? t.nav;
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <a className="brand" href={brandHref} aria-label={t.brand}>
          <span className="brand-plate">
            <img src="/brand/eh-logo.png" alt={t.brand} width={76} height={26} />
          </span>
        </a>
        <nav className="nav" aria-label={locale === 'ar' ? 'التنقل' : 'Sections'}>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>{n.label}</a>
          ))}
        </nav>
        <div className="hdr-end">
          <ThemeToggle locale={locale} />
          <a
            className="lang"
            href={langHref ?? t.langSwitch.href}
            hrefLang={locale === 'ar' ? 'en' : 'ar'}
            aria-label={langAria ?? t.langSwitch.aria}
          >
            {langLabel ?? t.langSwitch.label}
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
