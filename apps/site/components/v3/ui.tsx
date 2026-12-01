import Link from 'next/link';
import { Huge } from '../app/huge';
import { JsonLd, breadcrumbJsonLd } from '../../lib/jsonld';

/** Small pieces shared by the v3 pages (validated mockups of 29/11/2026). */
export function Ic({ n, s = 24 }: { n: string; s?: number }) {
  return <Huge name={n} size={s} />;
}

export function StarsRow({ n = 5, s = 14 }: { n?: number; s?: number }) {
  return (
    <span className="v3-stars" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width={s} height={s}>
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

export function EndCta({ title, sub, label = 'Publier une demande', href = '/publier', navy = false }: { title: string; sub: string; label?: string; href?: string; navy?: boolean }) {
  return (
    <section className="in sec">
      <div className="endcta" style={navy ? { background: '#25324f' } : undefined}>
        <div>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
        <Link href={href} className="btn btn-red">
          {label}
          <Ic n="ArrowRight01" s={20} />
        </Link>
      </div>
    </section>
  );
}

export function Faq({ items, title = 'Questions fréquentes' }: { items: [string, string][]; title?: string }) {
  return (
    <section className="in sec">
      <div className="split" style={{ alignItems: 'start', gridTemplateColumns: 'minmax(0,4fr) minmax(0,7fr)' }}>
        <div>
          <h2>{title}</h2>
          <p className="grey" style={{ marginTop: 10 }}>
            Une autre question ? <a href="mailto:support@revime.fr" style={{ fontWeight: 700 }}>support@revime.fr</a>
          </p>
        </div>
        <div>
          {items.map(([q, a], i) => (
            <details key={q} className="faq" open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The visible trail, plus its BreadcrumbList for search engines when `path` is given. */
export function Crumb({ here, path }: { here: string; path?: string }) {
  return (
    <nav className="crumb" aria-label="Fil d’Ariane">
      {path && <JsonLd data={breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: here, path }])} />}
      <Link href="/">Accueil</Link>›<span>{here}</span>
    </nav>
  );
}
