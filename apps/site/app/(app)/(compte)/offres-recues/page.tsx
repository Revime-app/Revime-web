'use client';

import Link from 'next/link';
import { useState } from 'react';
import { delayLabel, type DemandeListItem, type ReceivedOfferListItem } from '@revime/shared';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { Loader, ago, euroFmt, initials } from '../../../../components/app/ui';
import { Huge } from '../../../../components/app/huge';
import { Thumb } from '../../../../components/home/SignedInHome';

const SORTS = [
  { key: 'recent', label: 'Les plus récentes' },
  { key: 'prix', label: 'Prix' },
  { key: 'delai', label: 'Délai' },
] as const;
type SortKey = (typeof SORTS)[number]['key'];

/**
 * The app's « Mes offres reçues », grouped by demande as in the validated mockup: each demande
 * shows its offers side by side, with the cheapest and the fastest marked, and opens the full
 * comparison (where the offer is chosen and paid) - the same screen as in the app.
 */
export default function OffresRecuesPage() {
  const me = useRequireSession();
  const offers = useApi<ReceivedOfferListItem[]>(me ? '/offers/received' : null, { refreshMs: 30_000 });
  const mine = useApi<DemandeListItem[]>(me ? '/demandes/mine' : null, { refreshMs: 30_000 });
  const [sort, setSort] = useState<SortKey>('recent');
  if (!me) return <Loader />;

  const byDemande = new Map<string, ReceivedOfferListItem[]>();
  for (const o of offers.data ?? []) byDemande.set(o.demandeId, [...(byDemande.get(o.demandeId) ?? []), o]);
  const demandes = mine.data ?? [];
  const waiting = demandes.filter((d) => d.status === 'OPEN' && d.offerCount === 0);
  const groups = [...byDemande.entries()];
  const order = (list: ReceivedOfferListItem[]) =>
    [...list].sort((a, b) =>
      sort === 'prix' ? a.priceCents - b.priceCents : sort === 'delai' ? a.delayHours - b.delayHours : b.createdAt.localeCompare(a.createdAt),
    );

  return (
    <div className="v3 v3-flat v3-in v3-acc">
      <section className="ptitle" style={{ paddingTop: 4 }}>
        <div>
          <h1>Mes offres reçues</h1>
          <p>Comparez et choisissez. L’argent reste bloqué par REVIME jusqu’à ce que vous validiez la réparation.</p>
        </div>
      </section>
      {(offers.loading || mine.loading) && <Loader />}
      {offers.error && <p className="ap-error">{offers.error}</p>}
      {offers.data && groups.length === 0 && waiting.length === 0 && (
        <div className="empty">
          <span className="sq" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Invoice01" size={26} /></span>
          <div style={{ flex: 1 }}>
            <h3>Aucune offre pour l’instant</h3>
            <p className="grey" style={{ marginTop: 4 }}>Publiez une demande : les réparateurs de votre zone vous enverront leurs offres ici et dans l’appli.</p>
          </div>
          <Link href="/publier" className="btn btn-red btn-sm">Publier une demande</Link>
        </div>
      )}
      {groups.length > 0 && (
        <div className="row" style={{ gap: 6, marginBottom: 14 }}>
          <span className="muted" style={{ fontSize: 14 }}>Trier :</span>
          {SORTS.map((s) => (
            <button key={s.key} type="button" className={sort === s.key ? 'chip on' : 'chip'} style={{ padding: '7px 12px', fontSize: 13, cursor: 'pointer' }} onClick={() => setSort(s.key)}>
              {s.label}
            </button>
          ))}
        </div>
      )}
      {groups.map(([demandeId, list]) => {
        const d = demandes.find((x) => x.id === demandeId);
        const cheapest = Math.min(...list.map((o) => o.priceCents));
        const fastest = Math.min(...list.map((o) => o.delayHours));
        return (
          <section key={demandeId} className="card dem v3-rv">
            <div className="dem-h">
              {d && <Thumb d={d} size={64} />}
              <div>
                <span className="pill pill-red" style={{ fontSize: 12, padding: '4px 10px' }}>
                  {list.length} offre{list.length > 1 ? 's' : ''}
                </span>
                <h2 style={{ fontSize: 22, marginTop: 6 }}>{list[0]!.demandeTitle}</h2>
                <p className="who" style={{ color: '#bd0e26', marginTop: 4 }}>
                  <Huge name="InformationCircle" size={16} />
                  <span>Vous : {list.length > 1 ? `choisissez une des ${list.length} offres.` : 'regardez l’offre reçue.'}</span>
                </p>
              </div>
              <Link href={`/mes-demandes/${demandeId}`} className="btn btn-red btn-sm" style={{ marginLeft: 'auto' }}>
                Comparer et choisir
              </Link>
            </div>
            <div className="ofg v3-stagger">
              {order(list).map((o) => {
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
                    <div>
                      <div className="kv"><span>Délai</span><strong>{delayLabel(o.delayHours)}</strong></div>
                    </div>
                    <div className="acts">
                      <Link href={`/mes-demandes/${demandeId}`} className={tags.length ? 'btn btn-red btn-sm' : 'btn btn-navy btn-sm'}>
                        Voir et choisir
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="safe" style={{ margin: '16px 0 0' }}>
              <Huge name="Shield01" size={16} />
              <span>Les frais de service sont affichés avant de payer.</span>
            </p>
          </section>
        );
      })}
      {waiting.map((d) => (
        <section key={d.id} className="card dem v3-rv">
          <div className="dem-h">
            <Thumb d={d} size={64} />
            <div>
              <span className="pill" style={{ fontSize: 12, padding: '4px 10px', border: '1px solid #e6e7eb' }}>En attente d’offres</span>
              <h2 style={{ fontSize: 22, marginTop: 6 }}>{d.title}</h2>
              <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Publiée {ago(d.createdAt)} · {d.locationLabel}</p>
            </div>
          </div>
          <div className="wait">
            <span className="radar"><Huge name="Notification03" size={24} /></span>
            <div>
              <strong>{d.quoteRequest ? 'Le réparateur prépare son devis' : 'Les réparateurs de votre zone regardent votre demande'}</strong>
              <p className="grey" style={{ fontSize: 14, marginTop: 4 }}>Vous serez prévenu dès la première offre. Pour en recevoir plus vite :</p>
              <ul>
                <li>ajoutez une photo de la panne</li>
                <li>acceptez aussi l’envoi par colis</li>
                <li>précisez la marque et le modèle</li>
              </ul>
              <Link href={`/mes-demandes/${d.id}`} className="btn btn-line btn-sm" style={{ marginTop: 10 }}>Voir la demande</Link>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
