import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../lib/seo';
import { SHOW_SAMPLE } from '../../../components/home/home-sample';
import { Crumb, EndCta, Ic } from '../../../components/v3/ui';
import { SEO_CATEGORIES, findByInternalSlug } from '../../../lib/categories';
import { deObj } from '../../../lib/object-pages';

export const metadata: Metadata = buildMetadata({
  title: 'Tout ce qu’on répare',
  description: 'Téléphone, ordinateur, électroménager, vélo, vêtements, chaussures, meubles : trouvez un réparateur vérifié près de chez vous pour chaque objet.',
  path: '/reparation',
});

const D = (f: string) => `/demo/${f}.webp`;

/** The objects people publish most, each opening the directory on its category. */
const TOP = [
  { t: 'Téléphone', n: 'SmartPhone01', d: 'Écran, batterie, connecteur', img: D('ordinateur'), slug: 'smartphone' },
  { t: 'Ordinateur', n: 'Laptop', d: 'Portable, clavier, lenteurs', img: D('ordinateur'), slug: 'ordinateur' },
  { t: 'Électroménager', n: 'WashingMachine', d: 'Cafetière, aspirateur, four', img: D('cafetiere'), slug: 'petit-electromenager' },
  { t: 'Vélo', n: 'Bicycle01', d: 'Freins, dérailleur, pneu', img: D('velo'), slug: 'velos' },
  { t: 'Trottinette', n: 'Scooter01', d: 'Batterie, frein, démarrage', img: D('trottinette'), slug: 'trottinettes-electriques' },
  { t: 'Console', n: 'GameController01', d: 'Manette, lecteur, HDMI', img: D('manette'), slug: 'console' },
  { t: 'Montre et bijou', n: 'SmartWatch01', d: 'Pile, bracelet, verre', img: D('montre'), slug: 'montres-bijoux' },
  { t: 'Chaussures et cuir', n: 'ShoppingBag01', d: 'Semelle, talon, sac', img: D('bottines'), slug: 'chaussures' },
];

/** The app's eight families (same wording as the publish form), with their specialities. */
const FAM = [
  { t: 'Électronique', n: 'Cpu', img: D('ordinateur'), subs: ['Smartphones', 'Tablettes', 'Ordinateurs', 'Consoles', 'Télévisions', 'Photo et vidéo', 'Audio et enceintes', 'Casques'] },
  { t: 'Maison et jardin', n: 'Sofa01', img: D('cafetiere'), subs: ['Petit électroménager', 'Gros électroménager', 'Meubles', 'Jardin et outillage', 'Éclairage', 'Décoration'] },
  { t: 'Mode et accessoires', n: 'TShirt', img: D('bottines'), subs: ['Vêtements', 'Chaussures', 'Sacs et maroquinerie', 'Montres et bijoux', 'Accessoires'] },
  { t: 'Mobilité', n: 'Bicycle01', img: D('velo'), subs: ['Vélos', 'Vélos électriques', 'Trottinettes électriques', 'Motos'] },
  { t: 'Famille', n: 'BabyBed01', img: D('chaise'), subs: ['Équipement bébé', 'Jouets', 'Mobilier enfant'] },
  { t: 'Loisirs', n: 'Guitar', img: D('manette'), subs: ['Instruments de musique', 'Jeux', 'Articles de sport', 'Loisirs créatifs'] },
  { t: 'Véhicules', n: 'Car01', img: D('trottinette'), subs: ['Voitures', 'Motos', 'Équipement auto'] },
  { t: 'Autres', n: 'Grid02', img: D('montre'), subs: ['Tout le reste : demandez !'] },
];

const PANNES = [
  ['Écran cassé', 'SmartPhone01'],
  ['Batterie qui ne tient plus', 'BatteryLow'],
  ['Ne s’allume plus', 'Plug01'],
  ['Bruit anormal', 'Speaker01'],
  ['Fuite ou humidité', 'InformationCircle'],
  ['Bouton ou touche HS', 'Configuration01'],
  ['Couture ou semelle', 'ShoppingBag01'],
  ['Meuble bancal', 'Sofa01'],
] as const;

