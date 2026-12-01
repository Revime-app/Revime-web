'use client';

import { useState } from 'react';
import {
  euros,
  parcelStage,
  type CommandeDto,
  type CommandeRole,
  type ParcelPointDto,
  type ParcelPointInput,
  type ShipmentLeg,
  type ShippingLegPrices,
} from '@revime/shared';
import { api, ApiError, errorMessage } from '../../lib/client/api';
import { useApi } from '../../lib/client/use-api';
import { AddressInput } from './AddressInput';
import { safeHref, cssUrl } from '../../lib/safe-url';

/**
 * The delivery part of the app's commande screen (apps/mobile/src/components/commande/*, never changed):
 * CounterpartAddressCard, ShippingAddressCard (+ RelayPointPicker), AwaitingOtherAddressCard,
 * ShippingLabelCard and CommandeDeliveryCard, in the same order and on the same conditions.
 */
const LEG_TITLE: Record<ShipmentLeg, string> = { OUTBOUND: 'Aller', RETURN: 'Retour' };
const dateFmt = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} - ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
};
const distance = (m: number | null) => (m === null ? '' : m < 1000 ? ` · ${m} m` : ` · ${(m / 1000).toFixed(1).replace('.', ',')} km`);

function legRows(legs: ShippingLegPrices | null | undefined) {
  if (!legs) return [];
  return (['OUTBOUND', 'RETURN'] as const).map((leg) => ({ label: LEG_TITLE[leg], value: `${legs[leg].carrierLabel} · ${euros(legs[leg].cents)}` }));
}

function CounterpartAddress({ c }: { c: CommandeDto }) {
  if (!c.counterpartAddress) return null;
  return (
    <section className="ap-box">
      <h2>{c.delivery === 'HOME' ? "Adresse d'intervention à domicile" : "Adresse de l'atelier"}</h2>
      <p className="ap-muted">
        {c.delivery === 'HOME'
          ? "Rendez-vous à cette adresse pour réaliser l'intervention chez le client."
          : 'Déposez votre appareil à cette adresse pour la réparation.'}
      </p>
      <p className="ap-addr">{c.counterpartAddress}</p>
    </section>
  );
}

