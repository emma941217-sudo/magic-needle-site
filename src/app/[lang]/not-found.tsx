import Link from 'next/link';

/** Shown for unknown pages inside a language (for example a product that no longer exists). Kept trilingual because Next does not pass the language here. */
export default function NotFound() {
  return (
    <section className="plain bg-ivory coming-page">
      <div className="wrap narrow">
        <h1>404</h1>
        <p className="lead">We couldn’t find that page. · 找不到这个页面。 · No encontramos esa página.</p>
        <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" href="/en">English</Link><Link className="btn btn-quiet" href="/zh">中文</Link><Link className="btn btn-quiet" href="/es">Español</Link>
        </p>
      </div>
    </section>
  );
}