const COLLAGE = [
  { img: D('velo'), t: 'Frein qui frotte', h: 120, st: { left: 10, top: 30, transform: 'rotate(-5deg)', animationDelay: '-1s' } },
  { img: D('manette'), t: 'Joystick qui dérive', h: 130, st: { left: 220, top: 0, transform: 'rotate(3deg)', animationDelay: '-3s' } },
  { img: D('bottines'), t: 'Semelles usées', h: 110, st: { left: 60, top: 250, transform: 'rotate(2deg)', animationDelay: '-2s' } },
  { img: D('montre'), t: 'Verre rayé', h: 120, st: { left: 280, top: 230, transform: 'rotate(-3deg)', animationDelay: '-4s' } },
];

const RECENT = ['Machine à coudre', 'Lampe ancienne', 'Platine vinyle', 'Store banne', 'Poussette', 'Fauteuil en cuir', 'Appareil photo argentique', 'Guitare électrique', 'Drone', 'Robot pâtissier', 'Tondeuse', 'Sac à main', 'Liseuse', 'Enceinte Bluetooth', 'Fer à repasser'];

const q = (s: string) => `/reparateurs?q=${encodeURIComponent(s)}`;

export default function ReparationHub() {
  const trust = [
    ['CheckmarkBadge01', 'Réparateurs vérifiés', 'identité et SIRET contrôlés'],
    ['SecurityCheck', 'Paiement protégé', 'versé après votre validation'],
    SHOW_SAMPLE ? ['Star', '4,8/5', '2 340 avis vérifiés'] : ['Shield01', 'Litige étudié', 'par REVIME en cas de souci'],
    ['Coins01', 'Gratuit', 'publier et comparer ne coûte rien'],
  ];
  return (
    <div className="v3 v3-rep">
      <section className="rep-hero">
        <div className="in">
          <div className="split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <Crumb here="Tout ce qu’on répare" path="/reparation" />
              <h1 className="rise">Si ça se répare, quelqu’un près de chez vous sait le faire.</h1>
              <p className="lead rise d1">Choisissez votre objet ou décrivez la panne : on vous montre les réparateurs vérifiés de votre zone.</p>
              <form className="search rise d2" action="/reparateurs" method="get" role="search">
                <label className="field" style={{ flex: 2 }}>
                  <Ic n="Search01" s={20} />
                  <input name="q" placeholder="Que faut-il réparer ? (ex. écran, vélo, semelle)" aria-label="Que faut-il réparer ?" />
                </label>
                <label className="field" style={{ flex: 1 }}>
                  <Ic n="Location01" s={20} />
                  <input name="cp" placeholder="Code postal" inputMode="numeric" maxLength={5} pattern="\d{5}" aria-label="Code postal" />
                </label>
                <button className="btn btn-red" style={{ borderRadius: 16 }}>
                  Trouver
                </button>
              </form>
              <div className="row rise d3" style={{ gap: 8 }}>
                <span className="muted" style={{ fontSize: 14 }}>Souvent cherché :</span>
                {['Écran cassé', 'Batterie', 'Trottinette', 'Lave-linge', 'Retouche', 'Ressemelage'].map((x) => (
                  <Link key={x} href={q(x)} className="chip" style={{ fontSize: 13, padding: '7px 12px' }}>
                    {x}
                  </Link>
                ))}
              </div>
            </div>
            <div className="collage" aria-hidden="true">
              <span className="blob" />
              {COLLAGE.map((c) => (
                <div key={c.t} className="col-card" style={c.st}>
                  <div style={{ height: c.h, background: `url('${c.img}') center/cover`, borderRadius: 14 }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 4px 2px' }}>
                    <strong style={{ fontSize: 14 }}>{c.t}</strong>
                    <span className="pill pill-red" style={{ fontSize: 11, padding: '4px 8px' }}>Offres reçues</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="in" style={{ paddingBottom: 48 }}>
        <ul className="trust card" style={{ listStyle: 'none', margin: 0, padding: '22px 26px' }}>
          {trust.map(([n, t, d]) => (
            <li key={t}>
              <span className="sq"><Ic n={n!} s={22} /></span>
              <span><strong>{t}</strong><span className="t">{d}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <div className="band-grey">
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Les plus demandés</h2>
              <p>Les réparations que nos clients publient le plus.</p>
            </div>
            <Link href="/demandes" className="more">Voir les demandes en cours<Ic n="ArrowRight01" s={18} /></Link>
          </div>
          <div className="g4 v3-stagger">
            {TOP.map((c) => (
              <Link key={c.t} href={findByInternalSlug(c.slug) ? `/reparation/${findByInternalSlug(c.slug)!.seoSlug}` : `/reparateurs?categorie=${c.slug}`} className="topcard lift zoom">
                <div className="ph" style={{ position: 'absolute', inset: 0, background: `url('${c.img}') center/cover` }} />
                <span className="ico"><Ic n={c.n} s={22} /></span>
                <strong style={{ fontSize: 20 }}>{c.t}</strong>
                <span style={{ fontSize: 14, opacity: 0.9 }}>{c.d}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="in sec">
        <div className="head">
          <div>
            <h2>Toutes les familles d’objets</h2>
            <p>Chaque famille regroupe ses spécialités. Un clic, et vous voyez les réparateurs proches.</p>
          </div>
        </div>
        <div className="g2 v3-stagger">
          {FAM.map((f) => (
            <div key={f.t} className="card fam lift">
              <div className="img" style={{ backgroundImage: `url('${f.img}')` }}>
                <span className="sq sq-white" style={{ width: 36, height: 36, borderRadius: 11 }}><Ic n={f.n} s={18} /></span>
              </div>
              <div>
                <h3>{f.t}</h3>
                <div className="subs">
                  {f.subs.map((s) => (
                    <Link key={s} href={s.startsWith('Tout le reste') ? '/publier' : q(s)}>{s}</Link>
                  ))}
                </div>
                <div className="row" style={{ gap: 16 }}>
                  <Link href={f.t === 'Autres' ? '/reparateurs' : q(f.subs[0]!)} className="more" style={{ fontSize: 14 }}>Trouver un réparateur<Ic n="ArrowRight01" s={16} /></Link>
                  <Link href="/publier" style={{ fontSize: 14, fontWeight: 700, color: '#010524' }}>Publier une demande</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="band-grey">
        <section className="in sec">
          <div className="head">
            <div>
              <h2>Par panne</h2>
              <p>Vous ne savez pas dans quelle case mettre votre objet ? Partez de ce qui ne va pas.</p>
            </div>
          </div>
          <div className="g4 v3-stagger">
            {PANNES.map(([t, n]) => (
              <Link key={t} href="/publier" className="panne lift">
                <span className="sq" style={{ width: 40, height: 40, borderRadius: 12 }}><Ic n={n} s={20} /></span>
                {t}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="in sec">
        <div className="split" style={{ gridTemplateColumns: 'minmax(0,5fr) minmax(0,6fr)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2>Votre objet n’est pas dans la liste ?</h2>
            <p className="lead">Publiez quand même : les réparateurs de votre zone voient toutes les demandes, même les plus inattendues. Machine à coudre, lampe ancienne, jouet en bois…</p>
            <Link href="/publier" className="btn btn-red" style={{ alignSelf: 'flex-start' }}>Décrire ma panne<Ic n="ArrowRight01" s={20} /></Link>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <p className="muted" style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Ce qu’on peut aussi faire réparer</p>
            <div className="alpha" style={{ columns: 3 }}>
              {RECENT.map((x) => (
                <Link key={x} href={q(x)} style={{ display: 'block' }}>{x}</Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="in sec">
        <h2>Toutes les réparations</h2>
        <p className="grey" style={{ marginTop: 8 }}>Une page par objet, avec les pannes fréquentes, les réparateurs vérifiés et les demandes en cours.</p>
        <ul className="alpha" style={{ listStyle: 'none', padding: 0, margin: '18px 0 0', columns: 3 }}>
          {SEO_CATEGORIES.map((c) => (
            <li key={c.seoSlug} style={{ breakInside: 'avoid', padding: '4px 0' }}>
              <Link href={`/reparation/${c.seoSlug}`}>{c.titleWord ?? 'Réparation'} {deObj(c.object)}</Link>
            </li>
          ))}
        </ul>
      </section>

      <EndCta title="Une demande, et les offres arrivent." sub="Gratuit, environ 2 minutes. Vous comparez, vous choisissez." />
    </div>
  );
}
