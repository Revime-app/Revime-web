import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../lib/seo';
import { Crumb, EndCta, Faq, Ic, StarsRow } from '../../../components/v3/ui';

export const metadata: Metadata = buildMetadata({
  title: 'Comment ça marche',
  description: 'Décrivez la panne, recevez des offres de réparateurs près de chez vous, comparez, et payez seulement quand c’est réparé.',
  path: '/comment-ca-marche',
});

/** Illustration of the app's screens: example offers, not real réparateurs. */
const OFFERS = [
  { img: '/demo/rep-karim.webp', n: 'Mickael R.', note: '4,9', when: 'Aujourd’hui, à l’atelier', price: '79 €' },
  { img: '/demo/rep-cycles.webp', n: 'Claire D.', note: '4,8', when: 'Demain, à domicile', price: '85 €' },
  { img: '/demo/rep-sofia.webp', n: 'Sofia M.', note: '5,0', when: 'Sous 3 jours, par colis', price: '72 €' },
];

function OfferRow({ o, i }: { o: (typeof OFFERS)[number]; i: number }) {
  return (
    <div className="of anim" style={{ animationDelay: `${0.5 + i * 0.8}s` }}>
      <span className="av" style={{ width: 42, height: 42, backgroundImage: `url('${o.img}')` }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong>{o.n}</strong>{' '}
        <span className="muted" style={{ fontSize: 13 }}>
          <StarsRow n={1} s={12} /> {o.note}
        </span>
        <p className="grey" style={{ fontSize: 13 }}>{o.when}</p>
      </div>
      <strong style={{ fontSize: 18 }}>{o.price}</strong>
    </div>
  );
}

const UI1 = (
  <div className="ui" aria-hidden="true">
    <p className="ui-l">Qu’est-ce qui est en panne ?</p>
    <div className="row" style={{ gap: 8 }}>
      {[['Téléphone', 'SmartPhone01'], ['Ordinateur', 'Laptop'], ['Vélo', 'Bicycle01']].map(([t, n], i) => (
        <span key={t} className={i === 0 ? 'chip on' : 'chip'} style={{ fontSize: 13, padding: '7px 12px' }}>
          <Ic n={n!} s={15} />
          {t}
        </span>
      ))}
    </div>
    <p className="ui-l">Photos</p>
    <div className="row" style={{ gap: 8 }}>
      <span className="thumb" style={{ width: 64, height: 64, backgroundImage: "url('/demo/ordinateur.webp')" }} />
      <span className="thumb add"><Ic n="Camera01" s={20} /></span>
    </div>
    <p className="ui-l">Décrivez la panne</p>
    <div className="ui-f">
      L’écran est fissuré en bas à droite, le tactile marche encore.<span className="caret" />
    </div>
    <p className="ok"><Ic n="Tick02" s={15} />Assez détaillé</p>
  </div>
);
const UI2 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <strong>3 offres reçues</strong>
      <span className="pill pill-green" style={{ fontSize: 12 }}>Nouveau</span>
    </div>
    {OFFERS.map((o, i) => <OfferRow key={o.n} o={o} i={i} />)}
    <p className="muted" style={{ fontSize: 13 }}>Comparez le prix, la note, le délai et le mode.</p>
  </div>
);
const UI3 = (
  <div className="ui" aria-hidden="true">
    <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
      <span className="sq sq-navy"><Ic n="LockPassword" s={22} /></span>
      <div>
        <strong>Paiement bloqué par REVIME</strong>
        <p className="grey" style={{ fontSize: 14 }}>Le réparateur ne reçoit rien tant que vous n’avez pas validé.</p>
      </div>
    </div>
    <div className="track">
      <div className="track-bar"><i /></div>
      {[['Payé', 'CreditCard'], ['Bloqué', 'LockPassword'], ['Réparé', 'Wrench01'], ['Versé', 'Tick02']].map(([t, n], i) => (
        <div key={t} className={i < 2 ? 'tk done' : 'tk'}>
          <span><Ic n={n!} s={14} /></span>
          {t}
        </div>
      ))}
    </div>
    <span className="btn btn-red" style={{ width: '100%', fontSize: 15, padding: 13 }}>Choisir cette offre et payer</span>
  </div>
);
const UI4 = (
  <div className="ui" aria-hidden="true">
    <div className="bub in">Votre écran est changé, vous pouvez passer le récupérer.</div>
    <div className="bub out">Super, merci ! J’arrive.</div>
    <div className="done-card">
      <strong>La réparation est terminée ?</strong>
      <p className="grey" style={{ fontSize: 14, margin: '4px 0 10px' }}>Validez pour verser le paiement au réparateur.</p>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <StarsRow n={5} s={22} />
        <span className="btn btn-red btn-sm">Valider la réparation</span>
      </div>
    </div>
  </div>
);

