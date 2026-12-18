import localFont from 'next/font/local';
import { Fraunces, Inter } from 'next/font/google';

// Arabic faces are subset in-repo (public/fonts) to the glyphs the pages actually
// use, with the Arabic shaping features kept. See LICENSES.md for the source.
export const amiri = localFont({
  src: [
    { path: '../public/fonts/amiri-400.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/amiri-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-amiri',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

export const plexAr = localFont({
  src: [
    { path: '../public/fonts/plex-400.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/plex-500.woff2', weight: '500', style: 'normal' },
    { path: '../public/fonts/plex-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex-ar',
  display: 'swap',
  preload: true,
  fallback: ['Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
});

export const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: false,
});

export const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});
