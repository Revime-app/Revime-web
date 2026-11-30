'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import type { DemandeListItem, OfferDto, ReceivedOfferListItem } from '@revime/shared';
import { useRequireSession } from '../../../../../lib/client/session';
import { useApi } from '../../../../../lib/client/use-api';
import { Loader } from '../../../../../components/app/ui';
import { Huge } from '../../../../../components/app/huge';
import { Thumb } from '../../../../../components/home/SignedInHome';
import { OfferGrid, SafeNote, SortChips, type OfferSort } from '../../../../../components/home/OffersParts';

/** The offers of one demande, opened from « Mes offres reçues » (validated 30/11/2026). */
export default function OffresDemandePage() {
  const me = useRequireSession();
  const { id } = useParams<{ id: string }>();
  const offers = useApi<ReceivedOfferListItem[]>(me ? '/offers/received' : null, { refreshMs: 30_000 });
  const mine = useApi<DemandeListItem[]>(me ? '/demandes/mine' : null, { refreshMs: 30_000 });
  const full = useApi<OfferDto[]>(me ? `/demandes/${id}/offers` : null, { refreshMs: 30_000 });
  const [sort, setSort] = useState<OfferSort>('recent');
  if (!me) return <Loader />;
  const d = mine.data?.find((x) => x.id === id);
  const list = (offers.data ?? []).filter((o) => o.demandeId === id);
  const title = d?.title ?? list[0]?.demandeTitle ?? 'Ma demande';

  return (
    <div className="v3 v3-flat v3-in v3-acc">
      <Link href="/offres-recues" className="backl"><Huge name="ArrowLeft01" size={18} />Mes offres reçues</Link>
      {(offers.loading || mine.loading) && <Loader />}
      {!offers.loading && !mine.loading && !d && list.length === 0 && (
        <section className="card dem">
          <p className="ap-error">Demande introuvable. Elle a peut-être été supprimée, ou elle n’est pas à vous.</p>
          <Link href="/offres-recues" className="btn btn-navy btn-sm" style={{ marginTop: 12 }}>Mes offres reçues</Link>
        </section>
      )}
      {!offers.loading && !mine.loading && (d || list.length > 0) && (
        <section className="card dem">
          <div className="dem-h">
            {d && <Thumb d={d} size={64} />}
            <div>
              <span className="pill pill-red" style={{ fontSize: 12, padding: '4px 10px' }}>
                {list.length} offre{list.length > 1 ? 's' : ''}
              </span>
              <h1 style={{ fontSize: 26, marginTop: 6 }}>{title}</h1>
              {list.length > 0 && (
                <p className="who" style={{ color: '#bd0e26', marginTop: 4 }}>
                  <Huge name="InformationCircle" size={16} />
                  <span>Vous : {list.length > 1 ? `choisissez une des ${list.length} offres.` : 'regardez l’offre reçue.'}</span>
                </p>
              )}
            </div>
            {list.length > 1 && <SortChips sort={sort} onChange={setSort} />}
          </div>
          {list.length === 0 ? (
            <p className="grey" style={{ marginTop: 16 }}>Aucune offre en attente sur cette demande pour l’instant.</p>
          ) : (
            <OfferGrid list={list} demandeId={id} sort={sort} details={full.data ?? undefined} />
          )}
          <SafeNote />
        </section>
      )}
      <p style={{ marginTop: 12 }}>
        <Link href={`/mes-demandes/${id}`} style={{ fontWeight: 700, color: '#4b5161', fontSize: 14 }}>
          Voir le détail de ma demande, la modifier ou l’annuler
        </Link>
      </p>
    </div>
  );
}
