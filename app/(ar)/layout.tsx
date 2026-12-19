import type { Metadata } from 'next';
import '../globals.css';
import '../panel.css';
import '../smart.css';
import { amiri, plexAr, fraunces, inter } from '@/lib/fonts';

const SITE = process.env.SITE_URL || 'https://express-hitech.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'إكسبريس هاي تك — أنظمة بيت ذكي وأجهزة في الغردقة',
  description:
    'إكسبريس هاي تك بتركّب أنظمة البيت الذكي والأمن والشبكات والصوت، وبتوفّر موبايلات ولابتوبات وملحقاتها مع صيانة وإصلاح — الغردقة، البحر الأحمر.',
  keywords: ['إكسبريس هاي تك', 'بيت ذكي', 'الغردقة', 'كاميرات مراقبة', 'شبكات', 'Express Hi-Tech'],
  alternates: { canonical: '/', languages: { ar: '/', en: '/en/' } },
  openGraph: {
    type: 'website', url: '/', siteName: 'إكسبريس هاي تك',
    title: 'إكسبريس هاي تك — أنظمة بيت ذكي وأجهزة في الغردقة',
    description: 'أنظمة بيت ذكي وأمن وشبكات وصوت، وأجهزة وموبايلات مع صيانة — الغردقة، البحر الأحمر.',
    locale: 'ar_EG',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'إكسبريس هاي تك' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: '/favicon.png', sizes: '64x64', type: 'image/png' }], apple: '/apple-touch-icon.png' },
};

const boot = `(function(){try{var t=localStorage.getItem('eh-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.classList.add('motion');setTimeout(function(){if(!window.__motionReady)document.documentElement.classList.remove('motion');},3500);}catch(e){}})();`;

export default function ArLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${plexAr.variable} ${fraunces.variable} ${inter.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <div className="ambient" aria-hidden="true" />
        <div className="page">{children}</div>
      </body>
    </html>
  );
}