const STEPS = [
  { t: 'Décrivez la panne', d: 'Une photo, quelques mots et votre code postal. Le formulaire vous guide en 4 étapes, environ 2 minutes.', tip: 'Pas de compte ? On vous le demande au moment de publier, sans rien perdre de ce que vous avez écrit.', ui: UI1 },
  { t: 'Recevez des offres', d: 'Les réparateurs vérifiés de votre zone vous répondent avec un prix, un délai et un mode : à domicile, à l’atelier ou par colis.', tip: 'Vous êtes prévenu à chaque nouvelle offre, sur le site comme dans l’appli : c’est le même compte.', ui: UI2 },
  { t: 'Choisissez et payez en sécurité', d: 'Vous choisissez l’offre qui vous convient et vous payez en ligne. L’argent est bloqué par REVIME, pas versé au réparateur.', tip: 'Les frais de service sont affichés avant de payer. Aucune surprise.', ui: UI3 },
  { t: 'Faites réparer, puis validez', d: 'Vous échangez dans la messagerie et suivez l’avancement. Quand c’est réparé, vous validez : le réparateur est payé, et vous laissez un avis.', tip: 'Un problème ? Ouvrez un litige depuis la commande, REVIME l’étudie.', ui: UI4 },
];

const PROT = [
  ['Vous payez en ligne', 'Votre argent est bloqué par REVIME, pas versé au réparateur.', 'LockPassword'],
  ['Le réparateur répare', 'Vous échangez avec lui dans la messagerie et suivez l’avancement.', 'Wrench01'],
  ['Vous validez, il est payé', 'Un souci ? Vous ouvrez un litige depuis la commande et REVIME l’étudie.', 'SecurityCheck'],
];

