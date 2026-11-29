import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../../lib/seo';
import { Faq, Ic } from '../../../../components/v3/ui';

export const metadata: Metadata = buildMetadata({
  title: 'Comment ça marche pour les réparateurs',
  description: 'Recevez les demandes de réparation de votre zone, envoyez votre prix, réparez : le paiement est bloqué avant de commencer et versé à la validation.',
  path: '/comment-ca-marche/reparateur',
});

const SIGNUP = '/inscription?role=reparateur';

/** Illustrations of the réparateur's screens (example demandes, not real ones). */
const FEED = [
  ['/demo/velo.webp', 'Vélo, frein qui frotte', '1,4 km · à l’instant'],
  ['/demo/cafetiere.webp', 'Cafetière qui fuit', '2,1 km · il y a 4 min'],
  ['/demo/manette.webp', 'Manette qui dérive', '3,3 km · il y a 15 min'],
];

const U1 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <strong>Votre configuration</strong>
      <span className="muted" style={{ fontSize: 13 }}>3 sur 4</span>
    </div>
    <div className="bar2"><i /></div>
    <ul className="chk">
      {[['Spécialités et zone', 'd'], ['Photo de profil', 'd'], ['Identité vérifiée', 'd'], ['Versements activés', 'c']].map(([t, c]) => (
        <li key={t} className={c}>
          <span className="b">{c === 'd' && <Ic n="Tick02" s={12} />}</span>
          {t}
        </li>
      ))}
    </ul>
    <p className="ok" style={{ color: '#25324f' }}><Ic n="CheckmarkBadge01" s={15} />Badge vérifié affiché sur votre fiche</p>
  </div>
);
const U2 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <strong>Demandes près de vous</strong>
      <span className="pill pill-green" style={{ fontSize: 12 }}><i className="dot" />En direct</span>
    </div>
    <div className="fl">
      {FEED.map(([img, t, d]) => (
        <div key={t} className="it">
          <span className="thumb" style={{ width: 44, height: 44, backgroundImage: `url('${img}')` }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ fontSize: 14 }}>{t}</strong>
            <p className="muted" style={{ fontSize: 12 }}>{d}</p>
          </div>
          <span className="btn btn-navy" style={{ fontSize: 12, padding: '7px 12px' }}>Voir</span>
        </div>
      ))}
    </div>
    <p className="muted" style={{ fontSize: 13 }}>Filtrées selon vos catégories et votre zone.</p>
  </div>
);
const U3 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
      <span className="thumb" style={{ backgroundImage: "url('/demo/velo.webp')" }} />
      <div>
        <strong style={{ fontSize: 15 }}>Vélo, frein qui frotte</strong>
        <p className="muted" style={{ fontSize: 12 }}>Villeurbanne · 1,4 km</p>
      </div>
    </div>
    <div className="inp on"><span className="grey">Votre prix</span><strong>45 €</strong></div>
    <div className="inp"><span className="grey">Délai</span><strong>Demain</strong></div>
    <div className="inp"><span className="grey">Mode</span><strong>À domicile</strong></div>
    <span className="btn btn-navy" style={{ width: '100%', fontSize: 15, padding: 13 }}>Envoyer mon offre</span>
  </div>
);
const U4 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
      <span className="sq sq-navy"><Ic n="Wallet01" s={22} /></span>
      <div>
        <strong>Paiement garanti</strong>
        <p className="grey" style={{ fontSize: 14 }}>Le client a payé : l’argent est bloqué par REVIME pour vous.</p>
      </div>
    </div>
    <div className="track">
      <div className="track-bar"><i /></div>
      {[['Payé', 'CreditCard'], ['Réparé', 'Wrench01'], ['Validé', 'Tick02'], ['Versé', 'Wallet01']].map(([t, n], i) => (
        <div key={t} className={i < 3 ? 'tk done' : 'tk'}>
          <span><Ic n={n!} s={14} /></span>
          {t}
        </div>
      ))}
    </div>
    <div className="bub in" style={{ maxWidth: '100%' }}>Merci, tout fonctionne ! J’ai validé la réparation.</div>
  </div>
);

