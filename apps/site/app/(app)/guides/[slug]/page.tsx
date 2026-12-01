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
  const others = GUIDES.filter((x) => x.slug !== g.slug);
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
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.list && (
                <ul>
                  {s.list.map((li) => <li key={li}>{li}</li>)}
                </ul>
              )}
              {s.p?.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
          <div className="g-cta">
            <Link href={`/publier?categorie=${g.publishCategory}`} className="btn btn-red">Décrire ma panne<Ic n="ArrowRight01" s={20} /></Link>
            <Link href={`/reparation/${g.objectSlug}`} className="btn btn-line">Voir les réparateurs</Link>
          </div>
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
