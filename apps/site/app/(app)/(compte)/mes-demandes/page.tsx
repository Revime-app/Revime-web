'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { DemandeListItem } from '@revime/shared';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { nextCta, nextStep, shortStatus } from '../../../../lib/client/next-step';
import { Loader, demandeStatus } from '../../../../components/app/ui';
import { Huge } from '../../../../components/app/huge';
import { Stepper, Thumb } from '../../../../components/home/SignedInHome';

const isPrivate = (d: DemandeListItem) => Boolean(d.isPrivate || d.quoteRequest);

/**
 * « Mes réparations » starts once paid (validated 30/11/2026): a demande waiting for offers, being
 * compared or with its offer chosen but not paid lives in « Mes offres reçues ». A commande that
 * was abandoned before payment is not a repair either.
 */
const isPaid = (d: DemandeListItem) => Boolean(d.commande && d.commande.status !== 'PENDING_PAYMENT' && d.commande.status !== 'ABANDONED');

/** The app's « Mes réparations » filters: Toutes, Publiques, Devis privés. */
const FILTERS = [
  { key: 'toutes', label: 'Toutes', test: () => true },
  { key: 'publiques', label: 'Publiques', test: (d: DemandeListItem) => !isPrivate(d) },
  { key: 'privees', label: 'Devis privés', test: isPrivate },
] as const;

function Row({ d }: { d: DemandeListItem }) {
  const s = demandeStatus(d);
  const n = nextStep(d);
  const you = n?.who === 'you';
  const color = you ? '#bd0e26' : n?.who === 'them' ? '#25324f' : '#4b5161';
  const tone = you ? 'pill-red' : s.tone === 'verified' ? 'pill-green' : n?.who === 'them' ? 'pill-navy' : 'pill-white';
  const cta = nextCta(d, n);
  const toPay = d.commande?.status === 'PENDING_PAYMENT';
  return (
    <article className={you ? 'rr card act' : 'rr card'}>
      <Thumb d={d} size={72} />
      <div>
        <span className={`pill ${tone}`} style={{ fontSize: 12, padding: '4px 10px', whiteSpace: 'nowrap', border: tone === 'pill-white' ? '1px solid #e6e7eb' : undefined }}>
          {shortStatus(s.label)}
        </span>
        <h3 style={{ marginTop: 6 }}>{d.title}</h3>
        <p className="m">
          {d.categoryLabelFr} · {d.locationLabel}
          {isPrivate(d) ? ' · devis privé' : ''}
        </p>
      </div>
      <div className="c3">
        <Stepper d={d} />
        {n && (
          <p className="who" style={{ color, marginTop: 8 }}>
            <Huge name="InformationCircle" size={16} />
            <span>
              <strong>{n.label}</strong> {n.text}
            </span>
          </p>
        )}
      </div>
      <div className="c4 pr">
        {toPay ? (
          <>
            <strong>Offre choisie</strong>
            à payer
          </>
        ) : d.status === 'OPEN' ? (
          <>
            <strong>
              {d.offerCount} offre{d.offerCount > 1 ? 's' : ''}
            </strong>
            {d.offerCount > 0 ? 'à comparer' : 'pour l’instant'}
          </>
        ) : (
          <>
            <strong>{d.commande?.status === 'PAID' ? 'Payée' : s.label.split(' — ')[0]}</strong>
            {d.commande?.status === 'PAID' && d.commande.step !== 'RELEASED' ? 'bloqué par REVIME' : ''}
          </>
        )}
      </div>
      <div className="c5">
        <Link href={`/mes-demandes/${d.id}`} className={you ? 'btn btn-red btn-sm' : 'btn btn-line btn-sm'}>
          {cta}
        </Link>
      </div>
    </article>
  );
}

