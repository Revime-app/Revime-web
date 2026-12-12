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
import { CATEGORY_HUGE } from '../../../../components/app/categories';
import { ObjectIllustration, type IllustrationName } from '../../../../components/v3/ObjectIllustration';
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
    title: title.length <= 52 ? title : base,
    description:
      n > 0
        ? `${n} réparateur${n > 1 ? 's' : ''} vérifié${n > 1 ? 's' : ''} pour votre ${d.seo.object} sur REVIME. Publiez gratuitement, comparez les offres, payez à la validation.`
        : `Faites réparer votre ${d.seo.object} : publiez gratuitement, recevez des offres de réparateurs vérifiés, payez seulement à la validation.`,
    path: `/reparation/${d.seo.seoSlug}`,
    noindex: !hasData(d),
  });
}


/** The hand-drawn object for the hero, when there is one for this page. */
const ILLUSTRATION: Record<string, IllustrationName> = {
  telephone: 'telephone',
  tablette: 'telephone',
  ordinateur: 'ordinateur',
  electromenager: 'electromenager',
  'petit-electromenager': 'electromenager',
  'machine-a-laver': 'electromenager',
  refrigerateur: 'electromenager',
  velo: 'velo',
  'velo-electrique': 'velo',
  'trottinette-electrique': 'trottinette',
  console: 'console',
  montre: 'montre',
  'montre-connectee': 'montre',
  chaussures: 'chaussures',
  maroquinerie: 'chaussures',
};