const STEPS = [
  { t: 'Créez votre profil', d: 'Vos spécialités, votre zone, vos modes (domicile, atelier, colis) et une photo. On vérifie votre identité, et votre SIRET si vous êtes pro.', tip: 'Environ 5 minutes. Vous pouvez commencer en particulier et passer pro plus tard.', ui: U1 },
  { t: 'Recevez les demandes de votre zone', d: 'Une alerte dès qu’une demande correspond à vos catégories. Vous voyez la panne, les photos et la distance avant de répondre.', tip: 'Vous ne répondez qu’aux demandes qui vous intéressent.', ui: U2 },
  { t: 'Envoyez votre offre', d: 'Votre prix, votre délai et votre mode. Le client compare les offres et choisit. Vous pouvez aussi recevoir des demandes de devis directes.', tip: 'Personne ne vous impose de barème : c’est vous qui fixez le prix.', ui: U3 },
  { t: 'Réparez, vous êtes payé', d: 'Le client paie avant que vous commenciez : l’argent est bloqué par REVIME. Quand il valide la réparation, le paiement vous est versé.', tip: 'Un souci ? Le litige est étudié par REVIME, échanges et photos à l’appui.', ui: U4 },
];

export default function CommentCaMarcheReparateur() {
  return (
    <div className="v3 v3-how v3-howpro">
      <section className="how-hero">
        <div className="in">
          <div className="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <nav className="crumb" aria-label="Fil d’Ariane">
                <Link href="/">Accueil</Link>›<Link href="/comment-ca-marche">Comment ça marche</Link>›<span>Je répare</span>
              </nav>
              <div className="seg2">
                <Link href="/comment-ca-marche"><Ic n="User" s={18} />Je fais réparer</Link>
                <Link href="/comment-ca-marche/reparateur" className="on" aria-current="page"><Ic n="Wrench01" s={18} />Je répare</Link>
              </div>
              <h1 className="rise">Les demandes viennent à vous. Vous choisissez, vous réparez, vous êtes payé.</h1>
              <p className="lead rise d1">Pro ou particulier, REVIME vous envoie les demandes de réparation de votre zone. Vous fixez votre prix, et le paiement est garanti avant de commencer.</p>
              <div className="row rise d2">
                <Link href={SIGNUP} className="btn btn-navy">Créer mon compte réparateur<Ic n="ArrowRight01" s={20} /></Link>
                <Link href="/demandes" className="btn btn-line">Voir les demandes en cours</Link>
              </div>
              <div className="kpis rise d3">
                <div><strong>5 min</strong><span>pour s’inscrire</span></div>
                <div><strong>0 €</strong><span>d’abonnement</span></div>
                <div><strong>Garanti</strong><span>paiement bloqué avant de commencer</span></div>
              </div>
            </div>
            <div className="stage" aria-hidden="true">
              <div className="phone">
                <div className="ph-top"><span>9:41</span><span className="notch" /><span><Ic n="Notification03" s={14} /></span></div>
                <div className="ph-body">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: 15 }}>Demandes près de vous</strong>
                    <span className="pill pill-green" style={{ fontSize: 11 }}><i className="dot" />3</span>
                  </div>
                  {FEED.map(([img, t, d], i) => (
                    <div key={t} className="of anim" style={{ animationDelay: `${0.5 + i * 0.8}s` }}>
                      <span className="thumb" style={{ width: 42, height: 42, backgroundImage: `url('${img}')` }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ fontSize: 14 }}>{t}</strong>
                        <p className="grey" style={{ fontSize: 12 }}>{d}</p>
                      </div>
                    </div>
                  ))}
                  <span className="btn btn-navy" style={{ width: '100%', fontSize: 15, padding: 13 }}>Faire une offre</span>
                </div>
              </div>
              <div className="toast t1"><Ic n="Notification03" s={18} /><span><strong>Nouvelle demande</strong><br />Vélo · 1,4 km de chez vous</span></div>
              <div className="toast t2"><Ic n="Wallet01" s={18} /><span><strong>Paiement versé</strong><br />Camille a validé · 79 €</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="band-grey">
        <section className="in sec" style={{ paddingTop: 64, paddingBottom: 72 }}>
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 56px' }}>
            <h2>4 étapes, de l’inscription au premier paiement</h2>
            <p className="grey" style={{ marginTop: 12, fontSize: 17 }}>Ce que vous verrez, écran par écran, dans l’appli comme sur le site.</p>
          </div>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s.t} className="st" data-rv="">
                <div className="txt">
                  <h2 style={{ fontSize: 32 }}>{s.t}</h2>
                  <p className="d">{s.d}</p>
                  <p className="tip"><Ic n="InformationCircle" s={16} /><span>{s.tip}</span></p>
                </div>
                <span className="num">{i + 1}</span>
                {s.ui}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="in sec">
        <div className="head">
          <div>
            <h2>Pro ou particulier</h2>
            <p>Les deux sont les bienvenus, et chaque profil est signalé clairement aux clients.</p>
          </div>
        </div>
        <div className="ways v3-stagger">
          <div className="way card">
            <div className="row" style={{ gap: 12 }}><span className="sq sq-navy"><Ic n="Briefcase01" s={22} /></span><h3 style={{ fontSize: 24 }}>Professionnel</h3></div>
            <ul>{['SIREN ou SIRET vérifié', 'Badge « Professionnel vérifié »', 'Pas de limite de missions'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
          </div>
          <div className="way card">
            <div className="row" style={{ gap: 12 }}><span className="sq"><Ic n="UserCheck01" s={22} /></span><h3 style={{ fontSize: 24 }}>Particulier</h3></div>
            <ul>{['Identité vérifiée', 'Jusqu’à 10 missions ou 1 500 € sur 12 mois glissants', 'Au-delà, un SIRET est demandé'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <div className="band-navy">
        <section className="in sec" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="prot">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <span className="eb" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }}><Ic n="Shield01" s={16} />Paiement garanti</span>
              <h2 style={{ color: '#fff' }}>Vous êtes payé, à coup sûr</h2>
              <ol className="pl" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {[
                  ['Le client paie avant', 'L’argent est bloqué par REVIME dès qu’il choisit votre offre.', 'LockPassword'],
                  ['Vous réparez sereinement', 'Vous échangez avec lui dans la messagerie et suivez la commande.', 'Wrench01'],
                  ['Il valide, vous êtes versé', 'Le paiement part sur votre compte bancaire. En cas de litige, REVIME étudie le dossier.', 'Wallet01'],
                ].map(([t, d, n]) => (
                  <li key={t}>
                    <span className="sq sq-white" style={{ width: 52, height: 52, borderRadius: 16 }}><Ic n={n!} s={24} /></span>
                    <div><h3>{t}</h3><p>{d}</p></div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="shield" aria-hidden="true">
              <span className="ring" style={{ width: 330, height: 330 }} />
              <span className="ring" style={{ width: 230, height: 230, animationDirection: 'reverse' }} />
              <span className="core" style={{ background: '#fff', color: '#25324f' }}><Ic n="Wallet01" s={64} /></span>
              <span className="chipf" style={{ top: 30, left: '4%' }}><Ic n="Tick02" s={16} />Client vérifié</span>
              <span className="chipf" style={{ top: 150, right: 0, animationDelay: '-2s' }}><Ic n="Tick02" s={16} />Argent bloqué</span>
              <span className="chipf" style={{ bottom: 36, left: '10%', animationDelay: '-3s' }}><Ic n="Tick02" s={16} />Versé à la validation</span>
            </div>
          </div>
        </section>
      </div>

      <Faq
        title="Questions des réparateurs"
        items={[
          ['Combien coûte REVIME pour un réparateur ?', 'L’inscription est gratuite et sans abonnement. REVIME prend une commission seulement sur les réparations réalisées. Son montant est indiqué dans l’appli et dans les conditions générales.'],
          ['Quand suis-je payé ?', 'Dès que le client valide la réparation. L’argent est bloqué par REVIME depuis le moment où il a payé votre offre.'],
          ['Suis-je obligé de répondre à toutes les demandes ?', 'Non. Vous choisissez, et vous réglez vos catégories et votre zone.'],
          ['Je suis particulier, est-ce que je peux m’inscrire ?', 'Oui, jusqu’à 10 missions ou 1 500 € sur 12 mois glissants. Au-delà, un SIRET vous est demandé.'],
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
