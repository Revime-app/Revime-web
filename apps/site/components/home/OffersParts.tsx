'use client';

import Link from 'next/link';
import { VERIFIED_BADGE_LABEL, delayLabel, type OfferDto, type ReceivedOfferListItem } from '@revime/shared';
import { ago, euroFmt, initials } from '../app/ui';
import { Huge } from '../app/huge';

export type OfferSort = 'recent' | 'prix' | 'delai';
export const OFFER_SORTS: { key: OfferSort; label: string }[] = [
  { key: 'recent', label: 'Les plus récentes' },
  { key: 'prix', label: 'Prix' },
  { key: 'delai', label: 'Délai' },
];

export function sortOffers(list: ReceivedOfferListItem[], sort: OfferSort) {
  return [...list].sort((a, b) =>
    sort === 'prix' ? a.priceCents - b.priceCents : sort === 'delai' ? a.delayHours - b.delayHours : b.createdAt.localeCompare(a.createdAt),
  );
}

/** The offers of one demande, side by side, with the cheapest and the fastest marked. */
export function OfferGrid({
  list,
  demandeId,
  sort,
  details,
}: {
  list: ReceivedOfferListItem[];
  demandeId: string;
  sort: OfferSort;
  /** The full offers (`GET /demandes/:id/offers`): warranty, parts, where, the repairer's word. */
  details?: OfferDto[];
}) {
  const cheapest = Math.min(...list.map((o) => o.priceCents));
  const fastest = Math.min(...list.map((o) => o.delayHours));
  return (
    <div className="ofg v3-stagger">
      {sortOffers(list, sort).map((o) => {
        const tags = [list.length > 1 && o.priceCents === cheapest && 'Le moins cher', list.length > 1 && o.delayHours === fastest && 'Le plus rapide'].filter(Boolean) as string[];
        return (
          <article key={o.id} className={tags.length ? 'oc best' : 'oc'}>
            <div className="tags">
              {tags.map((t, i) => (
                <span key={t} className={i === 0 ? 'pill pill-red' : 'pill pill-navy'} style={{ fontSize: 12, padding: '4px 10px' }}>{t}</span>
              ))}
            </div>
            <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
              <span className="av v3-avini" style={{ width: 50, height: 50 }}>{initials(o.repairerName)}</span>
              <div>
                <strong>{o.repairerName}</strong>
                <p className="grey" style={{ fontSize: 14 }}>Offre reçue {ago(o.createdAt)}</p>
              </div>
            </div>
            <span className="price">{euroFmt(o.priceCents)}</span>
            {(() => {
              const full = details?.find((x) => x.id === o.id);
              return (
                <div>
                  {full?.verifiedBadge && <p className="grey" style={{ fontSize: 13, marginBottom: 6 }}>✓ {VERIFIED_BADGE_LABEL[full.verifiedBadge]}</p>}
                  <div className="kv"><span>Délai</span><strong>{delayLabel(o.delayHours)}</strong></div>
                  {full && (
                    <>
                      <div className="kv"><span>Garantie</span><strong>{full.warrantyLabel}</strong></div>
                      <div className="kv"><span>Pièces</span><strong>{full.partsLabel}</strong></div>
                      <div className="kv">
                        <span>Où</span>
                        <strong>{full.travel === 'HOME' ? 'Il se déplace' : 'En atelier'}{full.acceptsParcel ? ' · colis possible' : ''}</strong>
                      </div>
                      {full.comment && <p style={{ fontSize: 14, marginTop: 8 }}>« {full.comment} »</p>}
                    </>
                  )}
                </div>
              );
            })()}
            <div className="acts">
              <Link href={`/mes-demandes/${demandeId}/paiement?offre=${o.id}`} className={tags.length ? 'btn btn-red btn-sm' : 'btn btn-navy btn-sm'}>
                Choisir cette offre
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function SortChips({ sort, onChange }: { sort: OfferSort; onChange: (s: OfferSort) => void }) {
  return (
    <div className="sortb">
      <span className="muted" style={{ fontSize: 14, alignSelf: 'center' }}>Trier :</span>
      {OFFER_SORTS.map((s) => (
        <button key={s.key} type="button" className={sort === s.key ? 'chip on' : 'chip'} style={{ padding: '7px 12px', fontSize: 13, cursor: 'pointer' }} onClick={() => onChange(s.key)}>
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function SafeNote() {
  return (
    <p className="safe" style={{ margin: '16px 0 0' }}>
      <Huge name="Shield01" size={16} />
      <span>Les frais de service sont affichés avant de payer. Votre argent est bloqué par REVIME jusqu’à ce que vous validiez la réparation.</span>
    </p>
  );
}
