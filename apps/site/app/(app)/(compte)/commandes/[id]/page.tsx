'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import {
  CANCELLATION_REASON_LABEL,
  STEP_LABEL,
  cancellationPolicy,
  deriveDisputeTimeline,
  disputePolicy,
  repairStatus,
  canAdvance,
  canValidate,
  labelReady,
  nextStepFor,
  stepsFor,
  type CommandeDto,
  type CommandeStep,
} from '@revime/shared';
import { api, errorMessage } from '../../../../../lib/client/api';
import { useRequireSession } from '../../../../../lib/client/session';
import { useApi } from '../../../../../lib/client/use-api';
import { SuccessMark } from '../../../../../components/app/SuccessMark';
import { IconShieldCheck, IconStar } from '../../../../../components/app/icons';
import { Loader, PageTitle, euroFmt } from '../../../../../components/app/ui';
import { CommandeDelivery } from '../../../../../components/app/CommandeDelivery';

/**
 * One réparation, as both parties see it (the app's `commande/[id]`): the steps, the money, and
 * the one thing this person can do next. The rules come from @revime/shared (`canAdvance`,
 * `canValidate`, `labelReady`), so the site offers exactly the buttons the app offers.
 * Cancellation (`/annulation`), disputes (`/litige`) and the parcel (address, relay point, label, tracking) as in the app.
 */
const DELIVERY_LABEL = { HOME: 'À domicile', WORKSHOP: 'En atelier', PARCEL: 'Par colis' } as const;
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });

