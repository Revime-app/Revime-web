'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { delayLabel, type CommandeListItem, type OfferListItem, type RepairerQuoteRequestItem } from '@revime/shared';
import { Huge } from '../../../../components/app/huge';
import { api, errorMessage } from '../../../../lib/client/api';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { Loader, ago, euroFmt } from '../../../../components/app/ui';

/** « Mes propositions »: the offers sent, and the private quote requests a client sent to me. */
const STATUS: Record<OfferListItem['status'], { label: string; tone: string }> = {
  SENT: { label: 'En attente du client', tone: 'wait' },
  ACCEPTED: { label: 'Acceptée', tone: 'ok' },
  REJECTED: { label: 'Non retenue', tone: 'off' },
  WITHDRAWN: { label: 'Retirée', tone: 'off' },
};

function OfferRow({ o, state, tone, who, color, children }: { o: OfferListItem; state: string; tone: string; who: string; color: string; children?: React.ReactNode }) {
  return (
    <div className="orow card">
      <span className="th v3-thicon" style={{ width: 72, height: 72 }}><Huge name="Invoice01" size={28} /></span>
      <div>
        <span className={`pill ${tone}`} style={{ fontSize: 12, padding: '4px 10px', border: tone === 'pill-white' ? '1px solid #e6e7eb' : undefined }}>{state}</span>
        <h3 style={{ marginTop: 6, fontSize: 18 }}>{o.demandeTitle}</h3>
        <p className="who" style={{ color, marginTop: 4 }}>
          <Huge name="InformationCircle" size={16} />
          <span>{who}</span>
        </p>
        <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>Envoyée {ago(o.createdAt)} · délai {delayLabel(o.delayHours)}</p>
      </div>
      <div className="rng"><strong>{euroFmt(o.priceCents)}</strong>votre offre</div>
      <span className="oact">{children}</span>
    </div>
  );
}

