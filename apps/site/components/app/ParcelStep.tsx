'use client';

import { useMemo, useState } from 'react';
import {
  INSURABLE_VALUE_MAX_CENTS,
  PARCEL_PRESETS,
  euros,
  parcelDetailsSchema,
  presetForCategory,
  type ParcelOption,
  type ParcelPresetKey,
  type ShipmentLeg,
  type ShippingLegPrices,
  type ShippingQuoteDto,
  type ShippingQuoteOptionDto,
} from '@revime/shared';
import { api, ApiError } from '../../lib/client/api';

/**
 * The app's ParcelStep (apps/mobile/src/components/ParcelStep.tsx, never changed): the object's size,
 * a live Boxtal quote (`POST /offers/:id/shipping-quote`), relay point or home, and the optional
 * transport insurance. The quote id goes into the checkout, so the total shown is the total charged.
 */
export type ParcelQuoteState = {
  quoteId: string;
  parcelOption: ParcelOption;
  insured: boolean;
  quoted: { shippingCents: number; insuranceCents: number };
  legPrices?: ShippingLegPrices;
};

const PRESET_ORDER: ParcelPresetKey[] = ['PHONE', 'TABLET', 'LAPTOP', 'APPLIANCE', 'OTHER'];
const OPTION_ORDER = ['RELAY', 'HOME'] as const;
const OPTION_LABEL: Record<ParcelOption, string> = { RELAY: 'Point relais', HOME: 'À domicile' };
const UNAVAILABLE = 'Envoi par colis indisponible pour le moment.';
const LEG_ORDER: ShipmentLeg[] = ['OUTBOUND', 'RETURN'];
const LEG_TITLE: Record<ShipmentLeg, string> = { OUTBOUND: 'Aller', RETURN: 'Retour' };
const LEG_LOWER: Record<ShipmentLeg, string> = { OUTBOUND: 'aller', RETURN: 'retour' };

const kg = (grams: number | null) => (grams === null ? '' : String(grams / 1000).replace('.', ','));
const cm = (v: number | null) => (v === null ? '' : String(v));
const wholeEuros = (cents: number) => `${String(Math.round(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`;

function usable(totalCents: number, legs: ShippingLegPrices | null | undefined): ShippingLegPrices | null {
  if (!legs) return null;
  return legs.OUTBOUND.cents + legs.RETURN.cents === totalCents ? legs : null;
}

/** The app's shipping-legs-view: one line per leg with its carrier, else one line. */
export function deliveryRows(totalCents: number, legs: ShippingLegPrices | null | undefined, singleLabel: string) {
  const split = usable(totalCents, legs);
  if (!split) return [{ label: singleLabel, value: totalCents > 0 ? euros(totalCents) : 'Gratuit' }];
  return LEG_ORDER.map((leg) => ({ label: `Livraison ${LEG_LOWER[leg]} · ${split[leg].carrierLabel}`, value: euros(split[leg].cents) }));
}

function legLines(pair: { shippingCents: number; legPrices?: ShippingLegPrices }): string[] | null {
  const split = usable(pair.shippingCents, pair.legPrices);
  if (!split) return null;
  return LEG_ORDER.map((leg) => `${LEG_TITLE[leg]} · ${split[leg].carrierLabel} · ${euros(split[leg].cents)}`);
}

function pairFor(opt: ShippingQuoteOptionDto, insured: boolean) {
  return insured && opt.insured ? opt.insured : opt;
}

function carriers(pair: { carrierLabels: { OUTBOUND: string; RETURN: string } }): string {
  const { OUTBOUND, RETURN } = pair.carrierLabels;
  return OUTBOUND === RETURN ? OUTBOUND : `${OUTBOUND} / ${RETURN}`;
}

