import Link from 'next/link';
import { notFound } from 'next/navigation';
import { VERIFIED_BADGE_LABEL, type RepairerProfileDto, type ReviewDto } from '@revime/shared';
import { ContactButton } from '../../../../components/app/ContactButton';
import { FavoriteButton } from '../../../../components/app/FavoriteButton';
import { IconPin, IconShieldCheck } from '../../../../components/app/icons';
import { PageTitle, Stars, initials } from '../../../../components/app/ui';
import { serverGet, serverGetStatus } from '../../../../lib/server-api';
import { JsonLd, breadcrumbJsonLd, repairerJsonLd } from '../../../../lib/jsonld';
import { repairerRole, specialityLinks } from '../../../../lib/repairer-seo';

/** Rendered on the server (content in the first HTML for search engines), refreshed every 10 min. */
export const revalidate = 600;

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const hhmm = (m: number | null) => (m === null ? '' : `${Math.floor(m / 60)} h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`);
const monthYear = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const dayFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function RepairerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{1,64}$/.test(id)) notFound();
  const profile = await serverGetStatus<RepairerProfileDto>(`/repairers/${id}`);
  if (profile.status === 404 || profile.status === 400) notFound();
  if (!profile.data) {
    return (
      <div className="ap-page">
        <PageTitle title="Réparateur" back="/reparateurs" />
        <p className="ap-error">Ce profil est momentanément indisponible. Réessayez dans un instant.</p>
      </div>
    );
  }
  const reviewList = (await serverGet<ReviewDto[]>(`/repairers/${id}/reviews`)) ?? [];
  const r = profile.data as RepairerProfileDto & { specialities?: string[] };
  const specs = await specialityLinks(r.specialities ?? []);
  const week = [1, 2, 3, 4, 5, 6, 0].map((d) => r.availability.find((a) => a.dayOfWeek === d)).filter(Boolean);

  return (
    <div className="ap-page ap-profile">
      <JsonLd
        data={[
          repairerJsonLd(r, id, reviewList),
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Réparateurs', path: '/reparateurs' },
            { name: r.displayName, path: `/reparateurs/${id}` },
          ]),
        ]}
      />
      <Link href="/reparateurs" className="ap-crumb">
        ‹ Réparateurs
      </Link>
      <section className="ap-profile__head">
        <div className="ap-profile__banner" aria-hidden="true">
          {r.bannerUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.bannerUrl} alt="" />
          )}
        </div>
        <div className="ap-profile__id">
          <span className="ap-avatar ap-avatar--xl" aria-hidden="true">
            {r.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.avatarUrl} alt="" />
            ) : (
              initials(r.displayName)
            )}
          </span>
          <div className="ap-profile__who">
            <h1>
              {r.displayName}
              <span className="ap-profile__role">{repairerRole(r)}</span>
            </h1>
            <Stars rating={r.rating} count={r.reviewCount} />
            <span className="ap-profile__line">
              {r.verifiedBadge && (
                <span className="ap-verified">
                  <IconShieldCheck size={14} /> {VERIFIED_BADGE_LABEL[r.verifiedBadge]}
                </span>
              )}
              <span className="ap-rcard__area">
                <IconPin size={14} /> {r.serviceAreaLabel ?? 'Zone non précisée'}
                {r.serviceRadiusKm ? ` · jusqu’à ${r.serviceRadiusKm} km` : ''}
              </span>
            </span>
          </div>
          <div className="ap-profile__ctas">
            <Link href={`/publier?reparateur=${id}`} className="ap-btn ap-btn--primary ap-profile__cta">
              Demander un devis
            </Link>
            <ContactButton repairerUserId={id} />
            <FavoriteButton repairerUserId={id} />
          </div>
        </div>
      </section>

      <div className="ap-profile__grid">
        <div className="ap-stack">
          <dl className="ap-stats">
            <div>
              <dt>Réparations</dt>
              <dd>{r.repairCount}</dd>
            </div>
            <div>
              <dt>Avis</dt>
              <dd>{r.reviewCount}</dd>
            </div>
            <div>
              <dt>Sur REVIME depuis</dt>
              <dd>{monthYear.format(new Date(r.repairerSince))}</dd>
            </div>
          </dl>
          {r.bio && (
            <section className="ap-box">
              <h2>À propos</h2>
              <p>{r.bio}</p>
            </section>
          )}
          <section className="ap-box">
            <h2>Avis des clients</h2>
            {reviewList.length === 0 && (
              <p className="ap-muted">Pas encore d’avis. Les avis viennent uniquement de clients qui ont payé une réparation sur REVIME.</p>
            )}
            <ul className="ap-reviews">
              {reviewList.map((rv) => (
                <li key={rv.id}>
                  <div className="ap-reviews__head">
                    {/* A client who closed his account stays a verified client: the review came from a paid repair. */}
                    <strong>{/supprim/i.test(rv.authorName) ? 'Client vérifié' : rv.authorName}</strong>
                    <span className="ap-reviews__stars" aria-label={`${rv.rating} sur 5`}>
                      {'★'.repeat(rv.rating)}
                      <span>{'★'.repeat(5 - rv.rating)}</span>
                    </span>
                    <span className="ap-muted">{dayFmt.format(new Date(rv.createdAt))}</span>
                  </div>
                  {rv.comment && <p>{rv.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="ap-stack">
          {specs.length > 0 && (
            <section className="ap-box">
              <h2>Spécialités</h2>
              <div className="ap-tags">
                {specs.map((s) =>
                  s.href ? (
                    <Link key={s.label} href={s.href} title={`Réparation ${s.label.toLowerCase()} : prix, pannes et réparateurs`}>
                      {s.label}
                    </Link>
                  ) : (
                    <span key={s.label}>{s.label}</span>
                  ),
                )}
              </div>
            </section>
          )}
          {week.length > 0 && (
            <section className="ap-box">
              <h2>Horaires</h2>
              <dl className="ap-hours">
                {week.map((a) => (
                  <div key={a!.dayOfWeek}>
                    <dt>{DAYS[a!.dayOfWeek]}</dt>
                    <dd>{a!.closed ? 'Fermé' : `${hhmm(a!.opensAt)} – ${hhmm(a!.closesAt)}`}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section className="ap-box ap-box--dark">
            <IconShieldCheck size={22} />
            <p>
              <strong>Protection REVIME.</strong> Vous payez en ligne, le réparateur est payé seulement quand vous validez
              la réparation.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
