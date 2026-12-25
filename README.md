# Khaled Hamo, portfolio

One prerendered Next.js page. All content is plain HTML; the scroll motion is CSS
driven by one small script, and is off for anyone who asks for less motion.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Publishing

Every push to `main` publishes the site to GitHub Pages (`.github/workflows/publish.yml`).
Pages has no server, so there the contact form offers to copy the message. To send
email from the form, host the site somewhere that runs Next.js, such as Vercel:

Copy `.env.example` to `.env.local`, or set the same names at your host, then rebuild.

- `NEXT_PUBLIC_SITE_URL`: the real address. Until it is set, the page has no canonical link and the sitemap is empty (on Vercel the production address is used automatically).
- `RESEND_API_KEY`, `CONTACT_RECEIVER_EMAIL`, `CONTACT_SENDER_EMAIL`: without a key the contact form says it can't send email and offers to copy the message instead.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: optional shared rate limit.

## Where things are

- `data/portfolioData.js`: every fact on the page. Edit this first.
- `components/Motion.jsx`: turns scrolling into a number (`--p`) that `app/globals.css` animates with.
- `public/work/`: the cartoon portrait, the film about the name, the My Story screens and film, and the layers of the cake.
- `app/api/contact/route.js`: the contact endpoint.
