'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BROWSE_PAGE_SIZE, type FeedItem, type PublicDemandeView } from '@revime/shared';
import { useSearchParams } from 'next/navigation';
import { FeedRow } from '../../../components/home/ProParts';
import { useApi } from '../../../lib/client/use-api';
import { useSession } from '../../../lib/client/session';
import { FilterBar, SearchTabs, useBrowseFilters } from '../../../components/app/Browse';
import { DemandeTile } from '../../../components/app/cards';
import { CategoryIcon, iconForLabel } from '../../../components/app/categories';
import { IconClose, IconPin } from '../../../components/app/icons';
import { Loader, ago, euroFmt } from '../../../components/app/ui';

function DemandeSheet({ d, onClose }: { d: PublicDemandeView; onClose: () => void }) {
  const { status, me } = useSession();
  const signedIn = status === 'in';
  const pro = me?.profile.activeMode === 'REPAIRER';
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="ap-sheet" role="dialog" aria-modal="true" aria-labelledby="dm-title" onClick={onClose}>
      <div className="ap-sheet__panel" onClick={(e) => e.stopPropagation()}>
        <button className="ap-sheet__close" aria-label="Fermer" onClick={onClose}>
          <IconClose size={18} />
        </button>
        <div className="ap-sheet__media">
          {d.photos.length > 0 ? (
            d.photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p} src={p} alt="" />
            ))
          ) : (
            <span className="ap-tile__icon">
              <CategoryIcon path={iconForLabel(d.category.labelFr)} size={40} />
            </span>
          )}
        </div>
        <p className="ap-tile__cat">{d.category.labelFr}</p>
        <h2 id="dm-title">{d.title}</h2>
        <p className="ap-tile__meta">
          <IconPin size={14} /> {d.locationLabel} · publiée {ago(d.createdAt)}
        </p>
        <p className="ap-sheet__desc">{d.description}</p>
        <p className="ap-sheet__budget">
          {d.budgetCents !== null ? `Budget du client : ${euroFmt(d.budgetCents)}` : 'Le client attend vos offres.'}
        </p>
        {pro ? (
          <Link href={`/demandes/${d.id}/offre`} className="ap-btn ap-btn--pro ap-btn--block ap-btn--lg">
            Faire une offre
          </Link>
        ) : (
          <>
            <Link href={signedIn ? `/demandes/${d.id}/offre` : `/connexion?suite=${encodeURIComponent(`/demandes/${d.id}/offre`)}`} className="ap-btn ap-btn--pro ap-btn--block">
              Je suis réparateur : faire une offre
            </Link>
            <Link href="/publier" className="ap-btn ap-btn--secondary ap-btn--block">
              J’ai la même panne : publier ma demande
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Réparateur mode: the app's « Demandes » feed (GET /demandes/feed, same source and filters as
 * apps/mobile): his distance, whether he already offered, « Pour moi » (his specialities), and
 * the three sorts. Validated mockup of 30/11/2026.
 */
const FEED_SORTS = [
  { value: '', label: 'Par défaut' },
  { value: 'recentes', label: 'Les plus récentes' },
  { value: 'prix', label: 'Prix' },
  { value: 'distance', label: 'Les plus proches' },
] as const;

function ProFeed() {
  const f = useBrowseFilters();
  const params = useSearchParams();
  const matching = params.get('matching') === '1';
  const sort = params.get('tri') ?? '';
  const qs = new URLSearchParams();
  if (f.q) qs.set('q', f.q);
  if (f.categoryId) qs.set('categoryId', f.categoryId);
  if (sort) qs.set('sort', sort);
  if (matching) qs.set('matching', '1');
  const waitingCategory = Boolean(f.categorySlug) && !f.categoryId && f.roots.length === 0;
  const feed = useApi<FeedItem[]>(waitingCategory ? null : `/demandes/feed${qs.toString() ? `?${qs}` : ''}`, { refreshMs: 60_000 });
  const list = feed.data ?? [];
  const fresh = list.filter((d) => Date.now() - new Date(d.createdAt).getTime() < 24 * 3_600_000).length;
  return (
    <div className="ap-page">
      <div className="ap-browse-head">
        <h1>Demandes près de chez moi</h1>
      </div>
      <p className="ap-muted" style={{ marginTop: -8, marginBottom: 14 }}>Les demandes publiques de votre zone. Faites une offre en 1 minute.</p>
      <FilterBar f={f} placeholder="Objet ou panne">
        <div className="ap-filters__row">
          <button type="button" className={matching ? 'v3-chipbtn is-on' : 'v3-chipbtn'} aria-pressed={matching} onClick={() => f.set({ matching: matching ? null : '1' })}>
            Pour moi (mes spécialités)
          </button>
          <label className="ap-inline">
            <span>Trier</span>
            <select value={sort} onChange={(e) => f.set({ tri: e.target.value || null })}>
              {FEED_SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </FilterBar>
      {feed.loading && <Loader />}
      {feed.error && <p className="ap-error">{feed.error}</p>}
      {!feed.loading && !feed.error && (
        <p className="ap-count">
          {list.length} demande{list.length > 1 ? 's' : ''}
          {matching ? ' dans vos spécialités' : ''}
          {fresh > 0 ? ` · ${fresh} nouvelle${fresh > 1 ? 's' : ''} depuis hier` : ''}
        </p>
      )}
      {!feed.loading && !feed.error && list.length === 0 && (
        <div className="ap-empty">
          <strong>Aucune demande ne correspond pour l’instant.</strong>
          <span>{matching ? 'Essayez sans le filtre « Pour moi », ou ajoutez des spécialités à votre profil.' : 'Revenez un peu plus tard : les demandes arrivent tout au long de la journée.'}</span>
          <Link href="/profil-pro#categories" className="ap-btn ap-btn--secondary">Mes spécialités</Link>
        </div>
      )}
      <div className="v3 v3-flat v3-in v3-acc v3-promode">
        <div className="feedl v3-stagger">
          {list.map((d) => <FeedRow key={d.id} f={d} />)}
        </div>
      </div>
    </div>
  );
}

export function DemandeBrowse() {
  const { me } = useSession();
  if (me?.profile.activeMode === 'REPAIRER') return <ProFeed />;
  return <ClientBrowse />;
}

function ClientBrowse() {
  const f = useBrowseFilters();
  const { status } = useSession();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<PublicDemandeView[]>([]);
  const [open, setOpen] = useState<PublicDemandeView | null>(null);
  const qs = new URLSearchParams();
  if (f.q) qs.set('q', f.q);
  if (f.categoryId) qs.set('categoryId', f.categoryId);
  if (page > 1) qs.set('page', String(page));
  const waitingCategory = Boolean(f.categorySlug) && !f.categoryId && f.roots.length === 0;
  const res = useApi<PublicDemandeView[]>(waitingCategory ? null : `/demandes/browse${qs.toString() ? `?${qs}` : ''}`);

  useEffect(() => setPage(1), [f.q, f.categoryId]);
  useEffect(() => {
    if (!res.data) return;
    setItems((prev) => (page === 1 ? res.data! : [...prev, ...res.data!.filter((d) => !prev.some((p) => p.id === d.id))]));
  }, [res.data, page]);

  return (
    <div className="ap-page">
      <div className="ap-browse-head">
        <h1>{status === 'in' ? 'Recherche' : 'Demandes en cours'}</h1>
        <SearchTabs />
      </div>
      <FilterBar f={f} placeholder="Objet ou panne" />
      {res.loading && page === 1 && <Loader />}
      {res.error && <p className="ap-error">{res.error}</p>}
      {!(res.loading && page === 1) && !res.error && items.length === 0 && (
        <div className="ap-empty">
          <strong>Aucune demande ne correspond.</strong>
          <span>Essayez une autre catégorie, ou publiez la vôtre.</span>
          <Link href="/publier" className="ap-btn ap-btn--primary">
            Publier une demande
          </Link>
        </div>
      )}
      <div className="ap-grid ap-grid--tiles">
        {items.map((d) => (
          <DemandeTile key={d.id} d={d} onOpen={() => setOpen(d)} />
        ))}
      </div>
      {res.data && res.data.length >= BROWSE_PAGE_SIZE && (
        <button className="ap-btn ap-btn--secondary ap-loadmore" onClick={() => setPage((p) => p + 1)} disabled={res.loading}>
          {res.loading ? 'Chargement…' : 'Voir plus de demandes'}
        </button>
      )}
      {open && <DemandeSheet d={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
