import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES, findGuide } from '../../../../lib/guides';
import { JsonLd, breadcrumbJsonLd } from '../../../../lib/jsonld';
import { buildMetadata } from '../../../../lib/seo';
import { SITE_URL, absoluteUrl } from '../../../../lib/site';
import { Ic } from '../../../../components/v3/ui';
import { ObjectIllustration } from '../../../../components/v3/ObjectIllustration';
import '../guides.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = findGuide((await params).slug);
  if (!g) return buildMetadata({ title: 'Guide', path: '/guides', noindex: true });
  return buildMetadata({ title: g.title.length > 60 ? g.title.split(' : ')[0]! : g.title, description: g.description, path: `/guides/${g.slug}` });
}

const dateFr = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  const path = `/guides/${g.slug}`;
  const others = [...GUIDES.filter((x) => x.slug !== g.slug && x.objectSlug === g.objectSlug), ...GUIDES.filter((x) => x.objectSlug !== g.objectSlug)].slice(0, 6);
  return (
    <div className="v3 v3-guide">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: g.title,
            description: g.description,
            inLanguage: 'fr-FR',
            dateModified: g.updated,
            datePublished: g.updated,
            mainEntityOfPage: absoluteUrl(path),
            author: { '@type': 'Organization', name: 'L’équipe REVIME', url: absoluteUrl('/qui-sommes-nous') },
            publisher: { '@id': `${SITE_URL}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Guides de panne', path: '/guides' },
            { name: g.title, path },
          ]),
        ]}
      />
      <section className="in">
        <div className="g-hero">
          <div>
            <nav className="crumb" aria-label="Fil d’Ariane">
              <Link href="/">Accueil</Link>›<Link href="/guides">Guides de panne</Link>›<span>{g.category}</span>
            </nav>
            <h1 style={{ marginTop: 16 }}>{g.title}</h1>
            <p className="g-meta">
              Par l’équipe REVIME{g.reviewedBy ? <>, relu par <Link href={`/reparateurs/${g.reviewedBy.repairerId}`}>{g.reviewedBy.name}</Link></> : null} · mis à jour le {dateFr(g.updated)} · {g.minutes} min de lecture
            </p>
          </div>
          <ObjectIllustration name={g.illustration} className="g-art" />
        </div>
        <p className="g-answer">{g.answer}</p>
        <article>
          {g.table && (
            <section>
              <h2>Diagnostic rapide</h2>
              <div className="g-table" role="region" aria-label="Diagnostic rapide" tabIndex={0}>
                <table>
                  <thead>
                    <tr><th scope="col">Ce que vous constatez</th><th scope="col">Cause probable</th><th scope="col">Que faire</th></tr>
                  </thead>
                  <tbody>
                    {g.table.map((r) => (
                      <tr key={r.symptom}><td>{r.symptom}</td><td>{r.cause}</td><td>{r.action}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.steps && (
                <ol className="g-steps">
                  {s.steps.map((li) => <li key={li}>{li}</li>)}
                </ol>
              )}
              {s.list && (
                <ul>
                  {s.list.map((li) => <li key={li}>{li}</li>)}
                </ul>
              )}
              {s.p?.map((p) => <p key={p}>{p}</p>)}
              {s.warn && <p className="g-warn" role="note"><strong>Attention :</strong> {s.warn}</p>}
            </section>
          ))}
          {g.faq && g.faq.length > 0 && (
            <section>
              <h2>Questions fréquentes</h2>
              {g.faq.map(([q, a]) => (
                <details key={q} className="faq">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </section>
          )}
          <section className="g-brief">
            <h2>Pour recevoir des offres justes</h2>
            <p>Dans votre demande, indiquez :</p>
            <ul>
              {g.brief.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <div className="g-cta">
              <Link href={`/publier?categorie=${g.publishCategory}`} className="btn btn-red">Décrire ma panne<Ic n="ArrowRight01" s={20} /></Link>
              <Link href={`/reparation/${g.objectSlug}`} className="btn btn-line">Voir les réparateurs</Link>
            </div>
          </section>
        </article>
      </section>
      <section className="in sec">
        <h2 style={{ fontSize: 24 }}>Autres guides</h2>
        <ul className="g-list">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/guides/${o.slug}`} className="g-card card lift">
                <ObjectIllustration name={o.illustration} />
                <span>
                  <em>{o.category}</em>
                  <strong>{o.title}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
