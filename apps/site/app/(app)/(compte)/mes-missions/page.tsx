'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { CommandeListItem } from '@revime/shared';
import { Huge } from '../../../../components/app/huge';
import { Stepper4, missionNext, missionStatus, myTurn } from '../../../../components/home/ProParts';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { CountUp } from '../../../../components/app/CountUp';
import { Loader, euroFmt } from '../../../../components/app/ui';

/** The réparateur's « Mes réparations » (apps/mobile/app/commandes.tsx), with the revenus on top. */
const TABS = [
  { key: 'cours', label: 'En cours' },
  { key: 'terminees', label: 'Terminées' },
] as const;
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

function Missions() {
  const me = useRequireSession();
  const params = useSearchParams();
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('cours');
  const res = useApi<CommandeListItem[]>(me ? '/commandes?role=repairer' : null, { refreshMs: 30_000 });
  if (!me) return <Loader />;
  const all = res.data ?? [];
  const done = (c: CommandeListItem) => c.step === 'RELEASED' || c.status === 'REFUNDED' || c.status === 'ABANDONED';
  const live = all.filter((c) => c.status === 'PAID' && !done(c));
  const finished = all.filter((c) => done(c) && c.status !== 'ABANDONED');
  // Paid out for real only: a validated order whose transfer waits for the payout setup is « en attente » (app's payoutHoldView).
  const earned = all.filter((c) => c.step === 'RELEASED' && c.status === 'PAID' && c.hasStripeTransfer !== false).reduce((s, c) => s + c.payoutCents, 0);
  const held = all.filter((c) => c.step === 'RELEASED' && c.status === 'PAID' && c.hasStripeTransfer === false && !c.disputeOpen).reduce((s, c) => s + c.payoutCents, 0);
  const coming = live.reduce((s, c) => s + c.payoutCents, 0);
  const shown = tab === 'cours' ? live : finished;

  const doing = live.filter(myTurn);
  const waitingClient = live.filter((c) => !myTurn(c));

  const row = (c: CommandeListItem) => {
    const s = missionStatus(c);
    const n = missionNext(c);
    return (
      <article key={c.id} className={n.you ? 'rr card act v3-proact' : 'rr card'}>
        <span className="th v3-thicon" style={{ width: 72, height: 72 }}><Huge name="Wrench01" size={28} /></span>
        <div>
          <span className={n.you ? 'pill pill-navy' : 'pill pill-white'} style={{ fontSize: 12, padding: '4px 10px', border: n.you ? undefined : '1px solid #e6e7eb' }}>{s.label}</span>
          <h3 style={{ marginTop: 6 }}>{c.demandeTitle}</h3>
          <p className="m">Pour {c.counterpartyName} · {dateFmt.format(new Date(c.createdAt))}</p>
        </div>
        <div className="c3">
          <Stepper4 c={c} />
          <p className="who" style={{ color: n.you ? '#25324f' : '#4b5161', marginTop: 8 }}>
            <Huge name="InformationCircle" size={16} />
            <span>{n.text}</span>
          </p>
        </div>
        <div className="c4 pr">
          <strong>{euroFmt(c.payoutCents)}</strong>
          {c.step === 'RELEASED' ? 'versés' : c.status === 'PAID' ? 'bloqués pour vous' : ''}
        </div>
        <div className="c5">
          <Link href={`/commandes/${c.id}`} className={n.you ? 'btn btn-navy btn-sm' : 'btn btn-line btn-sm'}>{n.you ? 'Ouvrir' : 'Voir'}</Link>
        </div>
      </article>
    );
  };

  return (
    <div className="v3 v3-flat v3-in v3-acc v3-promode">
      <section className="ptitle" style={{ paddingTop: 4 }}>
        <div>
          <h1>Mes réparations</h1>
          <p>Les commandes payées par vos clients, jusqu’au versement sur votre compte.</p>
        </div>
      </section>
      <nav className="tabs" role="tablist" aria-label="Filtrer">
        {TABS.map((t) => (
          <a key={t.key} href="#" role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'on' : undefined} onClick={(e) => { e.preventDefault(); setTab(t.key); }}>
            {t.label}
            <span className="c">{t.key === 'cours' ? live.length : finished.length}</span>
          </a>
        ))}
      </nav>
      <div className="lay">
        <div>
          {res.loading && <Loader />}
          {!res.loading && shown.length === 0 && (
            <div className="empty">
              <span className="sq sq-navysoft" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Wrench01" size={26} /></span>
              <div style={{ flex: 1 }}>
                <h3>{tab === 'cours' ? 'Aucune réparation en cours' : 'Pas encore de réparation terminée'}</h3>
                <p className="grey" style={{ marginTop: 4 }}>Quand un client choisit votre offre et paie, la réparation apparaît ici.</p>
              </div>
              <Link href="/demandes" className="btn btn-navy btn-sm">Voir les demandes</Link>
            </div>
          )}
          {tab === 'cours' ? (
            <>
              {doing.length > 0 && (
                <>
                  <p className="grp"><span className="bdg">{doing.length}</span>À faire de votre côté</p>
                  <div className="v3-stagger">{doing.map(row)}</div>
                </>
              )}
              {waitingClient.length > 0 && (
                <>
                  <p className="grp">En attente du client</p>
                  <div className="v3-stagger">{waitingClient.map(row)}</div>
                </>
              )}
            </>
          ) : (
            <div className="v3-stagger">{finished.map(row)}</div>
          )}
        </div>
        <aside className={params.get('vue') === 'revenus' ? 'side is-focus' : 'side'}>
          <div className="card">
            <span className="sq sq-navy"><Huge name="Wallet01" size={22} /></span>
            <h3>Vos revenus</h3>
            <p><strong style={{ color: '#010524', fontSize: 22 }}><CountUp value={earned} money /></strong> gagnés sur REVIME</p>
            <p><strong style={{ color: '#010524' }}>{euroFmt(coming)}</strong> à venir, versés à la validation du client</p>
            {held > 0 && (
              <p>
                <strong style={{ color: '#c4002c' }}>{euroFmt(held)}</strong> en attente de votre configuration.{' '}
                <Link href="/statut-verification" className="ap-link">Terminer ma configuration</Link>
              </p>
            )}
          </div>
          <div className="card">
            <span className="sq"><Huge name="Alert02" size={22} /></span>
            <h3>Un souci avec un client ?</h3>
            <p>Ouvrez un litige depuis la commande. REVIME étudie les échanges et les photos avant tout versement.</p>
          </div>
          <div className="card">
            <span className="sq sq-navysoft"><Huge name="Headset" size={22} /></span>
            <h3>Besoin d’aide ?</h3>
            <p><a href="mailto:support@revime.fr" style={{ fontWeight: 700 }}>support@revime.fr</a></p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function MissionsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <Missions />
    </Suspense>
  );
}
