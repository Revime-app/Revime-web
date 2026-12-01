import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../lib/seo';
import { RecentDemandes } from '../HomeIslands';
import { SHOW_SAMPLE } from '../../../components/home/home-sample';
import { Crumb, Faq, Ic, StarsRow } from '../../../components/v3/ui';

export const metadata: Metadata = buildMetadata({
  title: 'Devenir réparateur',
  description: 'Artisan, atelier ou particulier bricoleur : recevez les demandes de réparation de votre quartier, envoyez votre prix, soyez payé à la validation.',
  path: '/devenir-reparateur',
});

const SIGNUP = '/inscription?role=reparateur';

/** Illustration of the réparateur's screen (example demandes and figures). */
const FEED = [
  ['/demo/velo.webp', 'Vélo, frein qui frotte', '1,4 km', 'à l’instant'],
  ['/demo/cafetiere.webp', 'Cafetière qui fuit', '2,1 km', 'il y a 4 min'],
  ['/demo/ordinateur.webp', 'Écran d’iPhone 12', '0,8 km', 'il y a 9 min'],
  ['/demo/manette.webp', 'Manette qui dérive', '3,3 km', 'il y a 15 min'],
];

const TESTIMONIALS = [
  ['/demo/rep-karim.webp', 'Mickael R.', 'Téléphones · Lyon 3e', 'Je ne passe plus mes soirées à répondre au téléphone. Les demandes arrivent avec les photos, je chiffre en une minute.'],
  ['/demo/rep-cycles.webp', 'Claire D.', 'Vélos · Villeurbanne', 'Le paiement bloqué, ça change tout : plus de client qui disparaît après la réparation.'],
  ['/demo/rep-cordonnier.webp', 'Henri B.', 'Cordonnerie · Lyon 2e', 'J’ai un atelier depuis 20 ans, REVIME m’amène une clientèle plus jeune qui ne passait jamais devant.'],
];