function Review({ id, onDone }: { id: string; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setError('Choisissez une note de 1 à 5.');
    setBusy(true);
    setError(null);
    try {
      await api.post(`/commandes/${id}/review`, { rating, ...(comment.trim() ? { comment: comment.trim() } : {}) });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="ap-box ap-review" onSubmit={send}>
      <h2>Comment s’est passée la réparation ?</h2>
      <div className="ap-rate" role="radiogroup" aria-label="Note">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} sur 5`}
            className={n <= rating ? 'is-on' : undefined}
            onClick={() => setRating(n)}
          >
            <IconStar size={30} />
          </button>
        ))}
      </div>
      <label className="ap-field">
        <span>Un mot pour les prochains clients (facultatif)</span>
        <textarea rows={3} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      {error && <p className="ap-error" role="alert">{error}</p>}
      <button className="ap-btn ap-btn--primary" disabled={busy}>{busy ? 'Envoi…' : 'Publier mon avis'}</button>
    </form>
  );
}

export default function CommandePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const me = useRequireSession();
  const res = useApi<CommandeDto>(me ? `/commandes/${id}` : null);
  // For the app's « Paiement en attente » (fiscal-hold.ts): is « Virements » done?
  const connect = useApi<{ transfersActive: boolean }>(me?.profile.repairerEnabled ? '/connect/status' : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState(false);

  if (!me || res.loading) return <Loader />;
  if (!res.data) {
    return (
      <div className="ap-page ap-narrow">
        <PageTitle title="Réparation" back="/" />
        <p className="ap-error">{res.error ?? 'Réparation introuvable.'}</p>
      </div>
    );
  }
  const c = res.data;
  const role = c.viewerRole;
  const step = (c.step ?? 'PAID') as CommandeStep;
  const steps = stepsFor(c.delivery);
  const at = steps.indexOf(step);
  const next = nextStepFor(step, c.delivery);
  const policy = cancellationPolicy(
    {
      status: c.status,
      step: c.step,
      transferred: c.status === 'PAID' && c.step === 'RELEASED',
      disputeOpen: c.disputeOpen,
      paymentUnderReview: c.paymentUnderReview,
      request: c.cancellationRequest ?? null,
    },
    role,
  );
  const dispPolicy = disputePolicy({ status: c.status, releasedAt: c.releasedAt, dispute: c.dispute });
  const blocked = c.status === 'REFUNDED' || c.paymentUnderReview || c.disputeOpen || policy.frozen;
  const advanceable = !blocked && canAdvance(step, c.delivery, role) && next !== null && labelReady(next, c);
  const validatable = !blocked && canValidate(step, role);
  const back = role === 'REPAIRER' ? '/mes-missions' : `/mes-demandes/${c.demandeId}`;

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      res.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // The app's `payoutHoldView` (V8 FND8-016): validated, but nothing transferred yet because the
  // réparateur's payouts (or, for a particulier, his fiscal information) are not set up. The server
  // holds the money and pays it once that is done; never say « vous avez été payé » here.
  const held =
    role === 'REPAIRER' && step === 'RELEASED' && c.status === 'PAID' && c.hasStripeTransfer === false && !c.disputeOpen;
  const fiscalOnly =
    held && connect.data?.transfersActive === true && me.repairer?.kind === 'INDIVIDUAL' && me.repairer.fiscalCompleted !== true;

  const timeline = deriveDisputeTimeline(c);

  let headline: string;
  if (c.status === 'REFUNDED') headline = 'Remboursée';
  else if (c.disputeOpen) headline = 'Litige en cours : REVIME examine la situation';
  else if (policy.frozen) headline = role === 'REPAIRER' ? 'Le client demande l’annulation' : 'Demande d’annulation envoyée';
  else if (step === 'RELEASED') headline = role === 'REPAIRER' ? (held ? `Paiement en attente : ${euroFmt(c.payoutCents)}` : 'Terminée : vous avez été payé') : 'Terminée';
  else if (advanceable || validatable) headline = 'À vous de jouer';
  else headline = role === 'REPAIRER' ? 'En attente du client' : `${c.repairerName} s’en occupe`;

  return (
    <div className="ap-page ap-commande">
      <PageTitle title="Détails de la commande" back={back} sub={`${DELIVERY_LABEL[c.delivery]}${c.paidAt ? ` · payée le ${dateFmt.format(new Date(c.paidAt))}` : ''}`} />

      <div className="ap-commande__grid">
        <div className="ap-stack">
          <OrderSummary c={c} />
          <section className={`ap-box ap-commande__now${advanceable || validatable ? ' is-you' : ''}`} aria-live="polite">
            {step === 'RELEASED' && c.status === 'PAID' && !held && <SuccessMark />}
            <p className="ap-commande__eyebrow">Où en est la réparation</p>
            <h2>{headline}</h2>
            {held && (
              <>
                <p>
                  {fiscalOnly
                    ? 'Complétez vos informations fiscales pour recevoir votre paiement.'
                    : 'Votre paiement vous attend : terminez votre configuration pour le recevoir.'}
                </p>
                <Link href={fiscalOnly ? '/fiscalite' : '/statut-verification'} className="ap-btn ap-btn--primary ap-btn--pro ap-btn--lg">
                  {fiscalOnly ? 'Compléter mes informations fiscales' : 'Terminer ma configuration'}
                </Link>
              </>
            )}

            {advanceable && next && (
              <>
                <p>{next === 'AWAITING_VALIDATION' ? 'La réparation est finie et l’objet rendu ? Demandez au client de valider : vous serez payé à sa validation.' : `Étape suivante : ${STEP_LABEL[next]}.`}</p>
                <button className={role === 'REPAIRER' ? 'ap-btn ap-btn--primary ap-btn--pro ap-btn--lg' : 'ap-btn ap-btn--primary ap-btn--lg'} disabled={busy} onClick={() => void act(() => api.post(`/commandes/${c.id}/steps`, { step: next }))}>
                  {busy ? 'Un instant…' : next === 'AWAITING_VALIDATION' ? 'Demander le déblocage des fonds' : `Marquer « ${STEP_LABEL[next]} »`}
                </button>
              </>
            )}
            {validatable && (
              <>
                <p>
                  Tout fonctionne ? En validant, vous libérez le paiement de {c.repairerName}. Un souci ? Écrivez-lui d’abord, ou
                  signalez un problème : REVIME intervient.
                </p>
                <div className="ap-row-actions">
                  <button className="ap-btn ap-btn--primary ap-btn--lg" disabled={busy} onClick={() => void act(() => api.post(`/commandes/${c.id}/release`, {}))}>
                    {busy ? 'Validation…' : 'Valider la réparation'}
                  </button>
                  <Link href="/messages" className="ap-btn ap-btn--secondary">Écrire au réparateur</Link>
                </div>
              </>
            )}
            {policy.frozen && c.cancellationRequest && (
              <div className="ap-banner">
                <p>
                  {role === 'REPAIRER' ? 'Le client a demandé l’annulation' : 'Votre demande d’annulation est en cours d’examen'} : «{' '}
                  {CANCELLATION_REASON_LABEL[c.cancellationRequest.reason]} ».
                </p>
                <p className="ap-muted">Les étapes sont en pause le temps que REVIME traite la demande.</p>
                {policy.canWithdraw && (
                  <button type="button" className="ap-link" disabled={busy} onClick={() => void act(() => api.post(`/commandes/${c.id}/cancellation/withdraw`, {}))}>
                    Retirer ma demande d’annulation
                  </button>
                )}
              </div>
            )}
            {policy.showRefused && c.cancellationRequest && (
              <div className="ap-banner ap-banner--error">
                <p>Votre demande d’annulation a été refusée.</p>
                {c.cancellationRequest.refusalNote && <p>{c.cancellationRequest.refusalNote}</p>}
              </div>
            )}
            {c.dispute && (
              <Link href={`/commandes/${c.id}/litige`} className="ap-todo">
                <strong>Litige {c.dispute.reference ?? `n° ${c.dispute.number}`}</strong>
                <span>{c.disputeOpen ? 'En cours · voir les échanges avec REVIME' : 'Voir le détail'}</span>
              </Link>
            )}
            {(dispPolicy.canOpen || policy.canRequest) && (
              <div className="ap-row-actions">
                {dispPolicy.canOpen && (
                  <Link href={`/commandes/${c.id}/litige/nouveau`} className="ap-btn ap-btn--secondary">
                    Signaler un problème
                  </Link>
                )}
                {policy.canRequest && (
                  <Link href={`/commandes/${c.id}/annulation`} className="ap-btn ap-btn--secondary">
                    Demander l&apos;annulation
                  </Link>
                )}
              </div>
            )}
            {error && <p className="ap-error" role="alert">{error}</p>}
          </section>

          <section className="ap-box" aria-labelledby="h-steps">
            <h2 id="h-steps">Les étapes</h2>
            {/* The app's timeline (`deriveDisputeTimeline`): each step with its date and, where it
                says one, a line under it (« Paiement en attente », the dispute's branch…). */}
            <ol className="ap-timeline">
              {timeline.mainSteps.map((r) => (
                <li key={r.key} data-state={r.state === 'done' ? 'done' : r.state === 'current' ? 'now' : 'next'}>
                  <span className="ap-timeline__dot" aria-hidden="true" />
                  <span className="ap-timeline__txt">
                    <span>{r.label}</span>
                    {r.sub && <small>{r.sub}</small>}
                  </span>
                  {r.date && <time className="ap-timeline__date">{r.date}</time>}
                </li>
              ))}
            </ol>
          </section>

          <CommandeDelivery c={c} role={role} quoting={Boolean(me?.shippingQuotesEnabled)} onChange={res.reload} />

          {role === 'CLIENT' && step === 'RELEASED' && !c.reviewed && !reviewed && <Review id={c.id} onDone={() => setReviewed(true)} />}
          {reviewed && <p className="ap-published">Merci, votre avis est publié.</p>}
        </div>

        <aside className="ap-stack">
          <Parties c={c} />
          <section className="ap-box ap-sum">
            {role === 'REPAIRER' ? (
              <>
                <div className="ap-sum__row"><span>Prix de la réparation</span><span>{euroFmt(c.repairCents)}</span></div>
                <div className="ap-sum__row ap-sum__row--total"><span>Vous recevez</span><span>{euroFmt(c.payoutCents)}</span></div>
                <p className="ap-hint">
                  {held
                    ? 'Le client a validé : REVIME garde votre argent et vous le verse dès que votre configuration est terminée.'
                    : 'Versé sur votre compte quand le client valide la réparation.'}
                </p>
              </>
            ) : (
              <>
                <div className="ap-sum__row"><span>Réparation</span><span>{euroFmt(c.repairCents)}</span></div>
                {c.shippingCents > 0 && <div className="ap-sum__row"><span>Livraison</span><span>{euroFmt(c.shippingCents)}</span></div>}
                <div className="ap-sum__row"><span>Protection REVIME</span><span>{euroFmt(c.protectionCents)}</span></div>
                {(c.discountCents ?? 0) > 0 && <div className="ap-sum__row"><span>Code promo</span><span>− {euroFmt(c.discountCents ?? 0)}</span></div>}
                <div className="ap-sum__row ap-sum__row--total"><span>Payé</span><span>{euroFmt(c.totalCents - (c.discountCents ?? 0))}</span></div>
              </>
            )}
          </section>
          <section className="ap-box ap-box--dark">
            <IconShieldCheck size={22} />
            <p>
              <strong>Protection REVIME.</strong> L’argent reste bloqué jusqu’à la validation du client. En cas de problème,
              REVIME intervient.
            </p>
          </section>
          <div className="ap-row-actions">
            <Link href="/messages" className="ap-btn ap-btn--secondary ap-btn--block">Messages</Link>
            {role === 'CLIENT' && <Link href={`/mes-demandes/${c.demandeId}`} className="ap-btn ap-btn--secondary ap-btn--block">Voir la demande</Link>}
          </div>
        </aside>
      </div>
    </div>
  );
}

const TONE: Record<string, { bg: string; color: string }> = {
  verified: { bg: '#dcfce7', color: '#15803d' },
  neutral: { bg: '#f3f4f6', color: '#4b5563' },
  amber: { bg: '#fef3c7', color: '#b45309' },
  danger: { bg: '#fee2e2', color: '#b91c1c' },
};

/** The app's `CommandeHeaderCard`: photos, order number and state, title, the amount for this
 * person (paid by the client, received by the réparateur) and the demande's description. */
function OrderSummary({ c }: { c: CommandeDto }) {
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState(0);
  const status = repairStatus(
    {
      demandeStatus: null,
      offerCount: 0,
      commande: { status: c.status, step: c.step, disputeOpen: c.disputeOpen, partialRefund: c.partialRefund ?? false, hasStripeTransfer: c.hasStripeTransfer },
    },
    c.viewerRole,
  );
  const refunded = c.status === 'REFUNDED';
  const label = c.disputeOpen ? 'Suspendue — litige' : refunded ? (c.partialRefund ? 'Clôturée — remboursée part.' : 'Clôturée — remboursée') : status.label;
  const tone = TONE[c.disputeOpen ? 'danger' : refunded ? 'neutral' : status.tone] ?? TONE.neutral;
  const amount = c.viewerRole === 'CLIENT' ? c.totalCents - (c.discountCents ?? 0) : c.payoutCents;
  const photos = c.photoUrls ?? [];
  const long = (c.demandeDescription ?? '').length > 220;
  return (
    <section className="ap-box ap-ordsum" aria-label="Résumé de la commande">
      {photos.length > 0 && (
        <div className="ap-ordsum__photos">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[photo]} alt={`Photo ${photo + 1} sur ${photos.length}`} />
          {photos.length > 1 && (
            <div className="ap-ordsum__dots">
              {photos.map((_, i) => (
                <button key={i} type="button" aria-label={`Photo ${i + 1}`} aria-current={i === photo} onClick={() => setPhoto(i)} />
              ))}
            </div>
          )}
        </div>
      )}
      <div className="ap-ordsum__meta">
        <span className="ap-ordsum__num">{c.orderNumber}</span>
        <span className="ap-ordsum__badge" style={{ background: tone.bg, color: tone.color }}>{label}</span>
      </div>
      <div className="ap-ordsum__head">
        <h2>{c.demandeTitle}</h2>
        <strong>{euroFmt(amount)}</strong>
      </div>
      {c.demandeDescription && (
        <>
          <p className={open || !long ? 'ap-ordsum__desc' : 'ap-ordsum__desc is-clamped'}>{c.demandeDescription}</p>
          {long && (
            <button type="button" className="ap-link" onClick={() => setOpen(!open)}>
              {open ? 'Voir moins' : 'Voir plus'}
            </button>
          )}
        </>
      )}
    </section>
  );
}

/** The app's `CommandePartiesCard`: the client and the réparateur, with « Contacter » to reach the other one. */
function Parties({ c }: { c: CommandeDto }) {
  const isClient = c.viewerRole === 'CLIENT';
  const chat = c.conversationId ? `/messages?c=${c.conversationId}` : '/messages';
  const person = (name: string, avatarUrl: string | null) =>
    avatarUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="ap-avatar ap-avatar--img" src={avatarUrl} alt="" />
    ) : (
      <span className="ap-avatar" aria-hidden="true">{name.replace(/^@/, '').slice(0, 2).toUpperCase()}</span>
    );
  return (
    <section className="ap-box ap-parties" aria-label="Les participants">
      <div className="ap-parties__row">
        {person(c.client.name, c.client.avatarUrl)}
        <div>
          <small>Client{isClient ? ' (vous)' : ''}</small>
          <strong>{c.client.name}</strong>
        </div>
        {!isClient && <Link href={chat} className="ap-btn ap-btn--secondary ap-btn--sm">Contacter</Link>}
      </div>
      <div className="ap-parties__row">
        {person(c.repairer.name, c.repairer.avatarUrl)}
        <div>
          <small>Réparateur{isClient ? '' : ' (vous)'}</small>
          {isClient ? <Link href={`/reparateurs/${c.repairer.userId}`}><strong>{c.repairer.name}</strong></Link> : <strong>{c.repairer.name}</strong>}
        </div>
        {isClient && <Link href={chat} className="ap-btn ap-btn--secondary ap-btn--sm">Contacter</Link>}
      </div>
    </section>
  );
}