export function ParcelStep({
  offerId,
  demandeCategory,
  onQuote,
}: {
  offerId: string;
  demandeCategory: { slug: string; parentSlug: string | null } | null;
  onQuote: (state: ParcelQuoteState | null) => void;
}) {
  const initial = demandeCategory ? presetForCategory(demandeCategory.slug, demandeCategory.parentSlug) : 'OTHER';
  const p = PARCEL_PRESETS[initial];
  const [preset, setPreset] = useState<ParcelPresetKey>(initial);
  const [weightKg, setWeightKg] = useState(kg(p.weightGrams));
  const [length, setLength] = useState(cm(p.lengthCm));
  const [width, setWidth] = useState(cm(p.widthCm));
  const [height, setHeight] = useState(cm(p.heightCm));
  const [valueEur, setValueEur] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [quote, setQuote] = useState<ShippingQuoteDto | null>(null);
  const [option, setOption] = useState<ParcelOption | null>(null);
  const [insured, setInsured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function invalidate() {
    if (quote) {
      setQuote(null);
      setOption(null);
      onQuote(null);
    }
  }
  function applyPreset(key: ParcelPresetKey) {
    const q = PARCEL_PRESETS[key];
    setPreset(key);
    setWeightKg(kg(q.weightGrams));
    setLength(cm(q.lengthCm));
    setWidth(cm(q.widthCm));
    setHeight(cm(q.heightCm));
    invalidate();
  }
  const edit = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    invalidate();
  };

  const parsed = useMemo(
    () =>
      parcelDetailsSchema.safeParse({
        weightGrams: Math.round(Number(weightKg.replace(',', '.')) * 1000),
        lengthCm: Number(length),
        widthCm: Number(width),
        heightCm: Number(height),
        valueCents: Math.round(Number(valueEur.replace(',', '.')) * 100),
      }),
    [weightKg, length, width, height, valueEur],
  );

  function publish(dto: ShippingQuoteDto, o: ParcelOption, ins: boolean) {
    const opt = dto.options[o];
    if (!opt) return;
    const insuredOn = ins && opt.insured !== null;
    const pair = pairFor(opt, insuredOn);
    onQuote({
      quoteId: dto.id,
      parcelOption: o,
      insured: insuredOn,
      quoted: { shippingCents: pair.shippingCents, insuranceCents: insuredOn && opt.insured ? opt.insured.insuranceCents : 0 },
      legPrices: pair.legPrices,
    });
  }

  async function calculate() {
    setError(null);
    setFields({});
    if (!parsed.success) {
      const f: Record<string, string> = {};
      for (const issue of parsed.error.issues) f[String(issue.path[0])] ??= issue.message;
      setFields(f);
      return;
    }
    setPending(true);
    try {
      const dto = await api.post<ShippingQuoteDto>(`/offers/${offerId}/shipping-quote`, { parcel: parsed.data });
      const first = OPTION_ORDER.find((o) => dto.options[o]) ?? null;
      setQuote(dto);
      setOption(first);
      if (first) publish(dto, first, insured);
      else setError(UNAVAILABLE);
    } catch (e) {
      setError(e instanceof ApiError && e.code !== 'SERVICE_UNAVAILABLE' ? e.message : UNAVAILABLE);
    } finally {
      setPending(false);
    }
  }

  const chosen = quote && option ? quote.options[option] ?? null : null;
  const f = (name: string, label: string, value: string, set: (v: string) => void, mode: 'decimal' | 'numeric') => (
    <label className="ap-field">
      <span>{label}</span>
      <input inputMode={mode} value={value} onChange={edit(set)} aria-invalid={fields[name] ? true : undefined} />
      {fields[name] && <em className="ap-field__error">{fields[name]}</em>}
    </label>
  );

  return (
    <div className="ap-parcel">
      <h3>Votre objet</h3>
      <div className="ap-chips" role="radiogroup" aria-label="Type d'objet">
        {PRESET_ORDER.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={preset === k} className="ap-chipbtn" data-active={preset === k || undefined} onClick={() => applyPreset(k)}>
            {PARCEL_PRESETS[k].label}
          </button>
        ))}
      </div>
      <div className="ap-parcel__grid">
        {f('weightGrams', 'Poids (kg)', weightKg, setWeightKg, 'decimal')}
        {f('lengthCm', 'Longueur (cm)', length, setLength, 'numeric')}
        {f('widthCm', 'Largeur (cm)', width, setWidth, 'numeric')}
        {f('heightCm', 'Hauteur (cm)', height, setHeight, 'numeric')}
      </div>
      {f('valueCents', 'Valeur de l’objet (€)', valueEur, setValueEur, 'decimal')}

      {!quote && (
        <button type="button" className="ap-btn ap-btn--secondary ap-btn--block" onClick={() => void calculate()} disabled={pending}>
          {pending ? 'Calcul du prix…' : 'Calculer le prix'}
        </button>
      )}
      {error && (
        <p className="ap-error" role="alert">
          {error}
        </p>
      )}

      {quote && (
        <>
          <div className="ap-parcel__options" role="radiogroup" aria-label="Mode d'envoi">
            {OPTION_ORDER.map((o) => {
              const opt = quote.options[o];
              if (!opt) return null;
              const active = option === o;
              const pair = pairFor(opt, insured);
              const lines = legLines(pair);
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className="ap-choice ap-choice--btn"
                  data-active={active || undefined}
                  onClick={() => {
                    setOption(o);
                    publish(quote, o, insured);
                  }}
                >
                  <span>
                    <strong>{OPTION_LABEL[o]}</strong>
                    {lines ? lines.map((l) => <small key={l}>{l}</small>) : <small>Aller-retour · {carriers(pair)}</small>}
                  </span>
                  <b>{euros(pair.shippingCents)}</b>
                </button>
              );
            })}
          </div>
          {chosen && chosen.insured ? (
            <label className="ap-check ap-parcel__insure">
              <input
                type="checkbox"
                checked={insured}
                onChange={(e) => {
                  setInsured(e.target.checked);
                  if (option) publish(quote, option, e.target.checked);
                }}
              />
              <span>
                <strong>Assurer mon objet pendant le transport (aller et retour) · +{euros(chosen.insured.insuranceCents)}</strong>
                <small>
                  Couvre la perte ou la casse jusqu’à la valeur déclarée. Distinct de la Protection Revime.
                  {chosen.insured.shippingCents !== chosen.shippingCents
                    ? ` Avec un transporteur assurable, la livraison passe à ${euros(chosen.insured.shippingCents)}.`
                    : ''}
                </small>
              </span>
            </label>
          ) : (
            <p className="ap-hint">Assurance disponible jusqu’à {wholeEuros(INSURABLE_VALUE_MAX_CENTS)} de valeur déclarée.</p>
          )}
          <button type="button" className="ap-link" onClick={invalidate}>
            Modifier les dimensions
          </button>
        </>
      )}
    </div>
  );
}
