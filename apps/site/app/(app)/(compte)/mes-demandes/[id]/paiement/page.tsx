'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, use, useMemo, useRef, useState } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import {
  computeAmounts,
  DELIVERY_OPTIONS,
  LEGAL_WITHDRAWAL_WAIVER_TEXT,
  VERIFIED_BADGE_LABEL,
  type CategoryDto,
  type CheckoutSessionResponse,
  type DemandeDto,
  type CreateCheckoutInput,
  type DeliveryMode,
  type ExecutionDelayPreference,
  type OfferDto,
  type PromoValidationResult,
} from '@revime/shared';
import { api, errorMessage } from '../../../../../../lib/client/api';
import { DEMO } from '../../../../../../lib/client/config';
import { useRequireSession } from '../../../../../../lib/client/session';
import { useApi } from '../../../../../../lib/client/use-api';
import { IconShieldCheck } from '../../../../../../components/app/icons';
import { Loader, Stars, euroFmt, initials } from '../../../../../../components/app/ui';
import { ParcelStep, deliveryRows, type ParcelQuoteState } from '../../../../../../components/app/ParcelStep';

/**
 * Web payment. The same steps as the app's « Paiement sécurisé » screen (apps/mobile, never
 * changed): delivery, the escrow promise, the breakdown from `computeAmounts` (the very function
 * the server charges with), the right of withdrawal for a professional, then the card.
 *
 * The Stripe key is not in the site: the API returns it with each checkout, like the app reads it.
 * The PaymentIntent is card-only, so Stripe's Payment Element shows the card form and runs
 * 3D Secure itself; it leaves the page only if the bank insists, and comes back to /paiement/recu.
 */

const stripeCache = new Map<string, Promise<Stripe | null>>();
const stripeFor = (key: string) => {
  if (!stripeCache.has(key)) stripeCache.set(key, loadStripe(key));
  return stripeCache.get(key)!;
};

const TEST_CARDS = [
  ['Paiement accepté', '4242 4242 4242 4242'],
  ['3D Secure', '4000 0027 6000 3184'],
  ['Paiement refusé', '4000 0000 0000 0002'],
] as const;

