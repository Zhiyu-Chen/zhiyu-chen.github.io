import Head from 'next/head';
import Link from 'next/link';

// Old addresses (the earlier blog, removed pages) land here, so point people somewhere useful.
const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/#publications', label: 'Publications' },
  { href: '/blog', label: 'Blog' },
  { href: '/deadlines', label: 'Deadlines' },
];

export default function NotFound() {
  return (
    <div className="page">
      <Head>
        <title>Page not found — Zhiyu Chen</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <p className="code">404</p>
      <h1 className="title">Page not found</h1>
      <p className="subtitle">This page doesn&rsquo;t exist or has moved. Try one of these instead:</p>
      <nav className="links" aria-label="Site">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href}>{l.label}</Link>
        ))}
      </nav>

      <style jsx>{`
        .page {
          max-width: 760px;
          margin: 0 auto;
          padding: clamp(3rem, 12vh, 7rem) clamp(1.25rem, 5vw, 2rem) 3rem;
        }
        .code {
          font-size: 0.9rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }
        .title {
          margin-top: 0.4rem;
          font-family: var(--font-serif);
          font-size: clamp(2rem, 1.5rem + 1.8vw, 2.7rem);
          font-weight: 600;
          letter-spacing: -0.015em;
          color: var(--text);
        }
        .subtitle {
          margin-top: 0.6rem;
          font-size: 1rem;
          color: var(--text-muted);
        }
        .links {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
          margin-top: 1.6rem;
        }
        .links :global(a) {
          padding: 0.4rem 0.95rem;
          font-size: 0.92rem;
          font-weight: 500;
          color: var(--text-muted);
          background: var(--surface);
          border: 1px solid var(--border-strong);
          border-radius: 999px;
          transition: color 0.18s ease, border-color 0.18s ease;
        }
        .links :global(a:hover) {
          color: var(--accent);
          border-color: var(--accent);
        }
      `}</style>
    </div>
  );
}