/** An icon that says what the breakdown is about, instead of the same spanner on every line. */
const PANNE_ICONS: [RegExp, string][] = [
  [/batterie|autonomie/i, 'BatteryLow'],
  [/s.allume|charge|démarr|prise|alimentation|courant/i, 'Plug01'],
  [/écran|image|affich|scintill/i, 'Tv01'],
  [/son|bruit|haut-parleur|micro|grésill/i, 'Speaker01'],
  [/clavier|touche|bouton|pavé|manette|joystick/i, 'Configuration01'],
  [/donnée|sauvegard|fichier/i, 'CloudSavingDone01'],
  [/lent|chauffe|surchauffe|plant/i, 'Cpu'],
  [/fuite|eau|humid/i, 'InformationCircle'],
  [/semelle|couture|talon|cuir|tissu|ourlet|fermeture/i, 'ShoppingBag01'],
  [/frein|pneu|crevaison|chaîne|dérailleur|roue/i, 'Bicycle01'],
  [/verre|pile|bracelet/i, 'SmartWatch01'],
];
const panneIcon = (p: string) => PANNE_ICONS.find(([re]) => re.test(p))?.[1] ?? 'Wrench01';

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

  const ill = ILLUSTRATION[seo.seoSlug];
  const icon = CATEGORY_HUGE[seo.internalSlug] ?? 'Wrench01';
  const publish = `/publier?categorie=${seo.internalSlug}`;
  const guides = guidesFor(seo.seoSlug);
  const trust: [string, string, string][] = [
    n > 0
      ? ['CheckmarkBadge01', `${n} réparateur${n > 1 ? 's' : ''} vérifié${n > 1 ? 's' : ''}`, 'identité et SIRET contrôlés']
      : ['CheckmarkBadge01', 'Réparateurs vérifiés', 'identité et SIRET contrôlés'],
    ['SecurityCheck', 'Paiement protégé', 'versé après votre validation'],
    demandes.length > 0
      ? ['Notification03', `${demandes.length} demande${demandes.length > 1 ? 's' : ''} en cours`, 'des offres arrivent chaque jour']
      : ['Shield01', 'Litige étudié', 'par REVIME en cas de souci'],
    ['Coins01', 'Gratuit', 'publier et comparer ne coûte rien'],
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

      {/* Hero: the home's banner, so every object page reads as REVIME at first glance. */}
      <section className="in ob-herowrap">
        <div className="ob-hero">
          <div className="ob-hero__text">
            <nav className="ob-crumb" aria-label="Fil d’Ariane">
              <Link href="/">Accueil</Link>
              <span aria-hidden="true">›</span>
              <Link href="/reparation">Tout ce qu’on répare</Link>
              <span aria-hidden="true">›</span>
              <span>{category?.labelFr ?? seo.object}</span>
            </nav>
            <h1 className="rise">{h1}</h1>
            <p className="rise d1">{intro}</p>
            <div className="ob-hero__cta rise d2">
              <Link href={publish} className="btn btn-white">
                Décrire ma panne<Ic n="ArrowRight01" s={20} />
              </Link>
              <Link href={`/reparateurs?categorie=${seo.internalSlug}`} className="ob-ghost">
                Voir les réparateurs
              </Link>
            </div>
          </div>
          <div className="ob-hero__art" aria-hidden="true">
            <div className="ob-disc">
              {ill ? (
                <ObjectIllustration name={ill} className="ob-ill" />
              ) : (
                <span className="ob-bigicon"><Ic n={icon} s={88} /></span>
              )}
            </div>
            <span className="ob-chip ob-chip--a">
              <span className="ob-chip__ic"><Ic n="Notification03" s={18} /></span>
              <span><strong>Nouvelle offre reçue</strong>Prix, délai et garantie</span>
            </span>
            <span className="ob-chip ob-chip--b">
              <span className="ob-chip__ic ob-chip__ic--ok"><Ic n="CheckmarkBadge01" s={18} /></span>
              <span><strong>Réparé et validé</strong>Le réparateur est payé</span>
            </span>
          </div>
        </div>
        <ul className="ob-trust" aria-label="Les garanties REVIME">
          {trust.map(([ic, t, sub]) => (
            <li key={t}>
              <span className="ob-sq"><Ic n={ic} s={22} /></span>
              <span><strong>{t}</strong>{sub}</span>
            </li>
          ))}
        </ul>
      </section>

      {content && (
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Les pannes les plus fréquentes</h2>
              <p>Choisissez la vôtre : on part de là pour votre demande.</p>
            </div>
          </div>
          <div className="ob-split">
            <ul className="ob-pannes">
              {content.pannes.map((p) => (
                <li key={p}>
                  <Link href={publish} className="lift">
                    <span className="ob-sq"><Ic n={panneIcon(p)} s={22} /></span>
                    <strong>{p}</strong>
                    <span className="ob-go">Décrire cette panne<Ic n="ArrowRight01" s={16} /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <aside className="ob-tip">
              <span className="ob-tip__ic"><Ic n="Idea01" s={22} /></span>
              <h3>Avant de publier</h3>
              <p>{content.tip}</p>
              <h3>Où se fait la réparation</h3>
              <p>{content.where}</p>
            </aside>
          </div>
          {children.length > 0 && (
            <div className="ob-children">
              <span>Aussi dans cette catégorie</span>
              {children.map((c) => (
                <Link key={c.id} href={`/publier?categorie=${c.slug}`} className="chip">
                  {c.labelFr}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {n > 0 ? (
        <div className="band-grey">
          <section className="in sec">
            <div className="head">
              <div>
                <h2>Réparateurs {deObj(seo.object)}</h2>
                <p>{rated.length > 0 ? 'Les mieux notés d’abord, avec des avis de clients qui ont payé leur réparation.' : 'Identité vérifiée avant toute offre.'}</p>
              </div>
              <Link href={`/reparateurs?categorie=${seo.internalSlug}`} className="more">Tous les réparateurs<Ic n="ArrowRight01" s={18} /></Link>
            </div>
            <ul className="ob-reps">
              {repairers.slice(0, 6).map((r) => (
                <li key={r.userId}>
                  <Link href={`/reparateurs/${r.userId}`} className="lift">
                    {r.avatarUrl ? (
                      <span className="av" style={{ backgroundImage: cssUrl(r.avatarUrl) }} />
                    ) : (
                      <span className="av v3-avini">{initials(r.displayName)}</span>
                    )}
                    <span className="ob-reps__txt">
                      <strong>{r.displayName}</strong>
                      <span>{r.serviceAreaLabel ?? 'Zone non précisée'}</span>
                    </span>
                    {r.rating !== null && r.reviewCount > 0 ? (
                      <span className="ob-rate"><Ic n="Star" s={14} />{r.rating.toFixed(1).replace('.', ',')}<em>({r.reviewCount})</em></span>
                    ) : (
                      <span className="ob-new">Vérifié</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <section className="in ob-join">
          <div>
            <span className="ob-sq ob-sq--navy"><Ic n={icon} s={24} /></span>
            <h2>Vous êtes réparateur {deObj(seo.object)} ?</h2>
            <p>Rejoignez REVIME : recevez les demandes de votre zone, faites vos offres, et soyez payé dès que le client valide.</p>
          </div>
          <Link href="/devenir-reparateur" className="btn btn-white">
            Devenir réparateur<Ic n="ArrowRight01" s={20} />
          </Link>
        </section>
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
          <ul className="ob-dem">
            {demandes.slice(0, 6).map((x) => (
              <li key={x.id}>
                <span className="ob-sq"><Ic n={icon} s={22} /></span>
                <strong>{x.title}</strong>
                <span className="ob-dem__loc"><Ic n="Location01" s={15} />{x.locationLabel}</span>
                <span className="ob-dem__bud">{x.budgetCents ? `Budget ${euros(x.budgetCents)}` : 'Offres libres'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {guides.length > 0 && (
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Avant d’appeler : nos guides</h2>
              <p>Quelques vérifications simples, écrites par des réparateurs.</p>
            </div>
            <Link href="/guides" className="more">Tous les guides<Ic n="ArrowRight01" s={18} /></Link>
          </div>
          <ul className="ob-guides">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="lift">
                  <span className="ob-guides__tag"><Ic n="Clock01" s={14} />{g.minutes} min de lecture</span>
                  <strong>{g.title}</strong>
                  <span className="ob-go">Lire le guide<Ic n="ArrowRight01" s={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="band-grey">
        <section className="in sec">
          <h2>Comment ça marche</h2>
          <ol className="ob-steps">
            <li>
              <span className="ob-step__n">1</span>
              <strong>Décrivez la panne</strong>
              <span>Quelques photos et deux phrases, gratuitement.</span>
            </li>
            <li>
              <span className="ob-step__n">2</span>
              <strong>Comparez les offres</strong>
              <span>Prix, délai, garantie et avis de chaque réparateur.</span>
            </li>
            <li>
              <span className="ob-step__n">3</span>
              <strong>Payez, puis validez</strong>
              <span>L’argent est bloqué par REVIME et versé au réparateur seulement quand vous validez.</span>
            </li>
          </ol>
        </section>
      </div>

      <Faq items={faq} />

      <section className="in sec ob-others">
        <h2>Autres réparations</h2>
        <ul>
          {others.map((c) => (
            <li key={c.seoSlug}>
              <Link href={`/reparation/${c.seoSlug}`} className="lift">
                <span className="ob-sq"><Ic n={CATEGORY_HUGE[c.internalSlug] ?? 'Wrench01'} s={22} /></span>
                <span>{c.titleWord ?? 'Réparation'} {deObj(c.object)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <EndCta title={`Votre ${seo.object} est en panne ?`} sub="Publiez votre demande en deux minutes. C’est gratuit et sans engagement." label="Décrire ma panne" href={publish} />
    </div>
  );
}