function Row({ label, value, strong }: { label: React.ReactNode; value: string; strong?: boolean }) {
  return (
    <div className={strong ? 'ap-sum__row ap-sum__row--total' : 'ap-sum__row'}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function TestNotice() {
  return (
    <div className="ap-testnotice" role="note">
      <strong>Mode test</strong>
      <p>Aucun débit réel. N’utilisez pas votre vraie carte : elle serait refusée. Utilisez une carte de test (date future, n’importe quel code).</p>
      <ul>
        {TEST_CARDS.map(([l, n]) => (
          <li key={n}>
            {l} : <code>{n}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The card step: Stripe's own form, then « Payer ». */
function CardForm({ total, onPaid, demandeId, commandeId }: { total: number; onPaid: () => void; demandeId: string; commandeId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements || inFlight.current) return;
    // A second click before React re-renders the disabled button must not confirm twice.
    inFlight.current = true;
    setBusy(true);
    setError(null);
    const { error: err } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: {
        return_url: `${window.location.origin}/mes-demandes/${demandeId}/paiement/recu?c=${commandeId}`,
      },
    });
    if (err) {
      setError(err.message ?? 'Le paiement a échoué. Réessayez.');
      setBusy(false);
      inFlight.current = false;
      return;
    }
    onPaid();
  }

  return (
    <form onSubmit={submit} className="ap-stack">
      <PaymentElement options={{ layout: 'tabs' }} />
      {error && <p className="ap-error" role="alert">{error}</p>}
      <button className="ap-btn ap-btn--primary ap-btn--block ap-btn--lg" disabled={!stripe || busy}>
        {busy ? 'Paiement en cours…' : `Payer ${euroFmt(total)} en toute sécurité`}
      </button>
    </form>
  );
}

function Withdrawal({
  isPro,
  pref,
  setPref,
  accepted,
  setAccepted,
}: {
  isPro: boolean;
  pref: ExecutionDelayPreference;
  setPref: (p: ExecutionDelayPreference) => void;
  accepted: boolean;
  setAccepted: (v: boolean) => void;
}) {
  if (!isPro) {
    return (
      <p className="ap-note">
        <strong>Réparateur particulier :</strong> le droit de rétractation ne s’applique pas. Votre paiement reste protégé
        par REVIME jusqu’à votre validation. <Link href="/cgu">En savoir plus</Link>
      </p>
    );
  }
  return (
    <section className="ap-box">
      <h2>Démarrage de la réparation</h2>
      {pref === 'WAIT_14_DAYS' ? (
        <>
          <p>
            <strong>Délai de rétractation de 14 jours choisi.</strong> La réparation débutera à la fin du délai légal de
            rétractation de 14 jours. Votre paiement reste protégé par REVIME jusqu’à la fin de la prestation.
          </p>
          <button type="button" className="ap-link" onClick={() => setPref('IMMEDIATE')}>
            Revenir au démarrage immédiat
          </button>
        </>
      ) : (
        <>
          <label className="ap-check">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            <span>{LEGAL_WITHDRAWAL_WAIVER_TEXT}</span>
          </label>
          <button type="button" className="ap-link ap-link--muted" onClick={() => setPref('WAIT_14_DAYS')}>
            Je préfère attendre 14 jours avant le début de la réparation
          </button>
        </>
      )}
      <p className="ap-hint">
        Vous êtes face à un professionnel : vous avez 14 jours pour vous rétracter.{' '}
        <Link href="/cgu">Droit de rétractation et formulaire</Link>
      </p>
    </section>
  );
}

function Payment({ id, offerId }: { id: string; offerId: string | null }) {
  const me = useRequireSession();
  const router = useRouter();
  const offers = useApi<OfferDto[]>(me ? `/demandes/${id}/offers` : null);
  const offer = useMemo(() => (offers.data ?? []).find((o) => o.id === offerId) ?? null, [offers.data, offerId]);

  const [delivery, setDelivery] = useState<DeliveryMode | null>(null);
  const chosen: DeliveryMode = delivery ?? (offer?.travel === 'HOME' ? 'HOME' : 'WORKSHOP');
  const [pref, setPref] = useState<ExecutionDelayPreference>('IMMEDIATE');
  const [parcelQuote, setParcelQuote] = useState<ParcelQuoteState | null>(null);
  const demande = useApi<DemandeDto>(me ? `/demandes/${id}` : null);
  const categories = useApi<CategoryDto[]>('/categories');
  // `DemandeDto.category` carries the slug but not the parent's; the category list does (as the app).
  const demandeCategory = useMemo(() => {
    const slug = demande.data?.category.slug;
    if (!slug) return null;
    const cat = (categories.data ?? []).find((c) => c.slug === slug);
    const parent = cat?.parentId ? (categories.data ?? []).find((c) => c.id === cat.parentId) : undefined;
    return { slug, parentSlug: parent?.slug ?? null };
  }, [demande.data, categories.data]);
  const [accepted, setAccepted] = useState(false);
  const [session, setSession] = useState<CheckoutSessionResponse | null>(null);
  // Code promo (14/12/2026): preview from /promos/validate; the server recomputes it at checkout.
  const [promo, setPromo] = useState<{ code: string; discountCents: number } | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const starting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!me || offers.loading) return <Loader />;
  const back = `/mes-demandes/${id}`;
  if (!offer || offer.status !== 'SENT') {
    return (
      <div className="ap-page ap-narrow">
        <Link href={back} className="ap-crumb">‹ Retour aux offres</Link>
        <div className="ap-empty">
          <strong>Cette offre n’est plus disponible</strong>
          <span>Retournez aux offres reçues pour en choisir une autre.</span>
          <Link href={back} className="ap-btn ap-btn--secondary">Retour aux offres</Link>
        </div>
      </div>
    );
  }

  const isPro = offer.verifiedBadge === 'BUSINESS';
  // As in the app: under Boxtal the parcel is quoted live (ParcelStep), else the flat fee.
  const quoting = Boolean(me.shippingQuotesEnabled);
  const quotedParcel = chosen === 'PARCEL' && quoting;
  const options = DELIVERY_OPTIONS.filter((o) => o.id !== 'PARCEL' || offer.acceptsParcel);
  const amounts = computeAmounts(offer.priceCents, chosen, quotedParcel && parcelQuote ? parcelQuote.quoted : undefined);
  const payableCents = amounts.totalCents - (promo?.discountCents ?? 0);
  const gated = (isPro && pref === 'IMMEDIATE' && !accepted) || Boolean(quotedParcel && !parcelQuote);
  const testMode = session?.isTestMode ?? me.stripeTestMode ?? false;
  const locked = session !== null;
  const done = (commandeId: string) => router.replace(`/mes-demandes/${id}/paiement/recu?c=${commandeId}`);

  async function start() {
    if (gated || starting.current) return;
    starting.current = true;
    setBusy(true);
    setError(null);
    const waiver =
      isPro && pref === 'IMMEDIATE'
        ? { accepted: true as const, acceptedAt: new Date().toISOString(), acceptedText: LEGAL_WITHDRAWAL_WAIVER_TEXT as typeof LEGAL_WITHDRAWAL_WAIVER_TEXT }
        : null;
    const input: CreateCheckoutInput =
      quotedParcel && parcelQuote
        ? {
            delivery: 'PARCEL',
            quoteId: parcelQuote.quoteId,
            parcelOption: parcelQuote.parcelOption,
            insured: parcelQuote.insured,
            delayPreference: pref,
            withdrawalWaiver: waiver,
            ...(promo ? { promoCode: promo.code } : {}),
          }
        : { delivery: chosen, delayPreference: pref, withdrawalWaiver: waiver, ...(promo ? { promoCode: promo.code } : {}) };
    try {
      setSession(await api.post<CheckoutSessionResponse>(`/offers/${offer!.id}/checkout`, input));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
      starting.current = false;
    }
  }

  async function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code || promoBusy) return;
    setPromoBusy(true);
    setPromoError(null);
    try {
      const r = await api.post<PromoValidationResult>('/promos/validate', {
        code,
        orderAmountCents: amounts.totalCents,
        protectionCents: amounts.protectionCents,
      });
      if (r.valid) setPromo({ code: r.code, discountCents: r.discountCents });
      else setPromoError(r.errorMessage ?? 'Ce code promo n’est pas valable.');
    } catch (e) {
      setPromoError(errorMessage(e));
    } finally {
      setPromoBusy(false);
    }
  }

  return (
    <div className="ap-page ap-pay">
      <Link href={back} className="ap-crumb">‹ Retour aux offres</Link>
      <header className="ap-pay__head">
        <h1>Paiement sécurisé</h1>
        <p className="ap-muted">Réglez en toute confiance : le réparateur n’est payé qu’après votre validation.</p>
      </header>

      <div className="ap-pay__grid">
        <div className="ap-stack">
          <section className="ap-box ap-payrep">
            <span className="ap-avatar ap-avatar--lg" aria-hidden="true">{initials(offer.repairerName)}</span>
            <div>
              <strong>{offer.repairerName}</strong>
              <Stars rating={offer.rating} count={offer.reviewCount} />
              {offer.verifiedBadge && (
                <span className="ap-verified">
                  <IconShieldCheck size={13} /> {VERIFIED_BADGE_LABEL[offer.verifiedBadge]}
                </span>
              )}
            </div>
            <span className="ap-payrep__price">{euroFmt(offer.priceCents)}</span>
          </section>

          <fieldset className="ap-box ap-choices" disabled={locked}>
            <legend>
              <h2>Livraison</h2>
            </legend>
            {options.filter((o) => !locked || o.id === chosen).map((o) => (
              <label key={o.id} className="ap-choice" data-active={o.id === chosen || undefined}>
                <input type="radio" name="delivery" checked={o.id === chosen} onChange={() => setDelivery(o.id)} />
                <span>
                  <strong>{o.label}</strong>
                  <small>{o.sub}</small>
                </span>
                <b>
                  {quoting && o.id === 'PARCEL'
                    ? parcelQuote
                      ? `+${euroFmt(parcelQuote.quoted.shippingCents)}`
                      : 'Prix selon l’objet'
                    : o.feeCents > 0
                      ? `+${euroFmt(o.feeCents)}`
                      : 'Gratuit'}
                </b>
              </label>
            ))}
            {quotedParcel && <ParcelStep offerId={offer.id} demandeCategory={demandeCategory} onQuote={setParcelQuote} />}
          </fieldset>

          <fieldset className="ap-fieldset-plain" disabled={locked}>
            <Withdrawal isPro={isPro} pref={pref} setPref={setPref} accepted={accepted} setAccepted={setAccepted} />
          </fieldset>

          {session && (
            <section className="ap-box ap-paycard" aria-labelledby="pay-card-title">
              <h2 id="pay-card-title">Paiement par carte</h2>
              <p className="ap-hint">Chiffré par Stripe. REVIME ne voit jamais votre numéro de carte.</p>
            {DEMO && (
              <div className="ap-stack">
                <div className="ap-cardstub">Ici s’affiche le formulaire de carte sécurisé de Stripe.</div>
                <button className="ap-btn ap-btn--primary ap-btn--block ap-btn--lg" onClick={() => done(session.commandeId)}>
                  Payer {euroFmt(payableCents)} en toute sécurité
                </button>
              </div>
            )}

            {!DEMO && session.publishableKey && (
              <Elements
                stripe={stripeFor(session.publishableKey)}
                options={{
                  clientSecret: session.paymentIntentClientSecret,
                  locale: 'fr',
                  appearance: {
                    theme: 'stripe',
                    variables: {
                      colorPrimary: '#f61b39',
                      colorText: '#010524',
                      colorDanger: '#f61b39',
                      borderRadius: '12px',
                      fontFamily: '"Google Sans Flex", system-ui, sans-serif',
                    },
                  },
                }}
              >
                <CardForm total={payableCents} demandeId={id} commandeId={session.commandeId} onPaid={() => done(session.commandeId)} />
              </Elements>
            )}
            {!DEMO && !session.publishableKey && (
              <p className="ap-error">Configuration de paiement incomplète. Contactez le support REVIME.</p>
            )}
            </section>
          )}
        </div>

        <aside className="ap-stack ap-pay__aside">
          <section className="ap-box ap-box--dark">
            <IconShieldCheck size={22} />
            <p>
              <strong>Votre argent est protégé.</strong> Le réparateur n’est payé qu’une fois que vous avez validé la
              réparation. En cas de problème, REVIME intervient.{' '}
              <Link href="/protection-revime">Comment ça marche</Link>
            </p>
          </section>

          <section className="ap-box ap-sum">
            <Row label="Réparation" value={euroFmt(amounts.repairCents)} />
            {deliveryRows(amounts.shippingCents, chosen === 'PARCEL' ? parcelQuote?.legPrices : null, chosen === 'PARCEL' ? 'Livraison aller-retour' : 'Livraison').map((r) => (
              <Row key={r.label} label={r.label} value={r.value} />
            ))}
            {amounts.insuranceCents > 0 && <Row label="Assurance transport" value={euroFmt(amounts.insuranceCents)} />}
            <Row label={<Link href="/protection-revime">Protection REVIME</Link>} value={euroFmt(amounts.protectionCents)} />
            {promo && <Row label={`Code promo ${promo.code}`} value={`− ${euroFmt(promo.discountCents)}`} />}
            <Row label="Total" value={euroFmt(payableCents)} strong />
            {!locked && (promo ? (
              <p className="ap-hint">
                Code {promo.code} appliqué.{' '}
                <button type="button" className="ap-link" onClick={() => { setPromo(null); setPromoInput(''); }}>
                  Retirer
                </button>
              </p>
            ) : promoOpen ? (
              <form
                className="ap-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  void applyPromo();
                }}
              >
                <label className="ap-field">
                  <span>Code promo</span>
                  <input
                    value={promoInput}
                    onChange={(e) => { setPromoInput(e.target.value); setPromoError(null); }}
                    autoCapitalize="characters"
                    autoComplete="off"
                    placeholder="Ex. BIENVENUE10"
                    aria-invalid={promoError ? true : undefined}
                  />
                  {promoError && <small className="ap-field__error" role="alert">{promoError}</small>}
                </label>
                <button type="submit" className="ap-btn ap-btn--block" disabled={!promoInput.trim() || promoBusy}>
                  {promoBusy ? 'Vérification…' : 'Appliquer le code'}
                </button>
              </form>
            ) : (
              <button type="button" className="ap-link" onClick={() => setPromoOpen(true)}>
                J’ai un code promo
              </button>
            ))}
          </section>

          {testMode && <TestNotice />}

          {!session && (
            <div className="ap-stack">
              {error && <p className="ap-error" role="alert">{error}</p>}
              <button className="ap-btn ap-btn--primary ap-btn--block ap-btn--lg" disabled={gated || busy} onClick={() => void start()}>
                {busy ? 'Préparation…' : `Continuer vers le paiement`}
              </button>
              <p className="ap-hint ap-center-text">
                {quotedParcel && !parcelQuote
                  ? 'Calculez d’abord le prix de l’envoi par colis.'
                  : gated
                    ? 'Cochez la case ou choisissez d’attendre 14 jours pour continuer.'
                    : 'Carte bancaire. Paiement chiffré par Stripe.'}
              </p>
            </div>
          )}

        </aside>
      </div>
    </div>
  );
}

function WithParams({ id }: { id: string }) {
  const offerId = useSearchParams().get('offre');
  return <Payment id={id} offerId={offerId} />;
}

export default function PaiementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<Loader />}>
      <WithParams id={id} />
    </Suspense>
  );
}
