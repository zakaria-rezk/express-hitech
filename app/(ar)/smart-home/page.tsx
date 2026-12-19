import type { Metadata } from 'next';
import SmartPage from '@/components/SmartPage';
import { copy } from '@/lib/copy';

const t = copy.ar.smart;

export const metadata: Metadata = {
  title: `${t.metaTitle} | إكسبريس هاي تك`,
  description: t.metaDesc,
  alternates: { canonical: '/smart-home/', languages: { ar: '/smart-home/', en: '/en/smart-home/' } },
  openGraph: {
    type: 'website',
    url: '/smart-home/',
    siteName: 'إكسبريس هاي تك',
    title: t.metaTitle,
    description: t.metaDesc,
    locale: 'ar_EG',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'إكسبريس هاي تك' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export default function SmartHomePage() {
  return <SmartPage locale="ar" />;
}
