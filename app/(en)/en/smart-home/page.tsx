import type { Metadata } from 'next';
import SmartPage from '@/components/SmartPage';
import { copy } from '@/lib/copy';

const t = copy.en.smart;

export const metadata: Metadata = {
  title: `${t.metaTitle} | Express Hi-Tech`,
  description: t.metaDesc,
  alternates: { canonical: '/en/smart-home/', languages: { ar: '/smart-home/', en: '/en/smart-home/' } },
  openGraph: {
    type: 'website',
    url: '/en/smart-home/',
    siteName: 'Express Hi-Tech',
    title: t.metaTitle,
    description: t.metaDesc,
    locale: 'en_EG',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Express Hi-Tech' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export default function SmartHomePageEn() {
  return <SmartPage locale="en" />;
}
