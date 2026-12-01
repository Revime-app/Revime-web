import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd, organizationJsonLd, websiteJsonLd } from '../../lib/jsonld';
import { buildMetadata } from '../../lib/seo';
import { SITE_TAGLINE } from '../../lib/site';
import { Huge } from '../../components/app/huge';
import { HomePersonal } from './HomeIslands';
import { HomeDemandes, HomeQuickStart, HomeRepairers } from '../../components/home/HomeV2';
import { SCENE0, SCENE1, SCENE2, CARDS } from '../../components/home/home-scenes';
import { SAMPLE_REVIEWS, SAMPLE_STATS, SHOW_SAMPLE } from '../../components/home/home-sample';
import { HomeSwitch } from '../../components/home/SignedInHome';
import '../../components/home/home.css';
import { FEATURED_GUIDES } from '../../lib/guides';
import { ObjectIllustration } from '../../components/v3/ObjectIllustration';

export const metadata: Metadata = buildMetadata({
  title: 'REVIME – Réparation de tous vos objets',
  description: SITE_TAGLINE,
  path: '/',
  absoluteTitle: true,
});

const STEPS = [
  { icon: 'Camera01', title: 'Vous publiez', text: 'Une photo, la panne, votre code postal. Pas besoin de chercher un réparateur.' },
  { icon: 'Notification03', title: 'Vous recevez des offres', text: 'Les réparateurs de votre zone proposent un prix, un délai et une garantie. Vous êtes prévenu à chaque offre.' },
  { icon: 'CheckmarkBadge01', title: 'Vous choisissez, c’est réparé', text: 'Vous payez en ligne. Le réparateur est payé quand vous validez la réparation.' },
];

const MODES = [
  { icon: 'Home01', label: 'À domicile' },
  { icon: 'Store01', label: 'À l’atelier' },
  { icon: 'Package', label: 'Par colis' },
];

const TRACK = [
  { icon: 'LockPassword', title: 'Paiement de 107,40 €', text: 'Votre paiement est bloqué par REVIME, pas versé au réparateur.' },
  { icon: 'Wrench01', title: 'Réparation en cours', text: 'Vous échangez avec le réparateur dans la messagerie.' },
  { icon: 'Notification03', title: 'Réparation terminée', text: 'Vous avez 7 jours pour valider ou signaler un problème.' },
  { icon: 'CheckmarkBadge01', title: 'Vous validez', text: 'Le réparateur est payé. En cas de problème, REVIME examine le dossier.' },
];

const CITIES = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille', 'Nantes', 'Strasbourg', 'Montpellier', 'Nice'];

const FAQ = [
  { q: 'Combien coûte REVIME ?', a: 'Publier une demande et recevoir des offres est gratuit. Si vous choisissez une offre, ses frais de service sont affichés avant de payer.' },
  { q: 'Qui sont les réparateurs ?', a: 'Des professionnels et des particuliers de votre zone. Leur identité est vérifiée, et le SIRET pour les professionnels. Chaque offre indique s’il s’agit d’un pro ou d’un particulier.' },
  { q: 'Que se passe-t-il en cas de problème ?', a: 'Votre paiement reste bloqué tant que vous n’avez pas validé la réparation. En cas de souci, vous ouvrez un litige depuis la commande et REVIME l’étudie.' },
  { q: 'Je peux tout suivre depuis l’appli ?', a: 'Oui. Votre compte est le même sur le site et sur l’appli : demandes, offres, messages et commandes.' },
];