export default function MesDemandesPage() {
  const me = useRequireSession();
  const demandes = useApi<DemandeListItem[]>(me ? '/demandes/mine' : null, { refreshMs: 30_000 });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('toutes');
  const [q, setQ] = useState('');
  if (!me) return <Loader />;
  const active = FILTERS.find((f) => f.key === filter)!;
  const all = (demandes.data ?? []).filter(isPaid);
  const notPaid = (demandes.data ?? []).filter((d) => !isPaid(d) && d.status !== 'CANCELLED').length;
  const list = all.filter(active.test).filter((d) => !q || d.title.toLowerCase().includes(q.toLowerCase()));
  const yours = list.filter((d) => nextStep(d)?.who === 'you');
  const waiting = list.filter((d) => nextStep(d)?.who === 'them');
  const finished = list.filter((d) => !nextStep(d) || nextStep(d)?.who === 'none');

  return (
    <div className="v3 v3-flat v3-in v3-acc">
      <section className="ptitle" style={{ paddingTop: 4 }}>
        <div>
          <h1>Mes réparations</h1>
          <p>Les réparations payées, du paiement jusqu’au versement au réparateur.</p>
        </div>
        <Link href="/publier" className="btn btn-red"><Huge name="PlusSign" size={18} />Nouvelle demande</Link>
      </section>
      <nav className="tabs" role="tablist" aria-label="Filtrer">
        {FILTERS.map((f) => (
          <a
            key={f.key}
            href="#"
            role="tab"
            aria-selected={f.key === filter}
            className={f.key === filter ? 'on' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setFilter(f.key);
            }}
          >
            {f.label}
            {demandes.data && <span className="c">{all.filter(f.test).length}</span>}
          </a>
        ))}
      </nav>
      <div className="lay">
        <div>
          <div className="tools">
            <label className="field">
              <Huge name="Search01" size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une réparation" aria-label="Rechercher une réparation" />
            </label>
          </div>
          {notPaid > 0 && (
            <Link href="/offres-recues" className="card v3-tooffers">
              <span className="sq"><Huge name="Invoice01" size={20} /></span>
              <span style={{ flex: 1 }}>
                <strong>{notPaid} demande{notPaid > 1 ? 's sont' : ' est'} dans Mes offres reçues</strong>
                <br />
                <span className="grey" style={{ fontSize: 14 }}>Celles qui attendent des offres, votre choix ou votre paiement. Elles arrivent ici une fois payées.</span>
              </span>
              <Huge name="ArrowRight01" size={20} />
            </Link>
          )}
          {demandes.loading && <Loader />}
          {demandes.error && <p className="ap-error">{demandes.error}</p>}
          {!demandes.loading && !demandes.error && list.length === 0 && (
            <div className="empty">
              <span className="sq" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Wrench01" size={26} /></span>
              <div style={{ flex: 1 }}>
                <h3>{filter === 'privees' ? 'Aucun devis privé payé' : 'Aucune réparation payée pour l’instant'}</h3>
                <p className="grey" style={{ marginTop: 4 }}>Une demande arrive ici dès que vous avez payé l’offre choisie. Avant, elle est dans Mes offres reçues.</p>
              </div>
              <Link href="/publier" className="btn btn-red btn-sm">Publier une demande</Link>
            </div>
          )}
          {yours.length > 0 && (
            <>
              <p className="grp"><span className="bdg">{yours.length}</span>À faire de votre côté</p>
              <div className="v3-stagger">{yours.map((d) => <Row key={d.id} d={d} />)}</div>
            </>
          )}
          {waiting.length > 0 && (
            <>
              <p className="grp">Rien à faire pour l’instant</p>
              <div className="v3-stagger">{waiting.map((d) => <Row key={d.id} d={d} />)}</div>
            </>
          )}
          {finished.length > 0 && (
            <>
              <p className="grp">Terminées et annulées</p>
              <div className="v3-stagger">{finished.map((d) => <Row key={d.id} d={d} />)}</div>
            </>
          )}
        </div>
        <aside className="side">
          <div className="card">
            <span className="sq sq-navy"><Huge name="Shield01" size={22} /></span>
            <h3>Votre argent est protégé</h3>
            <p>Pour chaque réparation payée, l’argent reste bloqué par REVIME jusqu’à votre validation.</p>
          </div>
          <div className="card">
            <span className="sq"><Huge name="Alert02" size={22} /></span>
            <h3>Un souci avec une réparation ?</h3>
            <p>Ouvrez un litige depuis la réparation concernée. REVIME étudie la situation avant tout versement.</p>
            <Link href="/protection-revime" className="more" style={{ fontSize: 14 }}>Comment ça marche<Huge name="ArrowRight01" size={16} /></Link>
          </div>
          <div className="card">
            <span className="sq sq-navysoft"><Huge name="Headset" size={22} /></span>
            <h3>Besoin d’aide ?</h3>
            <p>
              Notre équipe répond à <a href="mailto:support@revime.fr" style={{ fontWeight: 700 }}>support@revime.fr</a>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
