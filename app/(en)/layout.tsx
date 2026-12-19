import type { Metadata } from 'next';
import '../globals.css';
import '../panel.css';
import '../smart.css';
import { amiri, plexAr, fraunces, inter } from '@/lib/fonts';

const SITE = process.env.SITE_URL || 'https://express-hitech.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Express Hi-Tech — smart home systems and devices in Hurghada',
  description:
    'Express Hi-Tech installs smart home, security, network and audio systems, and supplies mobiles, laptops and accessories with maintenance and repair — Hurghada, Red Sea.',
  keywords: ['Express Hi-Tech', 'smart home', 'Hurghada', 'security cameras', 'networks'],
  alternates: { canonical: '/en/', languages: { ar: '/', en: '/en/' } },
  openGraph: {
    type: 'website', url: '/en/', siteName: 'Express Hi-Tech',
    title: 'Express Hi-Tech — smart home systems and devices in Hurghada',
    description: 'Smart home, security, networks and audio, plus devices and repair — Hurghada, Red Sea.',
    locale: 'en_EG',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Express Hi-Tech' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: '/favicon.png', sizes: '64x64', type: 'image/png' }], apple: '/apple-touch-icon.png' },
};

const boot = `(function(){try{var t=localStorage.getItem('eh-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.classList.add('motion');setTimeout(function(){if(!window.__motionReady)document.documentElement.classList.remove('motion');},3500);}catch(e){}})();`;

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${amiri.variable} ${plexAr.variable} ${fraunces.variable} ${inter.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <div className="ambient" aria-hidden="true" />
        <div className="page">{children}</div>
      </body>
    </html>
  );
}