export default function CommentCaMarche() {
  return (
    <div className="v3 v3-how">
      <section className="how-hero">
        <div className="in">
          <div className="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Crumb here="Comment ça marche" />
              <div className="seg2">
                <a href="#client" className="on"><Ic n="User" s={18} />Je fais réparer</a>
                <a href="#reparateur"><Ic n="Wrench01" s={18} />Je répare</a>
              </div>
              <h1 className="rise">Vous décrivez la panne. Les réparateurs viennent à vous.</h1>
              <p className="lead rise d1">Fini les appels à cinq ateliers. Vous publiez une demande, vous comparez les offres, et vous ne payez le réparateur qu’une fois la réparation validée.</p>
              <div className="row rise d2">
                <Link href="/publier" className="btn btn-red">Publier une demande<Ic n="ArrowRight01" s={20} /></Link>
                <a href="#client" className="btn btn-line"><Ic n="PlayCircle" s={20} />Voir les étapes</a>
              </div>
              <div className="kpis rise d3">
                <div><strong>2 min</strong><span>pour publier</span></div>
                <div><strong>4 étapes</strong><span>de la panne à l’objet réparé</span></div>
                <div><strong>0 €</strong><span>pour publier et comparer</span></div>
              </div>
            </div>
            <div className="stage" aria-hidden="true">
              <div className="phone">
                <div className="ph-top"><span>9:41</span><span className="notch" /><span><Ic n="Notification03" s={14} /></span></div>
                <div className="ph-body">
                  <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
                    <span className="thumb" style={{ backgroundImage: "url('/demo/ordinateur.webp')" }} />
                    <div>
                      <strong style={{ fontSize: 15 }}>Écran d’iPhone 13 fissuré</strong>
                      <p className="muted" style={{ fontSize: 12 }}>Publiée il y a 12 min</p>
                    </div>
                  </div>
                  <div className="ph-status"><i className="dot" />3 offres reçues</div>
                  {OFFERS.map((o, i) => <OfferRow key={o.n} o={o} i={i} />)}
                  <span className="btn btn-red" style={{ width: '100%', fontSize: 15, padding: 13 }}>Comparer les 3 offres</span>
                </div>
              </div>
              <div className="toast t1"><Ic n="Notification03" s={18} /><span><strong>Nouvelle offre</strong><br />Claire D. vous propose 85 €</span></div>
              <div className="toast t2"><Ic n="Message01" s={18} /><span><strong>Mickael R.</strong><br />« Je peux le faire dès 14 h »</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="band-grey" id="client">
        <section className="in sec" style={{ paddingTop: 64, paddingBottom: 72 }}>
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 56px' }}>
            <h2>4 étapes, de la panne à l’objet réparé</h2>
            <p className="grey" style={{ marginTop: 12, fontSize: 17 }}>Voici exactement ce que vous verrez, écran par écran, sur le site comme dans l’appli.</p>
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
            <h2>Deux façons de demander</h2>
            <p>Selon que vous avez déjà un réparateur en tête ou non.</p>
          </div>
        </div>
        <div className="ways v3-stagger">
          <div className="way" style={{ background: '#fff5f6', border: '1.5px solid #f61b39' }}>
            <span className="pill pill-red" style={{ alignSelf: 'flex-start' }}>Le plus utilisé</span>
            <div className="row" style={{ gap: 12 }}><span className="sq sq-red"><Ic n="Megaphone01" s={22} /></span><h3 style={{ fontSize: 24 }}>Publier une demande</h3></div>
            <p className="grey" style={{ fontSize: 16 }}>Vous décrivez la panne une seule fois. Tous les réparateurs concernés de votre zone peuvent vous faire une offre.</p>
            <ul>{['Plusieurs offres à comparer', 'Idéal si vous ne connaissez personne', 'Prix et délais côte à côte'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
            <Link href="/publier" className="btn btn-red" style={{ alignSelf: 'flex-start', marginTop: 6 }}>Publier une demande</Link>
          </div>
          <div className="way card">
            <span className="pill pill-navy" style={{ alignSelf: 'flex-start' }}>Ciblé</span>
            <div className="row" style={{ gap: 12 }}><span className="sq sq-navy"><Ic n="UserCheck01" s={22} /></span><h3 style={{ fontSize: 24 }}>Demander un devis</h3></div>
            <p className="grey" style={{ fontSize: 16 }}>Vous avez repéré un réparateur sur REVIME ? Envoyez-lui directement votre demande depuis son profil.</p>
            <ul>{['Un seul interlocuteur', 'Idéal si vous avez lu ses avis', 'Même paiement protégé'].map((x) => <li key={x}><Ic n="Tick02" s={18} />{x}</li>)}</ul>
            <Link href="/reparateurs" className="btn btn-line" style={{ alignSelf: 'flex-start', marginTop: 6 }}>Parcourir les réparateurs</Link>
          </div>
        </div>
      </section>

      <section className="in" style={{ paddingBottom: 56 }}>
        <h2 style={{ fontSize: 30, marginBottom: 20 }}>Trois façons de faire réparer</h2>
        <div className="modes v3-stagger">
          {[
            ['Home01', 'À domicile', 'Le réparateur vient chez vous. Pratique pour l’électroménager et les meubles.'],
            ['Store01', 'À l’atelier', 'Vous déposez l’objet chez le réparateur, près de chez vous.'],
            ['Package', 'Par colis', 'Vous envoyez l’objet, il vous revient réparé. Idéal pour les montres et petits appareils.'],
          ].map(([n, t, d]) => (
            <div key={t} className="card mode lift">
              <span className="sq"><Ic n={n!} s={22} /></span>
              <div><h3>{t}</h3><p className="grey" style={{ marginTop: 6, fontSize: 15, lineHeight: 1.5 }}>{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <div className="band-navy">
        <section className="in sec" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="prot">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <span className="eb" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }}><Ic n="Shield01" s={16} />Protection REVIME</span>
              <h2 style={{ color: '#fff' }}>Votre argent est protégé jusqu’au bout</h2>
              <ol className="pl" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {PROT.map(([t, d, n]) => (
                  <li key={t}>
                    <span className="sq sq-white" style={{ width: 52, height: 52, borderRadius: 16 }}><Ic n={n!} s={24} /></span>
                    <div><h3>{t}</h3><p>{d}</p></div>
                  </li>
                ))}
              </ol>
              <Link href="/protection-revime" className="more" style={{ color: '#fff' }}>Tout savoir sur la Protection REVIME<Ic n="ArrowRight01" s={18} /></Link>
            </div>
            <div className="shield" aria-hidden="true">
              <span className="ring" style={{ width: 330, height: 330 }} />
              <span className="ring" style={{ width: 230, height: 230, animationDirection: 'reverse' }} />
              <span className="core" style={{ color: '#fff' }}><Ic n="Shield01" s={64} /></span>
              <span className="chipf" style={{ top: 30, left: '4%' }}><Ic n="Tick02" s={16} />Réparateur vérifié</span>
              <span className="chipf" style={{ top: 150, right: 0, animationDelay: '-2s' }}><Ic n="Tick02" s={16} />Argent bloqué</span>
              <span className="chipf" style={{ bottom: 36, left: '10%', animationDelay: '-3s' }}><Ic n="Tick02" s={16} />Litige étudié par REVIME</span>
            </div>
          </div>
        </section>
      </div>

      <section className="in sec" id="reparateur">
        <div className="head">
          <div>
            <h2>Et côté réparateur ?</h2>
            <p>Le même parcours, vu de l’autre côté.</p>
          </div>
          <Link href="/devenir-reparateur" className="more">Devenir réparateur<Ic n="ArrowRight01" s={18} /></Link>
        </div>
        <div className="prow v3-stagger">
          {[
            ['Notification03', 'Il reçoit les demandes de sa zone', 'Filtrées par catégorie et par distance, avec photos et description.'],
            ['Invoice01', 'Il envoie son offre', 'Un prix, un délai, un mode. Le client compare et choisit.'],
            ['Wallet01', 'Il est payé à la validation', 'L’argent est bloqué dès le paiement : il sait qu’il sera payé.'],
          ].map(([n, t, d]) => (
            <div key={t} className="card lift">
              <span className="sq sq-navysoft"><Ic n={n!} s={22} /></span>
              <h3>{t}</h3>
              <p className="grey" style={{ fontSize: 15, lineHeight: 1.5 }}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <Faq
        items={[
          ['Est-ce que publier une demande est gratuit ?', 'Oui. Publier, recevoir des offres et les comparer ne coûte rien. Les frais de service ne s’appliquent que si vous choisissez une offre, et ils sont affichés avant de payer.'],
          ['Quand le réparateur est-il payé ?', 'Seulement quand vous validez la réparation, dans l’appli ou sur le site. Jusque-là, l’argent reste bloqué par REVIME.'],
          ['Que se passe-t-il si la réparation se passe mal ?', 'Vous ouvrez un litige depuis la commande. REVIME étudie la situation avec vous et le réparateur avant de verser quoi que ce soit.'],
          ['Je ne reçois pas d’offre, que faire ?', 'Ajoutez une photo ou des détails, élargissez la zone ou le mode (colis par exemple). Vous pouvez aussi demander un devis directement à un réparateur.'],
          ['Le site et l’appli, c’est le même compte ?', 'Oui. Vos demandes, offres, messages et paiements sont les mêmes partout : ce que vous faites dans l’appli apparaît sur le site, et inversement.'],
        ]}
      />
      <EndCta title="Prêt à faire réparer ?" sub="Gratuit, environ 2 minutes. Les offres arrivent, vous choisissez." />
    </div>
  );
}
