import { SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site';

export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: SITE_TITLE,
    short_name: 'Khaled Hamo',
    description: SITE_DESCRIPTION,
    start_url: '/',
    display: 'browser',
    background_color: '#f1f3f7',
    theme_color: '#f1f3f7',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
