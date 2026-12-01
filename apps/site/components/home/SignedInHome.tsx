'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  delayLabel,
  type ConversationListItem,
  type DemandeListItem,
  type DirectoryCardDto,
  type ReceivedOfferListItem,
} from '@revime/shared';
import { useSession } from '../../lib/client/session';
import { useApi } from '../../lib/client/use-api';
import { nextCta, nextStep, shortStatus } from '../../lib/client/next-step';
import { Huge } from '../app/huge';
import { CategoryIcon, iconForLabel } from '../app/categories';
import { Loader, MACRO_STEPS, demandeStatus, euroFmt, initials, macroStep } from '../app/ui';
import { safeHref, cssUrl } from '../../lib/safe-url';

/** Same tiles as the visitor home and the app's publish form. */
export const QUICK_TILES: { label: string; icon: string; slug?: string }[] = [
  { label: 'Téléphone', icon: 'SmartPhone01', slug: 'smartphone' },
  { label: 'Ordinateur', icon: 'Laptop', slug: 'ordinateur' },
  { label: 'Électro­ménager', icon: 'WashingMachine', slug: 'petit-electromenager' },
  { label: 'Vélo', icon: 'Bicycle01', slug: 'velos' },
  { label: 'Trottinette', icon: 'Scooter01', slug: 'trottinettes-electriques' },
  { label: 'Télé, son', icon: 'Tv01', slug: 'televisions' },
  { label: 'Console', icon: 'GameController01', slug: 'console' },
  { label: 'Montre', icon: 'SmartWatch01', slug: 'montres-bijoux' },
  { label: 'Meuble', icon: 'Sofa01', slug: 'meubles' },
  { label: 'Vêtements', icon: 'TShirt', slug: 'vetements' },
  { label: 'Autre', icon: 'Grid02' },
];

/** Refresh every 30 s while the tab is visible: what happens in the app shows up here. */
const LIVE = { refreshMs: 30_000 };

export function Tiles() {
  return (
    <div className="tiles">
      {QUICK_TILES.map((t) => (
        <Link key={t.label} href={t.slug ? `/publier?categorie=${t.slug}` : '/publier'} className="tile">
          <span className="tq"><Huge name={t.icon} size={20} /></span>
          <span>{t.label}</span>
        </Link>
      ))}
    </div>
  );
}

export function Stepper({ d }: { d: DemandeListItem }) {
  const s = demandeStatus(d);
  const step = macroStep(s.currentIndex);
  if (step < 0) return null;
  const labels = ['Publiée', ...MACRO_STEPS];
  // Publiée is always done; the macro step (Offres, Paiement, Réparation, Terminé) is current.
  return (
    <div className="stp" aria-label={`Étape ${step + 2} sur 5 : ${labels[step + 1]}`}>
      {labels.map((l, i) => (
        <span key={l} className={i <= step ? 'd' : i === step + 1 ? 'c' : undefined}>
          <i />
          {l}
        </span>
      ))}
    </div>
  );
}

export function Thumb({ d, size = 56 }: { d: Pick<DemandeListItem, 'photoUrl' | 'categoryLabelFr'>; size?: number }) {
  return d.photoUrl ? (
    <span className="th" style={{ width: size, height: size, backgroundImage: cssUrl(d.photoUrl) }} />
  ) : (
    <span className="th v3-thicon" style={{ width: size, height: size }}>
      <CategoryIcon path={iconForLabel(d.categoryLabelFr)} size={Math.round(size * 0.45)} />
    </span>
  );
}

