import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="lost">
      <h1>This page doesn’t exist</h1>
      <p>The address may have a typo, or the page may have moved.</p>
      <Link className="button" href="/">
        Go to the home page
      </Link>
    </main>
  );
}
