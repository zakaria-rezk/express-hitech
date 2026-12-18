'use client';

import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

export default function ThemeToggle({ locale }: { locale: 'ar' | 'en' }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const current = (document.documentElement.getAttribute('data-theme') as Theme) || 'dark';
    setTheme(current);
    const onChange = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener('eh-theme', onChange);
    return () => window.removeEventListener('eh-theme', onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('eh-theme', next); } catch { /* private mode */ }
    window.dispatchEvent(new CustomEvent<Theme>('eh-theme', { detail: next }));
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="theme-btn"
      onClick={toggle}
      aria-pressed={theme === 'light'}
      aria-label={locale === 'ar' ? (theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي') : theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={locale === 'ar' ? 'تبديل الوضع' : 'Toggle theme'}
    >
      <span className="theme-ico" aria-hidden="true">
        {theme === 'dark' ? (
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <circle cx="10" cy="10" r="3.6" />
            <path d="M10 1.8v1.9M10 16.3v1.9M1.8 10h1.9M16.3 10h1.9M4.2 4.2l1.3 1.3M14.5 14.5l1.3 1.3M15.8 4.2l-1.3 1.3M5.5 14.5l-1.3 1.3" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16.5 12.6A7 7 0 0 1 7.4 3.5a7 7 0 1 0 9.1 9.1Z" />
          </svg>
        )}
      </span>
    </button>
  );
}
