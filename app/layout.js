import { Alexandria } from 'next/font/google';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site';
import './globals.css';

// One family for both scripts: Alexandria was drawn as Arabic and Latin together.
const alexandria = Alexandria({ subsets: ['latin', 'arabic'], variable: '--font-alexandria', display: 'swap' });

// Runs before the first paint, so the page never jumps between its two layouts.
const MOTION = "if(matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 620px)').matches)document.documentElement.dataset.motion=''";

export const viewport = { themeColor: '#f1f3f7' };

export const metadata = {
  metadataBase: new URL(SITE_URL ?? 'http://localhost:3000'),
  title: { default: SITE_TITLE, template: '%s | Khaled Hamo' },
  description: SITE_DESCRIPTION,
  authors: [{ name: 'Khaled Hamo' }],
  creator: 'Khaled Hamo',
  ...(SITE_URL && { alternates: { canonical: '/' } }),
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: 'Khaled Hamo',
    locale: 'en_US',
    type: 'website',
    ...(SITE_URL && { url: '/' }),
  },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={alexandria.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
