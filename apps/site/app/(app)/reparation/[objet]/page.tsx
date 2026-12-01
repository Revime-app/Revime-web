import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEO_CATEGORIES } from '../../../../lib/categories';
import { deObj, euros, h1For, hasData, loadObjectPage } from '../../../../lib/object-pages';
import { CATEGORY_CONTENT } from '../../../../lib/category-content';
import { guidesFor } from '../../../../lib/guides';
import { JsonLd, breadcrumbJsonLd, categoryServiceJsonLd } from '../../../../lib/jsonld';
import { buildMetadata } from '../../../../lib/seo';
import { cssUrl } from '../../../../lib/safe-url';
import { EndCta, Faq, Ic } from '../../../../components/v3/ui';
import { initials } from '../../../../components/app/ui';
import './objet.css';

/**
 * One page per object (« réparation de téléphone »), skill seo-pages-locales-reparation.
 *
 * Rendered on the server and refreshed every hour. What changes from one page to another comes
 * from REVIME's own data (réparateurs who cover the category, open demandes and their budgets) and
 * from the object's own breakdowns (lib/category-content.ts), never from a swapped word.
 *
 * Indexed only when it has real data: at least one réparateur or one open demande in the category.
 * Otherwise `noindex, follow` and out of the sitemap, so Google never sees an empty page.
 */
export const revalidate = 3600;
// Rendered on the first visit, then cached for an hour (not at build time, when the API may sleep).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ objet: string }> }): Promise<Metadata> {
  const { objet } = await params;
  const d = await loadObjectPage(objet);
  if (!d) return buildMetadata({ title: 'Réparation', path: `/reparation/${objet}`, noindex: true });
  const n = d.repairers.length;
  const base = h1For(d.seo);
  const title = `${base} près de chez vous`;
  return buildMetadata({
    title: title.length <= 60 ? title : base,
    description:
      n > 0
        ? `${n} réparateur${n > 1 ? 's' : ''} vérifié${n > 1 ? 's' : ''} pour votre ${d.seo.object} sur REVIME. Publiez gratuitement, comparez les offres, payez à la validation.`
        : `Faites réparer votre ${d.seo.object} : publiez gratuitement, recevez des offres de réparateurs vérifiés, payez seulement à la validation.`,
    path: `/reparation/${d.seo.seoSlug}`,
    noindex: !hasData(d),
  });
}

