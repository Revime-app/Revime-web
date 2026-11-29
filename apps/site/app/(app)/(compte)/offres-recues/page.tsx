'use client';

import Link from 'next/link';
import type { DemandeListItem, ReceivedOfferListItem } from '@revime/shared';
import { useRequireSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { Loader, ago, euroFmt, initials } from '../../../../components/app/ui';
import { Huge } from '../../../../components/app/huge';
import { Thumb } from '../../../../components/home/SignedInHome';

/**
 * The app's « Mes offres reçues », as validated on 30/11/2026: every demande that is not paid yet,
 * one line each. A click opens its offers (/offres-recues/[id]). Once paid, a demande moves to
 * « Mes réparations ».
 */
export default function OffresRecuesPage() {
  const me = useRequireSession();
  const offers = useApi<ReceivedOfferListItem[]>(me ? '/offers/received' : null, { refreshMs: 30_000 });
  const mine = useApi<DemandeListItem[]>(me ? '/demandes/mine' : null, { refreshMs: 30_000 });
  if (!me) return <Loader />;

  const byDemande = new Map<string, ReceivedOfferListItem[]>();
  for (const o of offers.data ?? []) byDemande.set(o.demandeId, [...(byDemande.get(o.demandeId) ?? []), o]);
  const demandes = mine.data ?? [];
  const toPay = demandes.filter((d) => d.commande?.status === 'PENDING_PAYMENT');
  const open = demandes.filter((d) => d.status === 'OPEN' && !d.commande);
  const compare = open.filter((d) => d.offerCount > 0);
  const waiting = open.filter((d) => d.offerCount === 0);
  const loading = offers.loading || mine.loading;
  const empty = !loading && toPay.length + compare.length + waiting.length === 0;

  return (
    <div className="v3 v3-flat v3-in v3-acc">
      <section className="ptitle" style={{ paddingTop: 4 }}>
        <div>
          <h1>Mes offres reçues</h1>
          <p>Vos demandes tant qu’elles ne sont pas payées. Cliquez sur une demande pour comparer ses offres.</p>
        </div>
      </section>
      {loading && <Loader />}
      {(offers.error || mine.error) && <p className="ap-error">{offers.error ?? mine.error}</p>}
      {empty && (
        <div className="empty">
          <span className="sq" style={{ width: 56, height: 56, borderRadius: 18 }}><Huge name="Invoice01" size={26} /></span>
          <div style={{ flex: 1 }}>
            <h3>Aucune offre en attente</h3>
            <p className="grey" style={{ marginTop: 4 }}>Publiez une demande : les réparateurs de votre zone vous enverront leurs offres ici et dans l’appli. Vos réparations payées sont dans Mes réparations.</p>
          </div>
          <Link href="/publier" className="btn btn-red btn-sm">Publier une demande</Link>
        </div>
      )}
      <div className="olist">
        {toPay.length > 0 && (
          <>
            <p className="grp" style={{ marginTop: 0 }}><span className="bdg">{toPay.length}</span>Offre choisie, à payer</p>
            <div className="olist v3-stagger">
              {toPay.map((d) => (
                <Link key={d.id} href={`/mes-demandes/${d.id}`} className="orow card lift new">
                  <Thumb d={d} size={72} />
                  <div>
                    <span className="pill pill-red" style={{ fontSize: 12, padding: '4px 10px' }}>Paiement en attente</span>
                    <h3 style={{ marginTop: 6, fontSize: 18 }}>{d.title}</h3>
                    <p className="who" style={{ color: '#bd0e26', marginTop: 4 }}>
                      <Huge name="InformationCircle" size={16} />
                      <span>Vous : payez l’offre choisie pour lancer la réparation.</span>
                    </p>
                  </div>
                  <div className="rng"><strong>À payer</strong>{d.categoryLabelFr}</div>
                  <span className="btn btn-red btn-sm chev">Payer</span>
                </Link>
              ))}
            </div>
          </>
        )}
        {compare.length > 0 && (
          <>
            <p className="grp" style={{ marginTop: toPay.length ? 18 : 0 }}>Offres à comparer</p>
            <div className="olist v3-stagger">
              {compare.map((d) => {
                const list = byDemande.get(d.id) ?? [];
                const prices = list.map((o) => o.priceCents);
                const latest = list.map((o) => o.createdAt).sort().at(-1);
                const fresh = latest ? Date.now() - new Date(latest).getTime() < 24 * 3_600_000 : false;
                return (
                  <Link key={d.id} href={`/offres-recues/${d.id}`} className={fresh ? 'orow card lift new' : 'orow card lift'}>
                    <Thumb d={d} size={72} />
                    <div>
                      <span className={fresh ? 'pill pill-red' : 'pill pill-navy'} style={{ fontSize: 12, padding: '4px 10px' }}>
                        {d.offerCount} offre{d.offerCount > 1 ? 's' : ''}
                        {fresh ? ' · nouveau' : ''}
                      </span>
                      <h3 style={{ marginTop: 6, fontSize: 18 }}>{d.title}</h3>
                      <p className="who" style={{ color: '#bd0e26', marginTop: 4 }}>
                        <Huge name="InformationCircle" size={16} />
                        <span>Vous : {d.offerCount > 1 ? `choisissez une des ${d.offerCount} offres.` : 'regardez l’offre reçue.'}</span>
                      </p>
                      {latest && <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>Dernière offre {ago(latest)}</p>}
                    </div>
                    <div className="rng">
                      <div className="avs" style={{ justifyContent: 'flex-end', marginBottom: 6 }}>
                        {list.slice(0, 3).map((o) => (
                          <span key={o.id} className="v3-avmini">{initials(o.repairerName)}</span>
                        ))}
                      </div>
                      {prices.length > 0 && (
                        <strong>{prices.length > 1 ? `de ${euroFmt(Math.min(...prices))} à ${euroFmt(Math.max(...prices))}` : euroFmt(prices[0]!)}</strong>
                      )}
                      {d.offerCount} réparateur{d.offerCount > 1 ? 's' : ''}
                    </div>
                    <span className="chev" style={{ color: '#9aa0ab' }}><Huge name="ArrowRight01" size={22} /></span>
                  </Link>
                );
              })}
            </div>
          </>
        )}
        {waiting.length > 0 && (
          <>
            <p className="grp" style={{ marginTop: 18 }}>En attente d’offres</p>
            <div className="olist v3-stagger">
              {waiting.map((d) => (
                <Link key={d.id} href={`/mes-demandes/${d.id}`} className="orow card lift">
                  <Thumb d={d} size={72} />
                  <div>
                    <span className="pill" style={{ fontSize: 12, padding: '4px 10px', border: '1px solid #e6e7eb' }}>En attente d’offres</span>
                    <h3 style={{ marginTop: 6, fontSize: 18 }}>{d.title}</h3>
                    <p className="grey" style={{ fontSize: 14, marginTop: 4 }}>
                      {d.quoteRequest ? 'Le réparateur prépare son devis.' : 'Les réparateurs de votre zone regardent votre demande.'} Publiée {ago(d.createdAt)}.
                    </p>
                  </div>
                  <div className="rng"><span className="radar" style={{ width: 44, height: 44, marginLeft: 'auto' }}><Huge name="Notification03" size={20} /></span></div>
                  <span className="chev" style={{ color: '#9aa0ab' }}><Huge name="ArrowRight01" size={22} /></span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
