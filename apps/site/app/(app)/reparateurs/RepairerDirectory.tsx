'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { VERIFIED_BADGE_LABEL, type DirectoryCardDto } from '@revime/shared';
import { useApi } from '../../../lib/client/use-api';
import { useSession } from '../../../lib/client/session';
import { FilterBar, SearchTabs, useBrowseFilters } from '../../../components/app/Browse';
import { Loader, initials } from '../../../components/app/ui';
import { Crumb, EndCta, Ic, StarsRow } from '../../../components/v3/ui';
import { safeHref, cssUrl } from '../../../lib/safe-url';

const SORTS = [
  { value: 'note', label: 'Les mieux notés' },
  { value: 'distance', label: 'Les plus proches' },
  { value: 'az', label: 'De A à Z' },
] as const;

// Sans photo : une illustration neutre plutôt qu'une photo de démo qui laisse croire à un vrai atelier.
const NO_PHOTO = '/reparateur-sans-photo.svg';

/** One réparateur, as in the validated mockup: face first, trust, where, then two clear actions. */
function RepCard({ r, i }: { r: DirectoryCardDto; i: number }) {
  const cover = r.avatarUrl ?? NO_PHOTO;
  return (
    <article className="rc card lift">
      <div className="rc-ph zoom">
        <div className="ph" style={{ backgroundImage: cssUrl(cover) }} />
        {r.distanceKm !== null && (
          <span className="pill pill-white rc-dispo">
            <Ic n="Location01" s={13} />
            {r.distanceKm.toString().replace('.', ',')} km
          </span>
        )}
        {!r.avatarUrl && (
          <span className="rc-avi">
            <span className="av av-ini" style={{ width: 52, height: 52 }}>{initials(r.displayName)}</span>
          </span>
        )}
      </div>
      <div className="rc-body">
        <div className="rc-top">
          <div>
            <div className="row" style={{ gap: 8 }}>
              <h3>{r.displayName}</h3>
              {r.verifiedBadge && (
                <span className="pill pill-navy">
                  <Ic n="CheckmarkBadge01" s={14} />
                  {VERIFIED_BADGE_LABEL[r.verifiedBadge]}
                </span>
              )}
            </div>
            <p className="grey" style={{ marginTop: 4 }}>
              <Ic n="Location01" s={14} /> {r.serviceAreaLabel ?? 'Zone non précisée'}
            </p>
          </div>
          <div className="rc-note">
            {r.rating !== null ? (
              <>
                <StarsRow n={1} s={16} />
                <strong>{r.rating.toFixed(1).replace('.', ',')}</strong>
                <span className="muted">({r.reviewCount} avis)</span>
              </>
            ) : (
              <span className="muted">Nouveau sur REVIME</span>
            )}
          </div>
        </div>
        <div className="row rc-cta">
          <Link href={`/reparateurs/${r.userId}`} className="btn btn-line btn-sm">Voir le profil</Link>
          <Link href={`/publier?reparateur=${r.userId}`} className="btn btn-red btn-sm">Demander un devis</Link>
        </div>
      </div>
    </article>
  );
}

