'use client';

import Link from 'next/link';
import { STEP_LABEL, isRepairerTurn, nextStepFor, repairStatus, type CommandeListItem, type FeedItem } from '@revime/shared';
import { Huge } from '../app/huge';
import { CategoryIcon, iconForLabel } from '../app/categories';
import { ago, euroFmt } from '../app/ui';
import { safeHref, cssUrl } from '../../lib/safe-url';

/** The réparateur's four stages (REPAIRER_STAGES in @revime/shared), shortened for the ladder. */
const STAGES = ['Payé', 'En cours', 'Terminée', 'Versé'];

export function missionStatus(c: CommandeListItem) {
  return repairStatus(
    {
      demandeStatus: null,
      offerCount: 0,
      commande: { status: c.status, step: c.step, disputeOpen: c.disputeOpen, partialRefund: c.partialRefund, hasStripeTransfer: c.hasStripeTransfer },
    },
    'REPAIRER',
  );
}

export const isLiveMission = (c: CommandeListItem) => c.status === 'PAID' && c.step !== 'RELEASED';
export const myTurn = (c: CommandeListItem) => isLiveMission(c) && !c.disputeOpen && isRepairerTurn(c.step, c.delivery);

export function Stepper4({ c }: { c: CommandeListItem }) {
  const s = missionStatus(c);
  if (s.currentIndex < 0) return null;
  return (
    <div className="stp4" aria-label={`Étape ${s.currentIndex + 1} sur 4 : ${s.stages[s.currentIndex]}`}>
      {STAGES.map((l, i) => (
        <span key={l} className={i < s.currentIndex || (i === 3 && s.currentIndex === 3) ? 'd' : i === s.currentIndex ? 'c' : undefined}>
          <i />
          {l}
        </span>
      ))}
    </div>
  );
}

/** What the réparateur does to reach each step he claims (wording of the commande screen). */
const ACTION: Partial<Record<string, string>> = {
  PARCEL_RECEIVED: 'confirmez la réception du colis.',
  REPAIR_STARTED: 'indiquez que la réparation a commencé.',
  REPAIR_DONE: 'indiquez que la réparation est terminée.',
  RETURN_SENT: 'envoyez le colis retour au client.',
  AWAITING_VALIDATION: 'demandez la validation au client.',
};

/** « Qui doit agir : quoi », from the réparateur's side. */
export function missionNext(c: CommandeListItem): { you: boolean; text: string } {
  if (c.disputeOpen) return { you: false, text: 'REVIME étudie le litige. Le paiement reste bloqué.' };
  if (c.status === 'REFUNDED') return { you: false, text: 'Le client a été remboursé.' };
  if (c.step === 'RELEASED') return { you: false, text: 'Le paiement vous a été versé.' };
  if (myTurn(c)) {
    const next = nextStepFor(c.step, c.delivery);
    return { you: true, text: `Vous : ${(next && ACTION[next]) || 'passez à l’étape suivante.'}` };
  }
  if (c.step === 'AWAITING_VALIDATION' || c.step === 'REPAIR_DONE') return { you: false, text: `${c.counterpartyName} vérifie et valide. Le paiement vous est versé ensuite.` };
  return { you: false, text: `${c.counterpartyName} : ${STEP_LABEL[c.step].toLowerCase()}. Rien à faire pour vous.` };
}

export function MissionCard({ c }: { c: CommandeListItem }) {
  const s = missionStatus(c);
  const n = missionNext(c);
  return (
    <article className="rq card lift">
      <div className="rq-top">
        <span className="th v3-thicon" style={{ width: 56, height: 56 }}><Huge name="Wrench01" size={24} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className={n.you ? 'pill pill-navy' : 'pill pill-white'} style={{ fontSize: 12, padding: '4px 10px', border: n.you ? undefined : '1px solid #e6e7eb' }}>
            {s.label}
          </span>
          <h3 style={{ marginTop: 6, fontSize: 17 }}>{c.demandeTitle}</h3>
          <p className="muted" style={{ fontSize: 13 }}>Pour {c.counterpartyName} · {euroFmt(c.payoutCents)}</p>
        </div>
      </div>
      <Stepper4 c={c} />
      <p className="who" style={{ color: n.you ? '#25324f' : '#4b5161' }}>
        <Huge name="InformationCircle" size={16} />
        <span>{n.text}</span>
      </p>
      <Link href={`/commandes/${c.id}`} className={n.you ? 'btn btn-navy btn-sm' : 'btn btn-line btn-sm'} style={{ alignSelf: 'flex-start' }}>
        {n.you ? 'Ouvrir la commande' : 'Voir la commande'}
      </Link>
    </article>
  );
}

/** One demande in the réparateur's feed (GET /demandes/feed, the app's source). */
export function FeedRow({ f }: { f: FeedItem }) {
  const fresh = Date.now() - new Date(f.createdAt).getTime() < 3 * 3_600_000;
  return (
    <article className="fdr card lift">
      {f.photoUrl ? (
        <span className="th" style={{ backgroundImage: cssUrl(f.photoUrl) }} />
      ) : (
        <span className="th v3-thicon"><CategoryIcon path={iconForLabel(f.categoryLabelFr)} size={26} /></span>
      )}
      <div style={{ minWidth: 0 }}>
        {fresh && !f.hasMyOffer && <span className="pill pill-red" style={{ fontSize: 11, padding: '3px 8px', marginBottom: 4 }}>Nouvelle</span>}
        {f.hasMyOffer && <span className="pill pill-green" style={{ fontSize: 11, padding: '3px 8px', marginBottom: 4 }}>Offre envoyée</span>}
        <h3 style={{ fontSize: 16 }}>{f.title}</h3>
        <p className="mt">
          <span>{f.categoryLabelFr}</span>
          <span><Huge name="Location01" size={13} />{f.distanceKm !== null ? `${f.distanceKm.toString().replace('.', ',')} km` : f.locationLabel}</span>
          <span><Huge name="Clock01" size={13} />{ago(f.createdAt)}</span>
          <span>{f.offerCount} offre{f.offerCount > 1 ? 's' : ''} reçue{f.offerCount > 1 ? 's' : ''}</span>
        </p>
      </div>
      <div className="bud">
        <strong>{f.budgetCents !== null ? euroFmt(f.budgetCents) : '—'}</strong>
        {f.budgetCents !== null ? 'budget du client' : 'offres libres'}
      </div>
      <div className="go">
        {f.hasMyOffer ? (
          <Link href="/mes-propositions" className="btn btn-line btn-sm">Voir mon offre</Link>
        ) : (
          <Link href={`/demandes/${f.id}/offre`} className="btn btn-navy btn-sm">Faire une offre</Link>
        )}
      </div>
    </article>
  );
}