export default async function ObjectPage({ params }: { params: Promise<{ objet: string }> }) {
  const { objet } = await params;
  const d = await loadObjectPage(objet);
  if (!d) notFound();
  const { seo, category, children, repairers, demandes } = d;
  const content = CATEGORY_CONTENT[seo.seoSlug];
  const h1 = h1For(seo);
  const path = `/reparation/${seo.seoSlug}`;
  const budgets = demandes.map((x) => x.budgetCents).filter((b): b is number => typeof b === 'number' && b > 0);
  const towns = [...new Set(demandes.map((x) => x.locationLabel).filter(Boolean))].slice(0, 6);
  const rated = repairers.filter((r) => r.rating !== null && r.reviewCount > 0);
  const n = repairers.length;
  const others = SEO_CATEGORIES.filter((c) => c.seoSlug !== seo.seoSlug).slice(0, 12);

  const intro =
    n > 0
      ? `Sur REVIME, ${n} réparateur${n > 1 ? 's' : ''} vérifié${n > 1 ? 's' : ''} peu${n > 1 ? 'vent' : 't'} réparer votre ${seo.object}${demandes.length ? `, et ${demandes.length} demande${demandes.length > 1 ? 's' : ''} attend${demandes.length > 1 ? 'ent' : ''} des offres en ce moment` : ''}. Décrivez la panne gratuitement, comparez les offres chiffrées, et payez en ligne : le réparateur n’est payé que quand vous validez la réparation.`
      : `${demandes.length ? `${demandes.length} demande${demandes.length > 1 ? 's' : ''} attend${demandes.length > 1 ? 'ent' : ''} des offres en ce moment sur REVIME. ` : ''}Décrivez la panne de votre ${seo.object} gratuitement : les réparateurs vérifiés de votre zone vous envoient des offres chiffrées. Vous payez en ligne, et le réparateur n’est payé que quand vous validez la réparation.`;

  const faq: [string, string][] = [
    [
      `Combien coûte une réparation ${deObj(seo.object)} ?`,
      budgets.length >= 2
        ? `Sur les demandes en cours sur REVIME, les budgets indiqués vont de ${euros(Math.min(...budgets))} à ${euros(Math.max(...budgets))}. Le prix dépend surtout de la panne et du modèle : publiez votre demande pour recevoir des offres chiffrées, sans engagement.`
        : 'Le prix dépend de la panne, du modèle et des pièces. Publiez votre demande gratuitement : les réparateurs vous envoient une offre chiffrée, et vous choisissez sans engagement.',
    ],
    [
      'Où se fait la réparation ?',
      `${content?.where ?? 'En atelier ou à domicile, selon le réparateur.'} Chaque offre indique si la réparation se fait en atelier, à domicile ou par envoi.`,
    ],
    [
      'Comment sont choisis les réparateurs ?',
      'Chaque réparateur fait vérifier son identité avant de pouvoir proposer une offre, et les professionnels font aussi vérifier leur entreprise (SIREN ou SIRET). Les avis viennent uniquement de clients qui ont payé une réparation sur REVIME.',
    ],
    [
      'Que se passe-t-il si la réparation ne tient pas ?',
      'Votre paiement reste bloqué par REVIME jusqu’à ce que vous validiez la réparation. En cas de problème, vous le signalez depuis votre commande et REVIME étudie la situation avant de verser quoi que ce soit au réparateur.',
    ],
  ];

  return (
    <div className="v3 v3-rep v3-objet">
      <JsonLd
        data={[
          ...categoryServiceJsonLd({
            name: `Réparation ${deObj(seo.object)}`,
            path,
            description: intro,
            repairers: repairers.slice(0, 6).map((r) => ({ id: r.userId, name: r.displayName })),
          }),
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Tout ce qu’on répare', path: '/reparation' },
            { name: h1, path },
          ]),
        ]}
      />

      <section className="rep-hero">
        <div className="in">
          <nav className="crumb" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>›<Link href="/reparation">Tout ce qu’on répare</Link>›<span>{category?.labelFr ?? seo.object}</span>
          </nav>
          <h1 className="rise" style={{ marginTop: 16 }}>{h1}</h1>
          <p className="lead rise d1" style={{ maxWidth: 760 }}>{intro}</p>
          <div className="row rise d2" style={{ gap: 12, marginTop: 20 }}>
            <Link href={`/publier?categorie=${seo.internalSlug}`} className="btn btn-red">
              Décrire ma panne<Ic n="ArrowRight01" s={20} />
            </Link>
            <Link href={`/reparateurs?categorie=${seo.internalSlug}`} className="btn btn-line">
              Voir les réparateurs
            </Link>
          </div>
          <dl className="obj-facts rise d3">
            <div><dt>Réparateurs vérifiés</dt><dd>{n}</dd></div>
            <div><dt>Demandes en cours</dt><dd>{demandes.length}</dd></div>
            <div><dt>Publier une demande</dt><dd>Gratuit</dd></div>
            <div><dt>Paiement</dt><dd>À la validation</dd></div>
          </dl>
        </div>
      </section>

      {content && (
        <section className="in sec">
          <div className="obj-split">
            <div>
              <h2>Les pannes les plus fréquentes</h2>
              <ul className="obj-pannes">
                {content.pannes.map((p) => (
                  <li key={p}><Ic n="Wrench01" s={18} />{p}</li>
                ))}
              </ul>
            </div>
            <div className="card obj-tip">
              <h3>Avant de publier</h3>
              <p>{content.tip}</p>
              <h3 style={{ marginTop: 16 }}>Où se fait la réparation</h3>
              <p>{content.where}</p>
            </div>
          </div>
          {children.length > 0 && (
            <div className="row" style={{ gap: 8, marginTop: 24 }}>
              <span className="muted" style={{ fontSize: 14 }}>Aussi dans cette catégorie :</span>
              {children.map((c) => (
                <Link key={c.id} href={`/publier?categorie=${c.slug}`} className="chip" style={{ fontSize: 13, padding: '7px 12px' }}>
                  {c.labelFr}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {n > 0 && (
        <div className="band-grey">
          <section className="in sec">
            <div className="head">
              <div>
                <h2>Réparateurs {deObj(seo.object)}</h2>
                <p>{rated.length > 0 ? 'Les mieux notés d’abord, avec des avis de clients qui ont payé leur réparation.' : 'Identité vérifiée avant toute offre.'}</p>
              </div>
              <Link href={`/reparateurs?categorie=${seo.internalSlug}`} className="more">Tous les réparateurs<Ic n="ArrowRight01" s={18} /></Link>
            </div>
            <ul className="obj-reps">
              {repairers.slice(0, 6).map((r) => (
                <li key={r.userId}>
                  <Link href={`/reparateurs/${r.userId}`} className="card lift">
                    {r.avatarUrl ? (
                      <span className="av" style={{ backgroundImage: cssUrl(r.avatarUrl) }} />
                    ) : (
                      <span className="av v3-avini">{initials(r.displayName)}</span>
                    )}
                    <span>
                      <strong>{r.displayName}</strong>
                      <span className="grey">
                        {r.serviceAreaLabel ?? 'Zone non précisée'}
                        {r.rating !== null && r.reviewCount > 0 && ` · ★ ${r.rating.toFixed(1).replace('.', ',')} (${r.reviewCount} avis)`}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {demandes.length > 0 && (
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Demandes en cours</h2>
              <p>
                Ce que les clients font réparer en ce moment{towns.length ? `, notamment à ${towns.join(', ')}` : ''}.
              </p>
            </div>
            <Link href="/demandes" className="more">Toutes les demandes<Ic n="ArrowRight01" s={18} /></Link>
          </div>
          <ul className="obj-dem">
            {demandes.slice(0, 6).map((x) => (
              <li key={x.id} className="card">
                <strong>{x.title}</strong>
                <span className="grey">{x.locationLabel}</span>
                <span className="pill pill-white">{x.budgetCents ? `Budget ${euros(x.budgetCents)}` : 'Offres libres'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {guidesFor(seo.seoSlug).length > 0 && (
        <section className="in sec">
          <h2>Avant d’appeler : nos guides</h2>
          <ul className="obj-guides">
            {guidesFor(seo.seoSlug).map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="card lift">
                  <strong>{g.title}</strong>
                  <span className="grey">{g.minutes} min de lecture</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="in sec">
        <h2>Comment ça marche</h2>
        <ol className="obj-steps">
          <li><strong>Décrivez la panne</strong><span>Quelques photos et deux phrases, gratuitement.</span></li>
          <li><strong>Comparez les offres</strong><span>Prix, délai, garantie et avis de chaque réparateur.</span></li>
          <li><strong>Payez, puis validez</strong><span>L’argent est bloqué par REVIME et versé au réparateur seulement quand vous validez.</span></li>
        </ol>
      </section>

      <Faq items={faq} />

      <section className="in sec">
        <h2 style={{ fontSize: 22 }}>Autres réparations</h2>
        <div className="row" style={{ gap: 8, marginTop: 14 }}>
          {others.map((c) => (
            <Link key={c.seoSlug} href={`/reparation/${c.seoSlug}`} className="chip" style={{ fontSize: 14, padding: '8px 14px' }}>
              {c.titleWord ?? 'Réparation'} {deObj(c.object)}
            </Link>
          ))}
        </div>
      </section>

      <EndCta title={`Votre ${seo.object} est en panne ?`} sub="Publiez votre demande en deux minutes. C’est gratuit et sans engagement." label="Décrire ma panne" href={`/publier?categorie=${seo.internalSlug}`} />
    </div>
  );
}