export function RepairerDirectory() {
  const f = useBrowseFilters();
  const { status } = useSession();
  const params = useSearchParams();
  const near = /^\d{5}$/.exec(params.get('cp') ?? '')?.[0];
  const sort = params.get('tri') ?? 'note';
  const [q, setQ] = useState(f.q);
  const [cp, setCp] = useState(near ?? '');
  useEffect(() => setQ(f.q), [f.q]);
  const qs = new URLSearchParams();
  if (f.q) qs.set('q', f.q);
  if (f.categoryId) qs.set('categoryId', f.categoryId);
  if (near) qs.set('near', near);
  qs.set('sort', sort === 'distance' && !near ? 'note' : sort);
  const waitingCategory = Boolean(f.categorySlug) && !f.categoryId && f.roots.length === 0;
  const list = useApi<DirectoryCardDto[]>(waitingCategory ? null : `/repairers?${qs}`);
  const data = list.data ?? [];
  const first = data.slice(0, 3);
  const rest = data.slice(3);

  // Signed in: the app's « Recherche » tab - same title, same small switch and same filter bar as
  // the Demandes half, so the switch stays exactly in place between the two pages.
  if (status === 'in') {
    return (
      <div className="ap-page">
        <div className="ap-browse-head">
          <h1>Recherche</h1>
          <SearchTabs />
        </div>
        <FilterBar f={f} placeholder="Objet, panne ou nom du réparateur">
          <div className="ap-filters__row">
            <label className="ap-inline">
              <span>Près de</span>
              <input
                inputMode="numeric"
                maxLength={5}
                placeholder="Code postal"
                defaultValue={near ?? ''}
                onBlur={(e) => f.set({ cp: /^\d{5}$/.test(e.target.value) ? e.target.value : null })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                }}
              />
            </label>
            <label className="ap-inline">
              <span>Trier</span>
              <select value={sort} onChange={(e) => f.set({ tri: e.target.value === 'note' ? null : e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value} disabled={s.value === 'distance' && !near}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
        </FilterBar>
        {list.loading && <Loader />}
        {list.error && <p className="ap-error">{list.error}</p>}
        {!list.loading && !list.error && (
          <p className="ap-count">
            {data.length} réparateur{data.length > 1 ? 's' : ''}
            {f.selectedLabel ? ` · ${f.selectedLabel}` : ''}
            {f.q ? ` · « ${f.q} »` : ''}
          </p>
        )}
        <div className="v3 v3-flat v3-pros">
          <div className="list v3-stagger">
            {data.map((r, i) => <RepCard key={r.userId} r={r} i={i} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="v3 v3-pros">
      <section className="pros-hero">
        <div className="in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Crumb here="Réparateurs" path="/reparateurs" />
          <h1 className="rise" style={{ fontSize: 48 }}>Les réparateurs vérifiés autour de vous</h1>
          <p className="lead rise d1">Comparez les notes, les spécialités et la zone, puis demandez un devis en un clic.</p>
          <form
            className="search rise d2"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              f.set({ q: q.trim() || null, cp: /^\d{5}$/.test(cp) ? cp : null });
            }}
          >
            <label className="field" style={{ flex: 2 }}>
              <Ic n="Search01" s={20} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Objet, panne ou nom du réparateur" aria-label="Objet, panne ou nom du réparateur" />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <Ic n="Location01" s={20} />
              <input value={cp} onChange={(e) => setCp(e.target.value)} placeholder="Code postal" inputMode="numeric" maxLength={5} aria-label="Code postal" />
            </label>
            <button className="btn btn-red" style={{ borderRadius: 16 }}>Rechercher</button>
          </form>
        </div>
      </section>

      <div className="fbar">
        <div className="in">
          <button type="button" className={!f.categorySlug ? 'chip on' : 'chip'} onClick={() => f.set({ categorie: null })}>
            Toutes les catégories
          </button>
          {f.roots.map((r) => (
            <button key={r.id} type="button" className={f.categorySlug === r.slug ? 'chip on' : 'chip'} onClick={() => f.set({ categorie: f.categorySlug === r.slug ? null : r.slug })}>
              {r.labelFr}
            </button>
          ))}
        </div>
      </div>

      <div className="in res">
        <div className="res-top">
          <div>
            <strong style={{ fontSize: 20 }}>
              {list.loading ? '…' : `${data.length} réparateur${data.length > 1 ? 's' : ''}`}
            </strong>{' '}
            <span className="grey">
              {near ? `autour de ${near}` : 'en France'}
              {f.selectedLabel ? ` · ${f.selectedLabel}` : ''}
              {f.q ? ` · « ${f.q} »` : ''}
            </span>
          </div>
          <label className="field" style={{ padding: '0 12px', borderRadius: 999, background: '#fff' }}>
            <span style={{ fontSize: 14 }}>Trier :</span>
            <select aria-label="Trier" value={sort} style={{ fontSize: 14, fontWeight: 700, padding: '9px 0' }} onChange={(e) => f.set({ tri: e.target.value === 'note' ? null : e.target.value })}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value} disabled={s.value === 'distance' && !near}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        {list.loading && <Loader />}
        {list.error && <p className="ap-error">{list.error}</p>}
        {!list.loading && !list.error && data.length === 0 && (
          <div className="nudge">
            <span className="sq sq-red" style={{ width: 52, height: 52 }}><Ic n="Megaphone01" s={26} /></span>
            <div>
              <h3>Aucun réparateur ne correspond pour l’instant</h3>
              <p>Publiez votre demande : les réparateurs de votre zone la reçoivent et vous font une offre.</p>
            </div>
            <Link href="/publier" className="btn btn-red btn-sm">Publier une demande</Link>
          </div>
        )}
        {data.length > 0 && (
          <div className="list v3-stagger">
            {first.map((r, i) => <RepCard key={r.userId} r={r} i={i} />)}
            <div className="nudge">
              <span className="sq sq-red" style={{ width: 52, height: 52 }}><Ic n="Megaphone01" s={26} /></span>
              <div>
                <h3>Pas le temps de comparer ?</h3>
                <p>Publiez votre panne : ce sont les réparateurs qui vous envoient leurs offres.</p>
              </div>
              <Link href="/publier" className="btn btn-red btn-sm">Publier une demande</Link>
            </div>
            {rest.map((r, i) => <RepCard key={r.userId} r={r} i={i + 3} />)}
          </div>
        )}
      </div>

      <div className="band-navy">
        <section className="in sec">
          <div className="head">
            <div>
              <span className="eb" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', marginBottom: 14 }}><Ic n="Shield01" s={16} />Notre engagement</span>
              <h2 style={{ color: '#fff' }}>Comment on vérifie chaque réparateur</h2>
              <p style={{ color: '#c9cfdc' }}>Avant d’apparaître ici, chaque réparateur passe par les mêmes contrôles.</p>
            </div>
          </div>
          <ol className="verif v3-stagger" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[
              ['Id', 'Identité contrôlée', 'Pièce d’identité vérifiée à l’inscription, pour tous les réparateurs.'],
              ['License', 'Statut vérifié', 'SIRET contrôlé pour les pros. Les particuliers sont signalés comme tels.'],
              ['Star', 'Avis vérifiés', 'Seuls les clients qui ont payé une réparation peuvent laisser un avis.'],
              ['SecurityCheck', 'Suivi en continu', 'Litiges suivis par REVIME, et l’argent reste bloqué tant que vous n’avez pas validé.'],
            ].map(([n, t, d], i) => (
              <li key={t}>
                <span className="sq sq-white"><Ic n={n!} s={22} /></span>
                <span className="n">Étape {i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="band-grey">
        <section className="in sec">
          <div className="split" style={{ gridTemplateColumns: 'minmax(0,5fr) minmax(0,4fr)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2>Vous réparez des objets ?</h2>
              <p className="lead">Recevez des demandes près de chez vous, sans abonnement. Pro ou particulier, vous choisissez les demandes qui vous intéressent.</p>
              <Link href="/devenir-reparateur" className="btn btn-navy" style={{ alignSelf: 'flex-start' }}>Devenir réparateur<Ic n="ArrowRight01" s={20} /></Link>
            </div>
            <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                ['Notification03', 'Les demandes viennent à vous', 'alertes par catégorie et par zone'],
                ['Wallet01', 'Paiement garanti', 'l’argent est bloqué avant le début'],
                ['Star', 'Une vitrine qui travaille', 'vos avis vérifiés vous font remonter'],
              ].map(([n, t, d]) => (
                <div key={t} className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                  <span className="sq sq-navysoft"><Ic n={n!} s={20} /></span>
                  <span><strong>{t}</strong><br /><span className="grey" style={{ fontSize: 14 }}>{d}</span></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <EndCta title="Pas trouvé le bon réparateur ?" sub="Publiez votre demande : les réparateurs de votre zone vous font des offres." />
    </div>
  );
}
