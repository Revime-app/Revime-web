'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  activityCopy,
  isRepairerTurn,
  mergeActivity,
  todoCopy,
  type CommandeListItem,
  type ConnectOnboardingResponse,
  type ConnectStatusResponse,
  type DashboardTodoItem,
  type FeedItem,
  type OfferListItem,
  type RepairerDashboardDto,
} from '@revime/shared';
import { api, errorMessage } from '../../../../lib/client/api';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { ProChecklist } from '../../../../components/app/ProChecklist';
import { CountUp } from '../../../../components/app/CountUp';
import { IconShieldCheck } from '../../../../components/app/icons';
import { Huge } from '../../../../components/app/huge';
import { FeedRow, MissionCard, isLiveMission, myTurn } from '../../../../components/home/ProParts';
import { Loader, ago, euroFmt } from '../../../../components/app/ui';
import { safeHref } from '../../../../lib/safe-url';

/**
 * The app's « Tableau de bord » (apps/mobile/app/tableau-de-bord.tsx): what is to do today, then
 * the figures, the payouts set-up and the latest activity. Texts come from @revime/shared
 * (`todoCopy`, `activityCopy`), the same words as in the app.
 */
function todoHref(t: DashboardTodoItem): string {
  switch (t.kind) {
    case 'DISPUTE':
    case 'ATTENTION':
      return t.commandeId ? `/commandes/${t.commandeId}` : '/mes-missions';
    case 'MATCHING':
      return '/demandes?matching=1';
    case 'CATEGORIES_MISSING':
      return '/profil-pro#categories';
    case 'QUOTE_REQUESTS':
      return '/mes-propositions?onglet=devis';
    default:
      return '/mes-missions';
  }
}