export default function DevenirReparateur() {
  return (
    <div className="v3 v3-pro">
      <section className="pro-hero">
        <div className="in">
          <div className="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Crumb here="Devenir réparateur" path="/devenir-reparateur" />
              <span className="eb" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }}><Ic n="Wrench01" s={16} />Pour les pros et les particuliers qui réparent</span>
              <h1 className="rise">Des clients près de chez vous, sans les chercher.</h1>
              <p className="lead rise d1">Les demandes de réparation de votre zone arrivent sur votre téléphone et sur le site. Vous choisissez celles qui vous intéressent, vous fixez votre prix, et vous êtes payé à coup sûr.</p>
              <div className="row rise d2">
                <Link href={SIGNUP} className="btn btn-red">Créer mon compte réparateur<Ic n="ArrowRight01" s={20} /></Link>
                <Link href="/demandes" className="btn" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }}>Voir les demandes en cours</Link>
              </div>
              <div className="ticks rise d3">
                <span><Ic n="Tick02" s={18} />Sans abonnement</span>
                <span><Ic n="Tick02" s={18} />Inscription en 5 minutes</span>
                <span><Ic n="Tick02" s={18} />Paiement garanti</span>
              </div>
            </div>
            <div className="dash" aria-hidden="true">
              <div className="dcard feed">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>Demandes près de vous</strong>
                  <span className="pill pill-green" style={{ fontSize: 12 }}><i className="dot" />En direct</span>
                </div>
                {FEED.map(([img, t, d, w], i) => (
                  <div key={t} className="fi" style={{ animationDelay: `${0.3 + i * 0.5}s` }}>
                    <span className="th" style={{ backgroundImage: `url('${img}')` }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: 14 }}>{t}</strong>
                      <p className="muted" style={{ fontSize: 12 }}><Ic n="Location01" s={12} /> {d} · {w}</p>
                    </div>
                    <span className="btn btn-red" style={{ fontSize: 12, padding: '7px 12px' }}>Faire une offre</span>
                  </div>
                ))}
              </div>
              <div className="dcard earn">
                <p className="muted" style={{ fontSize: 13 }}>Versé ce mois-ci</p>
                <strong style={{ fontSize: 30, letterSpacing: '-.02em' }}>1 240 €</strong>
                <p style={{ fontSize: 13, color: '#146c3a', fontWeight: 700 }}>+18 % vs le mois dernier</p>
                <svg viewBox="0 0 200 60" className="spark">
                  <path d="M0 50 L25 44 L50 46 L75 34 L100 38 L125 24 L150 28 L175 14 L200 10" fill="none" stroke="#f61b39" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="sparkp" />
                  <path d="M0 50 L25 44 L50 46 L75 34 L100 38 L125 24 L150 28 L175 14 L200 10 V60 H0Z" fill="rgba(246,27,57,.08)" />
                </svg>
              </div>
              <div className="dcard rate">
                <span style={{ fontSize: 13 }} className="muted">Votre note</span>
                <div className="row" style={{ gap: 6 }}><strong style={{ fontSize: 24 }}>4,9</strong><StarsRow n={5} s={14} /></div>
                <p className="muted" style={{ fontSize: 12 }}>avis vérifiés de vos clients</p>
              </div>
              <div className="ntf"><Ic n="Notification03" s={18} /><span><strong>Offre acceptée</strong><br />Camille a choisi votre offre · 79 €</span></div>
            </div>
          </div>
        </div>
      </section>

      {SHOW_SAMPLE && (
        <section className="in">
          <div className="figs card">
            {[['2 300', 'demandes publiées ce mois-ci'], ['3,4', 'offres reçues par demande'], ['< 2 h', 'pour la première offre'], ['4,8/5', 'note moyenne des réparateurs']].map(([a, b]) => (
              <div key={b}><strong>{a}</strong><span>{b}</span></div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>Chiffres d’exemple (pré-production).</p>
        </section>
      )}

      <section className="in sec">
        <div className="head">
          <div>
            <h2>Pourquoi les réparateurs choisissent REVIME</h2>
            <p>Tout ce qu’il faut pour trouver des clients et être payé, sans paperasse.</p>
          </div>
        </div>
        <div className="ben v3-stagger">
          {[
            ['Notification03', 'Les demandes viennent à vous', 'Une alerte dès qu’une demande correspond à vos catégories et à votre zone.'],
            ['Tag01', 'Vous fixez votre prix', 'Vous proposez votre tarif et votre délai. Personne ne vous impose un barème.'],
            ['Wallet01', 'Paiement garanti', 'Le client paie avant que vous commenciez. L’argent vous est versé à la validation.'],
            ['Star', 'Une vitrine qui travaille pour vous', 'Vos avis vérifiés et votre badge vous font remonter dans les résultats.'],
            ['Message01', 'Messagerie et suivi', 'Échangez avec le client, envoyez des photos, suivez chaque réparation.'],
            ['Location01', 'Votre zone, vos modes', 'À domicile, à l’atelier ou par colis : vous choisissez comment vous travaillez.'],
          ].map(([n, t, d]) => (
            <div key={t} className="card lift">
              <span className="sq sq-navysoft"><Ic n={n!} s={22} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <RecentDemandes title="Des clients attendent un réparateur en ce moment" cta="Voir toutes les demandes" />

      <div className="band-grey">
        <section className="in sec" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 44px' }}>
            <h2>Commencez en 3 étapes</h2>
            <p className="grey" style={{ marginTop: 10, fontSize: 17 }}>Vous pouvez recevoir vos premières demandes le jour même.</p>
          </div>
          <ol className="flow v3-stagger" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[
              ['UserAdd01', 'Créez votre profil', 'Vos spécialités, votre zone, vos modes et une photo. On vérifie votre identité.', '5 min'],
              ['Notification03', 'Répondez aux demandes', 'Vous voyez la panne et les photos, vous envoyez votre prix, votre délai et votre garantie.', '1 min par offre'],
              ['Wallet01', 'Réparez, soyez payé', 'Le client valide la réparation : le paiement est versé sur votre compte bancaire.', 'à la validation'],
            ].map(([n, t, d, tm], i) => (
              <li key={t}>
                <span className="n"><Ic n={n!} s={28} /></span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'inherit' }}>
                  <span className="pill pill-navy tm">Étape {i + 1} · {tm}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="in sec">
        <div className="head">
          <div>
            <h2>Pro ou particulier, il y a une place pour vous</h2>
            <p>Chaque profil est signalé clairement aux clients.</p>
          </div>
        </div>
        <div className="g2 v3-stagger">
          <div className="kind card">
            <div className="row" style={{ gap: 12 }}>
              <span className="sq sq-navy"><Ic n="Briefcase01" s={22} /></span>
              <div>
                <h3 style={{ fontSize: 22 }}>Professionnel</h3>
                <span className="pill pill-navy" style={{ marginTop: 6 }}><Ic n="CheckmarkBadge01" s={14} />Badge Professionnel vérifié</span>
              </div>
            </div>
            <p className="grey">Artisan, atelier, boutique, auto-entrepreneur.</p>
            <ul>{['SIREN ou SIRET vérifié', 'Badge « Professionnel vérifié » sur votre fiche', 'Pas de limite de missions', 'Toutes les catégories'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
          </div>
          <div className="kind card">
            <div className="row" style={{ gap: 12 }}>
              <span className="sq"><Ic n="UserCheck01" s={22} /></span>
              <div>
                <h3 style={{ fontSize: 22 }}>Particulier</h3>
                <span className="pill" style={{ background: '#f6f7fa', color: '#4b5161', marginTop: 6 }}><Ic n="UserCheck01" s={14} />Identité vérifiée</span>
              </div>
            </div>
            <p className="grey">Bricoleur doué, passionné de vélo, de couture ou d’électronique.</p>
            <ul>{['Identité vérifiée à l’inscription', 'Jusqu’à 10 missions ou 1 500 € sur 12 mois glissants', 'Au-delà, un SIRET est demandé', 'Les clients voient que vous êtes particulier'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <div className="band-pink">
        <section className="in sec">
          <div className="split" style={{ gridTemplateColumns: 'minmax(0,5fr) minmax(0,6fr)', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2>Ce qu’il vous faut pour vous inscrire</h2>
              <p className="lead">Gardez ces éléments sous la main : l’inscription prend environ 5 minutes.</p>
              <Link href={SIGNUP} className="btn btn-red" style={{ alignSelf: 'flex-start' }}>Créer mon compte réparateur</Link>
            </div>
            <ul className="need card" style={{ listStyle: 'none', margin: 0, padding: '6px 22px' }}>
              {[
                ['Id', 'Une pièce d’identité', 'carte d’identité, passeport ou titre de séjour', false],
                ['License', 'Votre numéro SIRET', 'vérifié automatiquement', true],
                ['Bank', 'Un compte bancaire', 'pour recevoir vos paiements', false],
                ['Camera01', 'Une photo de profil', 'les clients choisissent plus volontiers un visage', false],
              ].map(([n, t, d, pro], i) => (
                <li key={t as string} style={i === 3 ? { borderBottom: 0 } : undefined}>
                  <span className="sq sq-white" style={{ border: '1px solid #f3d3d9' }}><Ic n={n as string} s={20} /></span>
                  <span style={{ flex: 1 }}><strong>{t}</strong><br /><span className="grey" style={{ fontSize: 14 }}>{d}</span></span>
                  {pro && <span className="pill pill-navy" style={{ fontSize: 12 }}>Pros</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {SHOW_SAMPLE && (
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Ils réparent avec REVIME</h2>
              <p>Témoignages d’exemple (pré-production).</p>
            </div>
          </div>
          <div className="g3 v3-stagger">
            {TESTIMONIALS.map(([img, n, s, q]) => (
              <figure key={n} className="tst card" style={{ margin: 0 }}>
                <span style={{ color: '#f61b39' }}><Ic n="QuoteUp" s={28} /></span>
                <blockquote>{q}</blockquote>
                <figcaption className="who">
                  <span className="av" style={{ width: 48, height: 48, backgroundImage: `url('${img}')` }} />
                  <span><strong>{n}</strong><br /><span className="grey" style={{ fontSize: 14 }}>{s}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="in" style={{ paddingBottom: 56 }}>
        <div className="apps">
          <div className="t">
            <h2>Tout se gère depuis l’appli, ou ici</h2>
            <p className="lead">Alertes, offres, messagerie, suivi et paiements : le même compte sur le téléphone et sur le site, toujours à jour.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/app-hero.webp" alt="" style={{ width: '100%', height: 340, objectFit: 'contain', padding: 20 }} />
        </div>
      </section>

      <Faq
        title="Questions des réparateurs"
        items={[
          ['Combien coûte REVIME pour un réparateur ?', 'L’inscription est gratuite et sans abonnement. REVIME prend une commission seulement sur les réparations réalisées. Son montant est indiqué dans l’appli et dans les conditions générales.'],
          ['Quand suis-je payé ?', 'Le client paie au moment où il choisit votre offre. L’argent est bloqué par REVIME et vous est versé dès qu’il valide la réparation.'],
          ['Suis-je obligé de répondre à toutes les demandes ?', 'Non. Vous choisissez les demandes qui vous intéressent, et vous réglez vos catégories et votre zone pour ne recevoir que celles-là.'],
          ['Je suis particulier, est-ce que je peux m’inscrire ?', 'Oui, jusqu’à 10 missions ou 1 500 € sur 12 mois glissants. Au-delà, un SIRET vous est demandé.'],
          ['Que se passe-t-il en cas de litige avec un client ?', 'Le client ou vous pouvez ouvrir un litige depuis la commande. REVIME étudie les échanges et les photos avant de décider du versement.'],
        ]}
      />
      <section className="in sec" style={{ paddingTop: 0 }}>
        <div className="endcta" style={{ background: '#25324f' }}>
          <div>
            <h2>Prêt à recevoir vos premières demandes ?</h2>
            <p style={{ color: '#d3d8e4' }}>Inscription gratuite, environ 5 minutes.</p>
          </div>
          <Link href={SIGNUP} className="btn btn-red">Créer mon compte réparateur<Ic n="ArrowRight01" s={20} /></Link>
        </div>
      </section>
    </div>
  );
}
