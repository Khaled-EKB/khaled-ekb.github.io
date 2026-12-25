// The public address of the site, or null while it has none. Nothing falls back
// to a made-up domain: without an address there is no canonical link, sitemap
// entry or structured-data URL to be wrong.
function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const candidate = configured || (vercel ? `https://${vercel}` : '');
  try {
    return candidate ? new URL(candidate).origin : null;
  } catch {
    return null;
  }
}

export const SITE_URL = resolveSiteUrl();

export const SITE_TITLE = 'Khaled Hamo, freelance web developer in Jordan';
export const SITE_DESCRIPTION =
  'Khaled Hamo (خالد حمو) builds websites and business systems in Arabic and English. See My Story, an offline bilingual notebook, and other work with React and Next.js.';