function Stars({ size = 14 }: { size?: number }) {
  return (
    <span className="hm-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size}>
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

/**
 * The home, for everyone. Server-rendered so search engines read it; the parts that depend on who
 * is looking (the demande in progress, the latest demandes and réparateurs) fill in on the client.
 * Layout and copy follow the approved mockup (« REVIME – Maquettes du site »).
 */
export default function HomePage() {
  return (
    <HomeSwitch>
    <div className="hm">
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />

      {/* Hero: the app's banner, the promise, the one action. */}
      <section className="hm-in hm-herowrap">
        <div className="hm-hero">
          <div className="hm-hero__text">
            <HomePersonal slot="greeting" />
            <h1 className="hm-rise">
              Un objet cassé ?<br />
              Trouvez le réparateur qu’il vous faut.
            </h1>
            <p className="hm-rise hm-d1">Publiez une demande gratuite. Les réparateurs près de chez vous vous envoient leurs offres.</p>
            <Link href="/publier" className="hm-btn hm-btn--white hm-rise hm-d2">
              Publier une demande <Huge name="ArrowRight01" size={20} />
            </Link>
          </div>
          <div className="hm-hero__art" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hm-bob" src="/illustrations/banner1.webp" alt="" />
            <span className="hm-chip hm-bob hm-chip--a">
              <span className="hm-chip__icon"><Huge name="Notification03" size={18} /></span>
              <span><strong>Nouvelle offre reçue</strong>Vous comparez, vous choisissez</span>
            </span>
            <span className="hm-chip hm-bob hm-chip--b">
              <span className="hm-chip__icon"><Huge name="CheckmarkBadge01" size={18} /></span>
              <span><strong>Réparé et validé</strong>Le réparateur est payé</span>
            </span>
          </div>
        </div>
      </section>

      <section className="hm-in hm-quickwrap">
        <HomeQuickStart />
      </section>

      <div className="hm-in">
        <HomePersonal slot="active" />
      </div>

      {SHOW_SAMPLE && (
        <section className="hm-in hm-stats" aria-label="REVIME en chiffres">
          <ul>
            {SAMPLE_STATS.map((s) => (
              <li key={s.label}>
                <span className="hm-sq"><Huge name={s.icon} size={24} /></span>
                <span>
                  <strong>{s.value}</strong>
                  {s.label}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* How it works: a timeline, not a row of boxes. */}
      <div className="hm-band hm-band--grey">
        <section className="hm-in hm-sec hm-steps">
          <h2 className="hm-center">Une demande, des offres, c’est réparé</h2>
          <ol>
            <span className="hm-steps__line" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className={i === 0 ? 'hm-steps__dot hm-pulse' : 'hm-steps__dot'} style={{ animationDelay: `${0.4 + i * 0.5}s` }}>
                  <Huge name={s.icon} size={30} />
                </span>
                <span className="hm-steps__n">Étape {i + 1}</span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Home, workshop or parcel: one animated scene each. */}
      <section className="hm-in hm-sec hm-modes">
        <div className="hm-modes__text">
          <h2>
            Faites réparer
            <span className="hm-modes__word">
              <span className="cyc c0">chez vous.</span>
              <span className="cyc c1">à l’atelier.</span>
              <span className="cyc c2">par colis.</span>
            </span>
          </h2>
          <p>Chaque réparateur indique comment il travaille. Vous choisissez ce qui vous arrange, et le prix de l’envoi est affiché avant de payer.</p>
          <div className="hm-tabs" aria-hidden="true">
            {MODES.map((m, i) => (
              <span key={m.label} className={`hm-tab c${i}`}>
                <Huge name={m.icon} size={20} /> {m.label}
                <span className={`hm-tab__bar c${i}`} />
              </span>
            ))}
          </div>
        </div>
        <div className="hm-stage" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SCENE0 + SCENE1 + SCENE2 + CARDS }} />
      </section>

      <HomeRepairers />

      {/* An offer, line by line, before choosing. */}
      <section className="hm-in hm-sec hm-split">
        <div className="hm-split__text">
          <h2>Aucune mauvaise surprise</h2>
          <p>Sur chaque offre, tout est écrit avant de choisir : le prix total frais compris, pro ou particulier, le délai, la garantie, votre droit de rétractation et les avis vérifiés.</p>
          <Link href="/classement">Comment les offres sont classées</Link>
        </div>
        <article className="hm-offer" aria-label="Exemple d’offre">
          <p className="hm-offer__eb">Exemple d’offre</p>
          <div className="hm-offer__who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demo/rep-karim.webp" alt="" />
            <span>
              <strong>Mickael R.</strong>
              <span className="hm-muted"><Stars size={13} /> 4,9 · 212 avis vérifiés</span>
            </span>
          </div>
          <span className="hm-badge"><Huge name="CheckmarkBadge01" size={16} /> Professionnel vérifié</span>
          <dl>
            <dt>Réparation (écran iPhone 13)</dt><dd>100,00 €</dd>
            <dt>Protection REVIME</dt><dd>7,40 €</dd>
            <dt className="hm-offer__total">Total</dt><dd className="hm-offer__total">107,40 €</dd>
            <dt>Délai</dt><dd>2 jours</dd>
            <dt>Garantie</dt><dd>6 mois</dd>
            <dt>Rétractation</dt><dd>14 jours*</dd>
          </dl>
          <span className="hm-btn hm-btn--red hm-btn--block">Choisir cette offre</span>
          <p className="hm-offer__note">* sauf si vous demandez la réparation avant la fin du délai. Votre paiement reste bloqué jusqu’à votre validation.</p>
        </article>
      </section>

      <HomeDemandes />

      {/* Protection: few words on the left, the animated order on the right. */}
      <div className="hm-band hm-band--navy">
        <section className="hm-in hm-sec hm-protect">
          <div className="hm-protect__text">
            <span className="hm-eb"><Huge name="SecurityCheck" size={18} /> Protection REVIME</span>
            <h2>Votre argent est protégé jusqu’au bout</h2>
            <p>Le réparateur n’est payé qu’une fois que vous avez validé la réparation.</p>
            <div className="hm-protect__tiles">
              <div><strong>0 €</strong>versé avant votre validation</div>
              <div><strong>7 jours</strong>pour vérifier la réparation</div>
              <div><strong>REVIME</strong>garde votre paiement</div>
            </div>
            <Link href="/protection-revime">Comment fonctionne la Protection REVIME</Link>
          </div>
          <div className="hm-track" aria-hidden="true">
            <div className="hm-track__head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/demo/rep-karim.webp" alt="" />
              <span>
                <strong>Écran d’iPhone 13</strong>
                <span className="hm-muted">avec Mickael R.</span>
              </span>
              <strong>107,40 €</strong>
            </div>
            <ol>
              <span className="hm-track__rail" />
              <span className="hm-track__fill" />
              {TRACK.map((t, k) => (
                <li key={t.title} className={`hm-ps${k}`}>
                  <span className="hm-track__icon"><Huge name={t.icon} size={20} /></span>
                  <span>
                    <strong>{t.title}</strong>
                    {t.text}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {SHOW_SAMPLE && (
        <section className="hm-sec hm-reviews">
          <div className="hm-in">
            <h2>Ils ont fait réparer avec REVIME</h2>
            <p className="hm-sub">4,8/5 sur 2 340 avis, laissés uniquement après une réparation payée sur REVIME.</p>
          </div>
          <div className="hm-marq">
            <div className="hm-marq__track">
              {[...SAMPLE_REVIEWS, ...SAMPLE_REVIEWS].map((r, i) => (
                <figure key={i} aria-hidden={i >= SAMPLE_REVIEWS.length}>
                  <Stars size={16} />
                  <blockquote>« {r.text} »</blockquote>
                  <figcaption>
                    <strong>{r.name}</strong> · {r.object} · avis vérifié
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="hm-band hm-band--grey">
        <section className="hm-in hm-sec">
          <div className="hm-head">
            <div>
              <h2>Avant d’appeler : nos guides de panne</h2>
              <p>Les vérifications simples à faire avant de publier une demande. Parfois, elles suffisent.</p>
            </div>
            <Link href="/guides" className="hm-more">
              Tous les guides <Huge name="ArrowRight01" size={18} />
            </Link>
          </div>
          <div className="hm-grid3">
            {FEATURED_GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="hm-guide hm-lift">
                <span className="hm-guide__photo hm-guide__photo--art">
                  <ObjectIllustration name={g.illustration} />
                </span>
                <span className="hm-guide__body">
                  <span className="hm-cat">{g.category}</span>
                  <strong>{g.title}</strong>
                  <span className="hm-muted">Par l’équipe REVIME · {g.minutes} min de lecture</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section className="hm-in hm-sec">
          <h2>Des réparateurs près de chez vous</h2>
          <div className="hm-cities">
            {CITIES.map((c) => (
              <Link key={c} href={`/reparateurs?q=${encodeURIComponent(c)}`} className="hm-lift">
                <Huge name="Location01" size={18} /> Réparateur à {c}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* The app, then the réparateurs. */}
      <section className="hm-in hm-sec">
        <div className="hm-app">
          <div className="hm-app__text">
            <span className="hm-app__rate"><Stars size={13} /> L’appli REVIME, sur iPhone et Android</span>
            <h2>
              Votre réparation,
              <br />
              dans votre poche.
            </h2>
            <ul>
              <li><span className="hm-sq hm-sq--white"><Huge name="Notification03" size={20} /></span><span><strong>Alerté</strong> à chaque nouvelle offre</span></li>
              <li><span className="hm-sq hm-sq--white"><Huge name="Message01" size={20} /></span><span><strong>Discutez</strong> avec le réparateur, photos comprises</span></li>
              <li><span className="hm-sq hm-sq--white"><Huge name="Package" size={20} /></span><span><strong>Suivez</strong> votre colis et votre paiement</span></li>
            </ul>
            <div className="hm-stores">
              <a href="https://apps.apple.com/fr/search?term=revime" className="hm-store" rel="noopener">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" aria-hidden="true"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.9-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3z" /></svg>
                <span><small>Télécharger dans</small>l’App Store</span>
              </a>
              <a href="https://play.google.com/store/search?q=revime&c=apps" className="hm-store" rel="noopener">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 2.8v18.4c0 .4.4.6.7.4L15 12 4.7 2.4c-.3-.2-.7 0-.7.4z" fill="#34a853" /><path d="M15 12l3.3 3.3 3-1.7c.8-.5.8-1.6 0-2.1l-3-1.8z" fill="#fbbc04" /><path d="M4.7 2.4L15 12l3.3-3.3L6.1 1.9c-.5-.3-1-.1-1.4.5z" fill="#4285f4" /><path d="M4.7 21.6c.4.6.9.8 1.4.5l12.2-6.8L15 12z" fill="#ea4335" /></svg>
                <span><small>Disponible sur</small>Google Play</span>
              </a>
            </div>
          </div>
          <div className="hm-app__art" aria-hidden="true">
            <span className="hm-app__disc" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hm-bob" src="/illustrations/app-hero.webp" alt="" />
            <span className="hm-chip hm-bob hm-chip--c">
              <span className="hm-chip__icon hm-chip__icon--green"><Huge name="CheckmarkBadge01" size={18} /></span>
              <span><strong>Paiement libéré</strong>après votre validation</span>
            </span>
          </div>
        </div>
      </section>

      <section className="hm-in hm-sec">
        <div className="hm-pro">
          <div className="hm-pro__text">
            <span className="hm-eb hm-eb--navy"><Huge name="Wrench01" size={16} /> Pour les réparateurs</span>
            <h2>Des clients près de chez vous attendent un réparateur.</h2>
            <ul>
              <li><span className="hm-sq hm-sq--navy"><Huge name="Notification03" size={22} /></span><span><strong>Les demandes viennent à vous</strong>Vous êtes alerté dès qu’un objet de votre spécialité est publié près de chez vous.</span></li>
              <li><span className="hm-sq hm-sq--navy"><Huge name="Coins01" size={22} /></span><span><strong>Vous fixez votre prix</strong>Pas d’abonnement, inscription gratuite.</span></li>
              <li><span className="hm-sq hm-sq--navy"><Huge name="SecurityCheck" size={22} /></span><span><strong>Vous êtes payé à coup sûr</strong>Le client paie à la commande, vous recevez l’argent dès qu’il valide.</span></li>
            </ul>
            <Link href="/devenir-reparateur" className="hm-btn hm-btn--navy">
              Devenir réparateur <Huge name="ArrowRight01" size={20} />
            </Link>
          </div>
          <div className="hm-pro__art" aria-hidden="true">
            <div className="hm-board">
              <div className="hm-board__head">
                <span>
                  <small>Mode réparateur</small>
                  <strong>Demandes près de vous</strong>
                </span>
                <span className="hm-board__new"><span className="hm-dot" /> Nouvelles demandes</span>
              </div>
              {[
                ['/demo/bottines.webp', 'Bottines, semelles usées', '1,8 km · il y a 4 min'],
                ['/demo/montre.webp', 'Montre, verre rayé', '3,1 km · il y a 12 min'],
                ['/demo/velo.webp', 'Vélo, frein qui frotte', '2,4 km · il y a 25 min'],
              ].map(([img, t, d], k) => (
                <div key={t} className="hm-board__row hm-rise" style={{ animationDelay: `${0.2 + k * 0.25}s` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" />
                  <span>
                    <strong>{t}</strong>
                    <span className="hm-muted">{d}</span>
                  </span>
                  <span className="hm-board__cta">Faire une offre</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="hm-in hm-sec hm-faq">
        <div>
          <h2>Questions fréquentes</h2>
          <p>
            Une autre question ? Écrivez-nous à <a href="mailto:support@revime.fr">support@revime.fr</a>
          </p>
        </div>
        <div>
          {FAQ.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="hm-in hm-sec hm-endwrap">
        <div className="hm-end">
          <h2>
            Un objet cassé ?<br />
            On s’en occupe.
          </h2>
          <p>Votre demande en 2 minutes, c’est gratuit.</p>
          <Link href="/publier" className="hm-btn hm-btn--red hm-pulse">
            Publier une demande <Huge name="ArrowRight01" size={20} />
          </Link>
        </div>
      </section>
    </div>
    </HomeSwitch>

  );
}