function Offers() {
  const offers = useApi<OfferListItem[]>('/offers/mine', { refreshMs: 30_000 });
  const missions = useApi<CommandeListItem[]>('/commandes?role=repairer', { refreshMs: 30_000 });
  const quotes = useApi<RepairerQuoteRequestItem[]>('/repairers/me/quote-requests');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function withdraw(id: string) {
    if (!window.confirm('Retirer cette offre ? Le client ne la verra plus.')) return;
    setBusy(id);
    setError(null);
    try {
      await api.del(`/offers/${id}`);
      offers.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }
  if (offers.loading) return <Loader />;
  const list = offers.data ?? [];
  const paid = new Set((missions.data ?? []).filter((c) => c.status !== 'PENDING_PAYMENT' && c.status !== 'ABANDONED').map((c) => c.demandeId));
  // Paid offers are repairs now: they live in « Mes réparations », as in the app.
  const accepted = list.filter((o) => o.status === 'ACCEPTED' && !paid.has(o.demandeId));
  const sent = list.filter((o) => o.status === 'SENT');
  const lost = list.filter((o) => o.status === 'REJECTED' || o.status === 'WITHDRAWN');
  const toQuote = (quotes.data ?? []).filter((q) => q.status === 'OPEN' && !q.closedReason && !q.liveQuote).length;
  if (list.length === 0 && toQuote === 0) {
    return (
      <div className="empty">
        <span className="sq sq-navysoft" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Invoice01" size={26} /></span>
        <div style={{ flex: 1 }}>
          <h3>Aucune offre envoyée</h3>
          <p className="grey" style={{ marginTop: 4 }}>Choisissez une demande près de chez vous et proposez votre prix, votre délai et votre garantie.</p>
        </div>
        <Link href="/demandes" className="btn btn-navy btn-sm">Voir les demandes</Link>
      </div>
    );
  }
  return (
    <div className="olist">
      {error && <p className="ap-error" role="alert">{error}</p>}
      {toQuote > 0 && (
        <Link href="/mes-propositions?onglet=devis" className="card v3-tooffers" style={{ background: '#fff5f6' }}>
          <span className="sq"><Huge name="Invoice01" size={20} /></span>
          <span style={{ flex: 1 }}>
            <strong>{toQuote} devis {toQuote > 1 ? 'attendent' : 'attend'} votre prix</strong>
            <br />
            <span className="grey" style={{ fontSize: 14 }}>Des clients vous ont demandé un devis depuis votre page.</span>
          </span>
          <Huge name="ArrowRight01" size={20} />
        </Link>
      )}
      {accepted.length > 0 && (
        <>
          <p className="grp" style={{ marginTop: 6 }}>Acceptées, en attente du paiement</p>
          <div className="olist v3-stagger">
            {accepted.map((o) => (
              <OfferRow key={o.id} o={o} state="Offre acceptée" tone="pill-green" who="Le client paie votre offre. Vous serez prévenu dès que c’est payé." color="#146c3a" />
            ))}
          </div>
        </>
      )}
      {sent.length > 0 && (
        <>
          <p className="grp" style={{ marginTop: 14 }}>En attente de réponse du client</p>
          <div className="olist v3-stagger">
            {sent.map((o) => (
              <OfferRow key={o.id} o={o} state="Offre envoyée" tone="pill-navy" who="Le client compare les offres. Vous êtes prévenu dès qu’il a payé." color="#25324f">
                <button className="btn btn-line btn-sm" disabled={busy === o.id} onClick={() => void withdraw(o.id)}>
                  {busy === o.id ? 'Retrait…' : 'Retirer'}
                </button>
              </OfferRow>
            ))}
          </div>
        </>
      )}
      {lost.length > 0 && (
        <>
          <p className="grp" style={{ marginTop: 14 }}>Non retenues ou retirées</p>
          <div className="olist v3-stagger">
            {lost.map((o) => (
              <OfferRow key={o.id} o={o} state={STATUS[o.status].label} tone="pill-white" who={o.status === 'WITHDRAWN' ? 'Vous avez retiré cette offre.' : 'Le client a choisi une autre offre.'} color="#6b7280" />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Quotes() {
  const quotes = useApi<RepairerQuoteRequestItem[]>('/repairers/me/quote-requests', { refreshMs: 30_000 });
  const [declining, setDeclining] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  async function decline(id: string) {
    setError(null);
    try {
      await api.post(`/demandes/${id}/quote/decline`, { note: note.trim() });
      setDeclining(null);
      setNote('');
      quotes.reload();
    } catch (e) {
      setError(errorMessage(e));
    }
  }
  if (quotes.loading) return <Loader />;
  const list = quotes.data ?? [];
  if (list.length === 0) {
    return (
      <div className="ap-empty">
        <strong>Aucune demande de devis</strong>
        <span>Quand un client vous demande un devis depuis votre page, sa demande arrive ici, rien que pour vous.</span>
        <Link href="/profil-pro" className="ap-btn ap-btn--secondary">Soigner mon profil public</Link>
      </div>
    );
  }
  return (
    <ul className="ap-list">
      {list.map((q, i) => {
        const open = q.status === 'OPEN' && !q.closedReason;
        return (
          <li key={q.demandeId} className="ap-row ap-row--wrap" style={{ '--i': i } as React.CSSProperties}>
            <span className="ap-row__main">
              <strong>{q.title}</strong>
              <span>
                {q.clientName} · demandé {ago(q.createdAt)}
              </span>
              <span className={`ap-pill ap-pill--${q.liveQuote ? 'ok' : open ? 'wait' : 'off'}`}>
                {q.liveQuote ? `Devis envoyé : ${euroFmt(q.liveQuote.priceCents)}` : open ? 'En attente de votre devis' : 'Fermée'}
              </span>
            </span>
            {open && !q.liveQuote && declining !== q.demandeId && (
              <span className="ap-row-actions">
                <Link href={`/demandes/${q.demandeId}/offre`} className="ap-btn ap-btn--pro ap-btn--sm">Faire mon devis</Link>
                <button className="ap-btn ap-btn--secondary ap-btn--sm" onClick={() => setDeclining(q.demandeId)}>Refuser</button>
              </span>
            )}
            {declining === q.demandeId && (
              <form className="ap-form ap-decline" onSubmit={(e) => { e.preventDefault(); void decline(q.demandeId); }}>
                <label className="ap-field">
                  <span>Pourquoi ? (le client le lira)</span>
                  <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : je ne répare pas cette marque" />
                </label>
                {error && <p className="ap-error" role="alert">{error}</p>}
                <span className="ap-row-actions">
                  <button className="ap-btn ap-btn--primary ap-btn--sm" disabled={!note.trim()}>Envoyer le refus</button>
                  <button type="button" className="ap-link ap-link--muted" onClick={() => setDeclining(null)}>Annuler</button>
                </span>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Propositions() {
  const me = useRequireSession();
  const onglet = useSearchParams().get('onglet');
  const [tab, setTab] = useState<'offres' | 'devis'>(onglet === 'devis' ? 'devis' : 'offres');
  useEffect(() => setTab(onglet === 'devis' ? 'devis' : 'offres'), [onglet]);
  if (!me) return <Loader />;
  return (
    <div className="v3 v3-flat v3-in v3-acc v3-promode">
      <section className="ptitle" style={{ paddingTop: 4 }}>
        <div>
          <h1>Mes propositions</h1>
          <p>Vos offres et les devis qu’on vous demande, tant que le client n’a pas payé. Une fois payée, la commande passe dans Mes réparations.</p>
        </div>
      </section>
      <nav className="tabs" role="tablist" aria-label="Type">
        <a href="#" role="tab" aria-selected={tab === 'offres'} className={tab === 'offres' ? 'on' : undefined} onClick={(e) => { e.preventDefault(); setTab('offres'); }}>Offres envoyées</a>
        <a href="#" role="tab" aria-selected={tab === 'devis'} className={tab === 'devis' ? 'on' : undefined} onClick={(e) => { e.preventDefault(); setTab('devis'); }}>Devis demandés</a>
      </nav>
      {tab === 'offres' ? <Offers /> : <div className="ap-page" style={{ padding: 0 }}><Quotes /></div>}
    </div>
  );
}

export default function PropositionsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <Propositions />
    </Suspense>
  );
}