function Payouts() {
  const status = useApi<ConnectStatusResponse>('/connect/status');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (status.loading || !status.data) return null;
  if (status.data.transfersActive) {
    return (
      <section className="ap-box ap-payout ap-payout--ok">
        <IconShieldCheck size={22} />
        <div>
          <strong>Versements activés</strong>
          <span>Vos gains arrivent sur votre compte bancaire quand le client valide la réparation.</span>
        </div>
      </section>
    );
  }
  async function start() {
    setBusy(true);
    setError(null);
    try {
      const r = await api.post<ConnectOnboardingResponse>('/connect/onboarding?surface=web', {});
      window.location.assign(safeHref(r.url) ?? "/profil");
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }
  return (
    <section className="ap-box ap-payout">
      <div>
        <strong>Activez vos versements</strong>
        <span>
          Indispensable pour être payé. Stripe, notre prestataire de paiement, vous demande votre identité et votre IBAN
          (environ 5 minutes).
        </span>
        {error && <p className="ap-error" role="alert">{error}</p>}
      </div>
      <button className="ap-btn ap-btn--pro" onClick={() => void start()} disabled={busy}>
        {busy ? 'Ouverture…' : 'Activer mes versements'}
      </button>
    </section>
  );
}

export default function DashboardPage() {
  const me = useRequireSession();
  const pro = me?.profile.activeMode === 'REPAIRER';
  const dash = useApi<RepairerDashboardDto>(pro ? '/repairers/me/dashboard' : null, { refreshMs: 30_000 });
  const missions = useApi<CommandeListItem[]>(pro ? '/commandes?role=repairer' : null, { refreshMs: 30_000 });
  const offers = useApi<OfferListItem[]>(pro ? '/offers/mine' : null, { refreshMs: 30_000 });
  const feed = useApi<FeedItem[]>(pro ? '/demandes/feed?matching=1' : null, { refreshMs: 60_000 });
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (dash.data && !seen) {
      setSeen(true);
      api.post('/repairers/me/dashboard-seen', {}).catch(() => {});
    }
  }, [dash.data, seen]);

  if (!me) return <Loader />;
  if (!pro) {
    return (
      <div className="ap-page">
        <div className="ap-empty">
          <strong>Le tableau de bord est celui du mode réparateur</strong>
          <span>Passez en mode Réparateur avec le sélecteur Client / Réparateur.</span>
          <Link href="/parametres" className="ap-btn ap-btn--pro">Changer de mode</Link>
        </div>
      </div>
    );
  }

  const list = missions.data ?? [];
  const live = list.filter(isLiveMission);
  const mine = live.filter(myTurn);
  // Paid out for real only: a validated order whose transfer waits for the payout setup is « en attente » (app's payoutHoldView).
  const earned = list.filter((c) => c.step === 'RELEASED' && c.status === 'PAID' && c.hasStripeTransfer !== false).reduce((s, c) => s + c.payoutCents, 0);
  const held = list.filter((c) => c.step === 'RELEASED' && c.status === 'PAID' && c.hasStripeTransfer === false && !c.disputeOpen).reduce((s, c) => s + c.payoutCents, 0);
  const coming = live.reduce((s, c) => s + c.payoutCents, 0);
  const pending = (offers.data ?? []).filter((o) => o.status === 'SENT').length;
  const todo = dash.data?.todo ?? [];
  const name = me.firstName || me.repairer?.displayName || me.username;
  const main = todo[0];
  const side = todo.slice(1, 3);
  const ordered = [...mine, ...live.filter((c) => !mine.includes(c))].slice(0, 3);
  const news = (feed.data ?? []).filter((f) => !f.hasMyOffer).slice(0, 3);

  return (
    <div className="v3 v3-flat v3-in v3-acc v3-promode">
      <section className="greet" style={{ paddingTop: 0 }}>
        <div>
          <h1 className="rise">Bonjour {name}</h1>
          <p className="rise d1">
            {dash.loading ? 'Votre tableau de bord' : todo.length === 0 ? 'Tout est à jour. Profitez-en pour regarder les demandes près de chez vous.' : `Vous avez ${todo.length} chose${todo.length > 1 ? 's' : ''} à faire aujourd’hui.`}
          </p>
        </div>
      </section>

      <ProChecklist me={me} />

      <section style={{ paddingTop: 16 }}>
        <div className="todo">
          {main ? (
            <div className="todo-main rise d1" style={{ background: '#25324f' }}>
              <span className="lbl"><Huge name="Notification03" size={16} />À faire en premier</span>
              <h2>{todoCopy(main).title}</h2>
              <p style={{ color: '#c9cfdc', position: 'relative', zIndex: 1 }}>{todoCopy(main).body}</p>
              <Link href={todoHref(main)} className="btn btn-white" style={{ alignSelf: 'flex-start', position: 'relative', zIndex: 1 }}>
                {todoCopy(main).cta.replace(/\s*→\s*$/, '')}
                <Huge name="ArrowRight01" size={20} />
              </Link>
            </div>
          ) : (
            <div className="todo-main rise d1" style={{ background: '#25324f' }}>
              <span className="lbl"><Huge name="Tick02" size={16} />Tout est à jour</span>
              <h2>Rien à faire de votre côté pour l’instant.</h2>
              <p style={{ color: '#c9cfdc', position: 'relative', zIndex: 1 }}>Les nouvelles demandes de votre zone vous attendent.</p>
              <Link href="/demandes" className="btn btn-white" style={{ alignSelf: 'flex-start', position: 'relative', zIndex: 1 }}>
                Voir les demandes<Huge name="ArrowRight01" size={20} />
              </Link>
            </div>
          )}
          <div className="todo-side">
            {side.map((t, i) => {
              const c = todoCopy(t);
              return (
                <div key={`${t.kind}-${i}`} className="todo-s card">
                  <span className="sq sq-navysoft"><Huge name={t.kind === 'QUOTE_REQUESTS' ? 'Invoice01' : t.kind === 'MATCHING' ? 'Search01' : t.kind === 'DISPUTE' ? 'Alert02' : 'Wrench01'} size={22} /></span>
                  <div>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </div>
                  <Link href={todoHref(t)} className="btn btn-navy btn-sm">{c.cta.replace(/\s*→\s*$/, '')}</Link>
                </div>
              );
            })}
            {side.length === 0 && (
              <div className="todo-s card">
                <span className="sq sq-navysoft"><Huge name="UserCheck01" size={22} /></span>
                <div>
                  <h3>Votre profil public</h3>
                  <p>Une belle photo et vos spécialités vous font choisir plus souvent.</p>
                </div>
                <Link href="/profil-pro" className="btn btn-line btn-sm">Ouvrir</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 32 }}>
        <div className="kpis4 v3-stagger">
          <Link href="/mes-missions" className="card lift" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="muted" style={{ fontSize: 13 }}>Réparations en cours</span>
            <strong><CountUp value={live.length} /></strong>
            <span style={{ fontSize: 13, color: '#4b5161' }}>{mine.length > 0 ? `${mine.length} attendent votre action` : 'Rien à faire de votre côté'}</span>
          </Link>
          <Link href="/mes-propositions" className="card lift" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="muted" style={{ fontSize: 13 }}>Offres en attente</span>
            <strong><CountUp value={pending} /></strong>
            <span style={{ fontSize: 13, color: '#4b5161' }}>En attente des clients</span>
          </Link>
          <Link href="/mes-missions?vue=revenus" className="card lift" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="muted" style={{ fontSize: 13 }}>Gagné sur REVIME</span>
            <strong><CountUp value={earned} money /></strong>
            <span style={{ fontSize: 13, color: held > 0 ? '#c4002c' : '#146c3a', fontWeight: 700 }}>
              {held > 0 ? `${euroFmt(held)} en attente : terminez votre configuration` : 'Versé à la validation du client'}
            </span>
          </Link>
          <Link href="/mes-missions?vue=revenus" className="card lift" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="muted" style={{ fontSize: 13 }}>À venir</span>
            <strong><CountUp value={coming} money /></strong>
            <span style={{ fontSize: 13, color: '#4b5161' }}>Bloqués pour vous par REVIME</span>
          </Link>
        </div>
      </section>

      {ordered.length > 0 && (
        <section style={{ paddingTop: 32 }}>
          <div className="panel">
          <div className="head">
            <div>
              <h2 style={{ fontSize: 28 }}>Mes réparations en cours</h2>
              <p>Les commandes payées, et qui doit agir.</p>
            </div>
            <Link href="/mes-missions" className="more" style={{ color: '#25324f' }}>Toutes mes réparations<Huge name="ArrowRight01" size={18} /></Link>
          </div>
          <div className="rqs r3 v3-stagger">
            {ordered.map((c) => <MissionCard key={c.id} c={c} />)}
          </div>
          </div>
        </section>
      )}

      <section style={{ paddingTop: 32 }}>
        <div className="panel">
        <div className="head">
          <div>
            <h2 style={{ fontSize: 28 }}>Nouvelles demandes près de vous</h2>
            <p>Dans vos spécialités, les plus proches d’abord.</p>
          </div>
          <Link href="/demandes?matching=1" className="more" style={{ color: '#25324f' }}>Voir toutes les demandes<Huge name="ArrowRight01" size={18} /></Link>
        </div>
        {feed.loading && <Loader />}
        {!feed.loading && news.length === 0 && (
          <p className="grey">Pas de nouvelle demande dans vos spécialités pour l’instant. <Link href="/demandes" style={{ fontWeight: 700, color: '#25324f' }}>Voir toutes les demandes</Link></p>
        )}
        <div className="feedl v3-stagger">
          {news.map((f) => <FeedRow key={f.id} f={f} />)}
        </div>
        </div>
      </section>

      <div className="ap-dash__grid" style={{ paddingTop: 32, paddingBottom: 40 }}>
        <section aria-labelledby="h-act" className="panel">
          <h2 id="h-act" className="ap-dash__h">Activité récente</h2>
          {dash.data && dash.data.activity.length === 0 && <p className="ap-muted">Votre activité apparaîtra ici après votre première mission.</p>}
          <ol className="ap-activity">
            {mergeActivity(dash.data?.activity ?? []).map((a) => (
              <li key={`${a.kind}-${a.commandeId}-${a.at}`}>
                <Link href={`/commandes/${a.commandeId}`}>
                  <strong>{activityCopy(a)}</strong>
                  <span>{a.subject}</span>
                  <time>{ago(a.at)}</time>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <aside className="ap-stack">
          <Payouts />
        </aside>
      </div>
    </div>
  );
}