export function ReqCard({ d }: { d: DemandeListItem }) {
  const s = demandeStatus(d);
  const n = nextStep(d);
  const color = n?.who === 'you' ? '#bd0e26' : n?.who === 'them' ? '#25324f' : '#4b5161';
  const tone = n?.who === 'you' ? 'pill-red' : s.tone === 'verified' ? 'pill-green' : n?.who === 'them' ? 'pill-navy' : 'pill-white';
  const cta = nextCta(d, n);
  return (
    <article className="rq card lift">
      <div className="rq-top">
        <Thumb d={d} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className={`pill ${tone}`} style={{ fontSize: 12, padding: '4px 10px', whiteSpace: 'nowrap', border: tone === 'pill-white' ? '1px solid #e6e7eb' : undefined }}>
            {shortStatus(s.label)}
          </span>
          <h3 style={{ marginTop: 8, fontSize: 18, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{d.title}</h3>
        </div>
      </div>
      <Stepper d={d} />
      {n && (
        <p className="who" style={{ color }}>
          <Huge name="InformationCircle" size={16} />
          <span>
            <strong>{n.label}</strong> {n.text}
          </span>
        </p>
      )}
      <Link href={`/mes-demandes/${d.id}`} className={n?.who === 'you' ? 'btn btn-red btn-sm' : 'btn btn-line btn-sm'} style={{ alignSelf: 'flex-start' }}>
        {cta}
      </Link>
    </article>
  );
}

function RepairerMini({ r, cta }: { r: DirectoryCardDto; cta: string }) {
  return (
    <article className="card lift">
      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        {r.avatarUrl ? (
          <span className="av" style={{ width: 52, height: 52, backgroundImage: cssUrl(r.avatarUrl) }} />
        ) : (
          <span className="av v3-avini" style={{ width: 52, height: 52 }}>{initials(r.displayName)}</span>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong>{r.displayName}</strong>
          <p className="grey" style={{ fontSize: 14 }}>
            {r.serviceAreaLabel ?? 'Zone non précisée'}
            {r.rating !== null && ` · ★ ${r.rating.toFixed(1).replace('.', ',')}`}
          </p>
        </div>
      </div>
      <Link href={`/publier?reparateur=${r.userId}`} className="btn btn-line btn-sm">
        {cta}
      </Link>
    </article>
  );
}

/** The client's home once signed in (validated mockup « Accueil connecté », 29/11/2026). */
export function SignedInHome() {
  const { me } = useSession();
  const router = useRouter();
  const pro = me?.profile.activeMode === 'REPAIRER';
  useEffect(() => {
    if (pro) router.replace('/tableau-de-bord');
  }, [pro, router]);
  const mine = useApi<DemandeListItem[]>(me && !pro ? '/demandes/mine' : null, LIVE);
  const offers = useApi<ReceivedOfferListItem[]>(me && !pro ? '/offers/received' : null, LIVE);
  const convs = useApi<ConversationListItem[]>(me && !pro ? '/conversations' : null, LIVE);
  const favs = useApi<DirectoryCardDto[]>(me && !pro ? '/favorites/repairers' : null);
  const near = useApi<DirectoryCardDto[]>(me && !pro ? '/repairers?sort=note' : null);
  if (!me || pro || mine.loading) return <Loader />;

  const first = me.firstName?.trim();
  const list = mine.data ?? [];
  const active = list.filter((d) => d.status !== 'CANCELLED' && nextStep(d)?.who !== 'none');
  const yours = active.filter((d) => nextStep(d)?.who === 'you');
  const unread = (convs.data ?? []).filter((c) => c.userRole !== 'REPAIRER' && c.unread > 0);
  const todo = yours.length + (unread.length > 0 ? 1 : 0);

  if (list.length === 0) return <NewAccountHome first={first} near={near.data ?? []} />;

  const main = yours[0];
  const side = yours.slice(1, 3);
  const mainOffers = main && main.commande?.status !== 'PENDING_PAYMENT' ? (offers.data ?? []).filter((o) => o.demandeId === main.id).slice(0, 3) : [];

  return (
    <div className="v3 v3-in">
      <section className="in greet">
        <div>
          <h1 className="rise">{first ? `Bonjour ${first}` : 'Bonjour'}</h1>
          <p className="rise d1">
            {todo === 0 ? 'Rien à faire pour l’instant : on vous prévient dès qu’il y a du nouveau.' : `Vous avez ${todo} chose${todo > 1 ? 's' : ''} à faire aujourd’hui.`}
          </p>
        </div>
      </section>

      <section className="in">
        <div className="todo">
          {main ? (
            <div className="todo-main rise d1">
              <span className="lbl"><Huge name="Notification03" size={16} />À faire en premier</span>
              <h2>
                {main.commande?.status === 'PENDING_PAYMENT'
                  ? `Payez l’offre choisie pour « ${main.title} »`
                  : main.status === 'OPEN' && main.offerCount > 0
                  ? `${main.offerCount} réparateur${main.offerCount > 1 ? 's ont' : ' a'} répondu pour « ${main.title} »`
                  : `« ${main.title} »`}
              </h2>
              <p style={{ color: '#ffe3e8', position: 'relative', zIndex: 1 }}>
                {nextStep(main)?.label} : {nextStep(main)?.text}
              </p>
              {mainOffers.length > 0 && (
                <div className="offs">
                  {mainOffers.map((o) => (
                    <div key={o.id}>
                      <span className="av v3-avini" style={{ width: 36, height: 36, fontSize: 13 }}>{initials(o.repairerName)}</span>
                      <span>
                        <strong style={{ fontSize: 14 }}>{o.repairerName}</strong>
                        <br />
                        <span className="muted" style={{ fontSize: 12 }}>{delayLabel(o.delayHours)}</span>
                      </span>
                      <strong style={{ marginLeft: 8 }}>{euroFmt(o.priceCents)}</strong>
                    </div>
                  ))}
                </div>
              )}
              <Link href={`/mes-demandes/${main.id}`} className="btn btn-white" style={{ alignSelf: 'flex-start', position: 'relative', zIndex: 1 }}>
                {main.commande?.status === 'PENDING_PAYMENT' ? 'Payer l’offre choisie' : main.status === 'OPEN' && main.offerCount > 0 ? `Comparer ${main.offerCount > 1 ? `les ${main.offerCount} offres` : 'l’offre'}` : 'Ouvrir la demande'}
                <Huge name="ArrowRight01" size={20} />
              </Link>
            </div>
          ) : (
            <div className="todo-main rise d1" style={{ background: '#25324f' }}>
              <span className="lbl"><Huge name="Tick02" size={16} />Tout est à jour</span>
              <h2>{active.some((d) => d.status === 'OPEN' && d.offerCount === 0) ? 'Les réparateurs de votre zone regardent votre demande.' : 'Vos réparateurs s’occupent du reste.'}</h2>
              <p style={{ color: '#c9cfdc', position: 'relative', zIndex: 1 }}>Une autre panne ? Publiez une demande, c’est gratuit.</p>
              <Link href="/publier" className="btn btn-white" style={{ alignSelf: 'flex-start', position: 'relative', zIndex: 1 }}>
                Publier une demande<Huge name="ArrowRight01" size={20} />
              </Link>
            </div>
          )}
          <div className="todo-side">
            {side.map((d) => (
              <div key={d.id} className="todo-s card">
                <Thumb d={d} size={44} />
                <div>
                  <h3>{d.title}</h3>
                  <p>{nextStep(d)?.label} : {nextStep(d)?.text}</p>
                </div>
                <Link href={`/mes-demandes/${d.id}`} className="btn btn-red btn-sm">Voir</Link>
              </div>
            ))}
            {unread.slice(0, side.length >= 2 ? 0 : 2 - side.length).map((c) => (
              <div key={c.id} className="todo-s card">
                {c.avatarUrl ? (
                  <span className="av" style={{ width: 44, height: 44, backgroundImage: cssUrl(c.avatarUrl) }} />
                ) : (
                  <span className="av v3-avini" style={{ width: 44, height: 44 }}>{initials(c.counterpartName)}</span>
                )}
                <div style={{ minWidth: 0 }}>
                  <h3>Nouveau message de {c.counterpartName}</h3>
                  <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>« {c.preview} »</p>
                </div>
                <Link href={`/messages?c=${c.id}`} className="btn btn-line btn-sm">Répondre</Link>
              </div>
            ))}
            {side.length === 0 && unread.length === 0 && (
              <div className="todo-s card">
                <span className="sq"><Huge name="Message01" size={22} /></span>
                <div>
                  <h3>Aucun message en attente</h3>
                  <p>Vos échanges avec les réparateurs sont dans Messages.</p>
                </div>
                <Link href="/messages" className="btn btn-line btn-sm">Ouvrir</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {active.length > 0 && (
        <section className="in" style={{ paddingTop: 32 }}>
          <div className="panel">
          <div className="head">
            <div>
              <h2 style={{ fontSize: 28 }}>Mes demandes en cours</h2>
              <p>Où en est chaque demande, et qui doit agir.</p>
            </div>
            <Link href="/mes-demandes" className="more">Mes réparations<Huge name="ArrowRight01" size={18} /></Link>
          </div>
          <div className="rqs v3-stagger">
            {active.slice(0, 4).map((d) => <ReqCard key={d.id} d={d} />)}
          </div>
          </div>
        </section>
      )}

      <section className="in" style={{ paddingTop: 32 }}>
        <div className="card quick">
          <div>
            <h2 style={{ fontSize: 24, marginBottom: 14 }}>Une autre panne ?</h2>
            <Tiles />
          </div>
          <Link href="/publier" className="btn btn-red qbtn">Publier ma demande<Huge name="ArrowRight01" size={20} /></Link>
        </div>
      </section>

      {(favs.data?.length ?? 0) > 0 && (
        <section className="in" style={{ paddingTop: 32 }}>
          <div className="panel">
          <div className="head">
            <div>
              <h2 style={{ fontSize: 28 }}>Vos réparateurs</h2>
              <p>Ceux que vous avez mis en favoris.</p>
            </div>
            <Link href="/favoris" className="more">Mes favoris<Huge name="ArrowRight01" size={18} /></Link>
          </div>
          <div className="mine v3-stagger">
            {favs.data!.slice(0, 3).map((r) => <RepairerMini key={r.userId} r={r} cta="Redemander un devis" />)}
          </div>
          </div>
        </section>
      )}

      {(near.data?.length ?? 0) > 0 && (
        <section className="in" style={{ paddingTop: 32, paddingBottom: 56 }}>
          <div className="panel">
          <div className="head">
            <div>
              <h2 style={{ fontSize: 28 }}>Des réparateurs bien notés</h2>
              <p>Vous pouvez aussi leur demander un devis directement.</p>
            </div>
            <Link href="/reparateurs" className="more">Voir tous les réparateurs<Huge name="ArrowRight01" size={18} /></Link>
          </div>
          <div className="mine v3-stagger">
            {near.data!.slice(0, 3).map((r) => <RepairerMini key={r.userId} r={r} cta="Demander un devis" />)}
          </div>
          </div>
        </section>
      )}
    </div>
  );
}

function NewAccountHome({ first, near }: { first: string | undefined; near: DirectoryCardDto[] }) {
  return (
    <div className="v3 v3-in">
      <section className="in greet">
        <div>
          <h1 className="rise">{first ? `Bienvenue ${first}` : 'Bienvenue'}</h1>
          <p className="rise d1">Votre compte est prêt. Qu’est-ce qu’on répare en premier ?</p>
        </div>
      </section>
      <section className="in">
        <div className="newhero rise d1">
          <h2 style={{ fontSize: 28 }}>Qu’est-ce qui est en panne ?</h2>
          <Tiles />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <p className="muted" style={{ fontSize: 14 }}>Gratuit, environ 2 minutes. Vous ne payez que si vous choisissez une offre.</p>
            <Link href="/publier" className="btn btn-red">Publier ma première demande<Huge name="ArrowRight01" size={20} /></Link>
          </div>
        </div>
      </section>
      <section className="in" style={{ paddingTop: 40 }}>
        <h2 style={{ fontSize: 24, marginBottom: 16 }}>Ce qui va se passer ensuite</h2>
        <ol className="next3 v3-stagger" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {[
            ['Vous recevez des offres', 'Les réparateurs vérifiés de votre zone vous répondent. Vous êtes prévenu sur le site et dans l’appli.'],
            ['Vous choisissez et payez', 'L’argent est bloqué par REVIME, pas versé au réparateur.'],
            ['Vous validez la réparation', 'Le réparateur est payé seulement à ce moment-là.'],
          ].map(([t, d], i) => (
            <li key={t} className="card">
              <span className="n">{i + 1}</span>
              <div>
                <h3 style={{ fontSize: 17 }}>{t}</h3>
                <p className="grey" style={{ fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="in" style={{ paddingTop: 40 }}>
        <h2 style={{ fontSize: 24, marginBottom: 16 }}>Mes réparations</h2>
        <div className="empty">
          <span className="sq" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Wrench01" size={26} /></span>
          <div style={{ flex: 1 }}>
            <h3>Aucune demande pour l’instant</h3>
            <p className="grey" style={{ marginTop: 4 }}>Vos demandes et leur suivi apparaîtront ici dès que vous aurez publié, sur le site comme dans l’appli.</p>
          </div>
          <Link href="/publier" className="btn btn-line btn-sm">Publier une demande</Link>
        </div>
      </section>
      {near.length > 0 && (
        <section className="in" style={{ paddingTop: 32, paddingBottom: 56 }}>
          <div className="panel">
          <div className="head">
            <div>
              <h2 style={{ fontSize: 28 }}>Des réparateurs bien notés</h2>
              <p>Vous pouvez aussi leur demander un devis directement.</p>
            </div>
            <Link href="/reparateurs" className="more">Voir tous les réparateurs<Huge name="ArrowRight01" size={18} /></Link>
          </div>
          <div className="mine v3-stagger">
            {near.slice(0, 3).map((r) => <RepairerMini key={r.userId} r={r} cta="Demander un devis" />)}
          </div>
          </div>
        </section>
      )}
    </div>
  );
}

/** The home page shows the marketing to visitors and this to a signed-in client. */
export function HomeSwitch({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  if (status === 'in') return <SignedInHome />;
  return <>{children}</>;
}