function RelayPointPicker({
  commandeId,
  postalCode,
  city,
  value,
  onChange,
}: {
  commandeId: string;
  postalCode: string;
  city: string;
  value: ParcelPointInput | null;
  onChange: (p: ParcelPointInput) => void;
}) {
  const ready = /^\d{5}$/.test(postalCode) && city.trim().length > 0;
  const qs = ready ? new URLSearchParams({ postalCode, city: city.trim() }).toString() : null;
  const points = useApi<ParcelPointDto[]>(qs ? `/commandes/${commandeId}/parcel-points?${qs}` : null);
  return (
    <div className="ap-relay">
      <h3>Point relais où retirer le colis</h3>
      {!ready && <p className="ap-hint">Saisissez le code postal et la ville pour voir les points relais proches.</p>}
      {points.loading && ready && <p className="ap-hint">Recherche des points relais…</p>}
      {points.error && <p className="ap-error">Points relais indisponibles pour le moment. Réessayez.</p>}
      <div className="ap-relay__list" role="radiogroup" aria-label="Points relais">
        {(points.data ?? []).map((p) => {
          const active = value?.code === p.code && value?.network === p.network;
          return (
            <button
              key={`${p.network}-${p.code}`}
              type="button"
              role="radio"
              aria-checked={active}
              className="ap-choice ap-choice--btn"
              data-active={active || undefined}
              onClick={() => onChange({ code: p.code, network: p.network, name: p.name, address: p.address })}
            >
              <span>
                <strong>{p.name}</strong>
                <small>
                  {p.address}
                  {distance(p.distanceM)}
                </small>
                {p.openingHours.length > 0 && <small>{p.openingHours.join(' · ')}</small>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ShippingAddress({ c, quoting, onSaved }: { c: CommandeDto; quoting: boolean; onSaved: () => void }) {
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [point, setPoint] = useState<ParcelPointInput | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const relay = quoting && c.parcelOption === 'RELAY';

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setFields({});
    setError(null);
    setBusy(true);
    try {
      await api.patch(`/commandes/${c.id}/shipping-address`, {
        line1,
        line2: line2.trim() === '' ? undefined : line2,
        postalCode,
        city,
        phone,
        parcelPoint: point ?? undefined,
      });
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        setFields(err.fields ?? {});
        if (!err.fields) setError(err.message);
      } else setError('Une erreur est survenue. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  const field = (name: string, label: string, value: string, set: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="ap-field">
      <span>{label}</span>
      <input value={value} onChange={(e) => set(e.target.value)} aria-invalid={fields[name] ? true : undefined} {...props} />
      {fields[name] && <em className="ap-field__error">{fields[name]}</em>}
    </label>
  );

  return (
    <form className="ap-box ap-form ap-shipaddr is-you" onSubmit={save}>
      <h2>Adresse d&apos;expédition</h2>
      <p className="ap-muted">Pour recevoir votre étiquette prépayée, indiquez l&apos;adresse d&apos;expédition.</p>
      <div className="ap-shipaddr__grid">
        <label className="ap-field">
          <span>Adresse</span>
          <AddressInput
            value={line1}
            onChange={setLine1}
            onPick={(s) => { setLine1(s.name); setPostalCode(s.postcode); setCity(s.city); }}
            aria-invalid={fields.line1 ? true : undefined}
          />
          {fields.line1 && <em className="ap-field__error">{fields.line1}</em>}
        </label>
        {field('line2', 'Complément (optionnel)', line2, setLine2, { autoComplete: 'address-line2' })}
        {field('postalCode', 'Code postal', postalCode, setPostalCode, { inputMode: 'numeric', autoComplete: 'postal-code' })}
        {field('city', 'Ville', city, setCity, { autoComplete: 'address-level2' })}
        {field('phone', 'Téléphone', phone, setPhone, { type: 'tel', autoComplete: 'tel' })}
      </div>
      <p className="ap-hint">
        {quoting ? 'Mobile obligatoire : le transporteur envoie les avis de passage par SMS.' : 'Mobile de préférence, pour les avis de passage.'}
      </p>
      {relay && <RelayPointPicker commandeId={c.id} postalCode={postalCode} city={city} value={point} onChange={setPoint} />}
      {error && <p className="ap-error">{error}</p>}
      <button className="ap-btn ap-btn--primary ap-btn--block" disabled={busy || (relay && !point)}>
        {busy ? 'Enregistrement…' : "Enregistrer l'adresse"}
      </button>
    </form>
  );
}

function Label({ c, role, quoting }: { c: CommandeDto; role: CommandeRole; quoting: boolean }) {
  const stage = parcelStage(c);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!quoting && stage === 'AWAITING_LABELS') {
    return <p className="ap-box">Les deux adresses sont enregistrées. Vos bordereaux d&apos;expédition arrivent par e-mail.</p>;
  }
  if (!quoting && stage === 'LABELS_ISSUED') {
    return <p className="ap-box">Votre bordereau d&apos;expédition vous a été envoyé par e-mail.</p>;
  }
  if (!(quoting && c.delivery === 'PARCEL')) return null;
  const myLeg: ShipmentLeg = role === 'CLIENT' ? 'OUTBOUND' : 'RETURN';
  const mine = c.shipments.find((s) => s.leg === myLeg);
  const relevant =
    mine !== undefined &&
    mine.status !== 'CANCELLED' &&
    (myLeg === 'OUTBOUND'
      ? stage === 'AWAITING_LABELS' || stage === 'LABELS_ISSUED' || c.outboundTrackingNumber !== null || mine.labelReady
      : mine.status !== 'PENDING');
  if (!mine || !relevant) return null;
  if (mine.status === 'FAILED') return <p className="ap-box">Bordereau indisponible pour le moment. Notre équipe s&apos;en occupe et vous prévient.</p>;
  if (!mine.labelReady) return <p className="ap-box">Votre bordereau d&apos;expédition est en cours de préparation.</p>;

  async function open() {
    setBusy(true);
    setError(null);
    // Open the tab now (a browser blocks a window opened after an await), then point it at the label.
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    try {
      const { url: raw } = await api.get<{ url: string }>(`/commandes/${c.id}/label?leg=${myLeg}`);
      const url = safeHref(raw);
      if (!url) throw new Error('label');
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch (e) {
      tab?.close();
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ap-box ap-stack is-you">
      <h2>Bordereau d&apos;expédition</h2>
      <button type="button" className="ap-btn ap-btn--secondary ap-btn--block" onClick={() => void open()} disabled={busy}>
        {busy ? 'Ouverture…' : myLeg === 'RETURN' ? 'Télécharger le bordereau retour' : "Télécharger le bordereau d'expédition"}
      </button>
      {error && <p className="ap-error">{error}</p>}
      <p className="ap-hint ap-center-text">Le bordereau d&apos;expédition a également été envoyé par e-mail.</p>
    </section>
  );
}

function Tracking({ c }: { c: CommandeDto }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const isParcel = c.delivery === 'PARCEL';
  const myLeg: ShipmentLeg = c.viewerRole === 'CLIENT' ? 'OUTBOUND' : 'RETURN';
  const tracking = myLeg === 'OUTBOUND' ? c.outboundTrackingNumber : c.returnTrackingNumber;
  const sent = c.stepEvents.filter((e) => e.step === 'PARCEL_SENT').slice(-1)[0] ?? null;
  const ship = c.shipments.find((s) => s.leg === myLeg);
  const mode = c.delivery === 'HOME' ? 'Intervention à domicile' : c.delivery === 'WORKSHOP' ? "Dépôt à l'atelier" : ship?.carrierLabel ?? 'Envoi par colis';

  return (
    <section className="ap-box ap-track">
      <h2>Livraison</h2>
      <dl className="ap-kv">
        <div>
          <dt>Mode</dt>
          <dd>{mode}</dd>
        </div>
        {legRows(c.shippingLegs ?? null).map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
        {isParcel && sent && (
          <div>
            <dt>Colis envoyé le</dt>
            <dd>{dateFmt(sent.at)}</dd>
          </div>
        )}
        {isParcel && tracking && (
          <div>
            <dt>N° de suivi</dt>
            <dd>
              <code>{tracking}</code>{' '}
              <button
                type="button"
                className="ap-link"
                onClick={async () => {
                  await navigator.clipboard?.writeText(tracking).catch(() => undefined);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? 'Copié' : 'Copier'}
              </button>
            </dd>
          </div>
        )}
      </dl>
      {isParcel && ship && ship.events.length > 0 && (
        <div className="ap-track__events">
          <p>
            <strong>{ship.events[0]!.label}</strong>
          </p>
          {ship.trackingUrl && (
            <a href={safeHref(ship.trackingUrl)} target="_blank" rel="noreferrer" className="ap-link">
              Suivre le colis
            </a>
          )}
          {ship.events.length > 1 && (
            <button type="button" className="ap-link ap-link--muted" onClick={() => setOpen((v) => !v)}>
              {open ? 'Masquer l’historique' : `Voir l’historique (${ship.events.length - 1})`}
            </button>
          )}
          {open && (
            <ul>
              {ship.events.slice(1).map((e) => (
                <li key={`${e.status}-${e.occurredAt}`}>
                  {e.label} · {dateFmt(e.occurredAt)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export function CommandeDelivery({ c, role, quoting, onChange }: { c: CommandeDto; role: CommandeRole; quoting: boolean; onChange: () => void }) {
  const stage = parcelStage(c);
  return (
    <>
      <CounterpartAddress c={c} />
      {stage === 'AWAITING_YOUR_ADDRESS' && <ShippingAddress c={c} quoting={quoting} onSaved={onChange} />}
      {stage === 'AWAITING_OTHER_ADDRESS' && (
        <p className="ap-box">Adresse enregistrée. En attente de l&apos;adresse {role === 'CLIENT' ? 'du réparateur' : 'du client'}.</p>
      )}
      <Label c={c} role={role} quoting={quoting} />
      <Tracking c={c} />
    </>
  );
}
