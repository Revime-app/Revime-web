import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from './site';
import { SUPPORT_EMAIL } from './documents';
import { SOCIAL_LINKS } from './social';

/**
 * JSON-LD helpers. Rules (checked 24/11/2026):
 * - markup describes only what is visible on the page;
 * - NO `aggregateRating` on REVIME's own Organization: reviews of a business on its own site are
 *   "self-serving" and Google does not show them. Ratings belong on repairer pages only;
 * - no FAQPage / HowTo: Google removed those rich results (FAQ on 7 May 2026);
 * - there is no special markup for AI features.
 */

type Json = Record<string, unknown>;

export function JsonLd({ data }: { data: Json | Json[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here once "<" is escaped, so a string can never close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

export function organizationJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/brand/revime-icone.png'),
    description: DEFAULT_DESCRIPTION,
    email: SUPPORT_EMAIL,
    areaServed: { '@type': 'Country', name: 'France' },
    sameAs: SOCIAL_LINKS.map((s) => s.href),
  };
}

export function websiteJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'fr-FR',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

const DAY_URI = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

type RepairerLike = {
  displayName: string;
  avatarUrl: string | null;
  bio?: string | null;
  serviceAreaLabel: string | null;
  rating: number | null;
  reviewCount: number;
  availability: { dayOfWeek: number; closed: boolean; opensAt: number | null; closesAt: number | null }[];
  specialities?: string[];
};
type ReviewLike = { authorName: string; rating: number; comment: string | null; createdAt: string };

/**
 * A réparateur's fiche: ProfessionalService with what the page shows. `aggregateRating` and
 * `review` only from real reviews left after a paid repair on REVIME, and only when there is one.
 */
export function repairerJsonLd(r: RepairerLike, id: string, reviews: ReviewLike[]): Json {
  const url = absoluteUrl(`/reparateurs/${id}`);
  const open = r.availability.filter((a) => !a.closed && a.opensAt !== null && a.closesAt !== null);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${url}#service`,
    name: r.displayName,
    url,
    ...(r.avatarUrl ? { image: r.avatarUrl } : {}),
    ...(r.bio ? { description: r.bio } : {}),
    ...(r.serviceAreaLabel ? { areaServed: { '@type': 'City', name: r.serviceAreaLabel } } : {}),
    ...(r.specialities?.length ? { knowsAbout: r.specialities } : {}),
    ...(open.length
      ? {
          openingHoursSpecification: open.map((a) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: `https://schema.org/${DAY_URI[a.dayOfWeek]}`,
            opens: hm(a.opensAt!),
            closes: hm(a.closesAt!),
          })),
        }
      : {}),
    ...(r.reviewCount > 0 && r.rating !== null
      ? {
          aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(r.rating.toFixed(1)), reviewCount: r.reviewCount, bestRating: 5, worstRating: 1 },
          review: reviews.slice(0, 10).map((rv) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: rv.authorName },
            datePublished: rv.createdAt.slice(0, 10),
            reviewRating: { '@type': 'Rating', ratingValue: rv.rating, bestRating: 5, worstRating: 1 },
            ...(rv.comment ? { reviewBody: rv.comment } : {}),
          })),
        }
      : {}),
    provider: { '@id': `${SITE_URL}/#organization` },
  };
}

/** A category page: the service REVIME offers for this object, and the réparateurs listed on it. */
export function categoryServiceJsonLd(opts: { name: string; path: string; description: string; repairers: { id: string; name: string }[] }): Json[] {
  const url = absoluteUrl(opts.path);
  const out: Json[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: opts.name,
      serviceType: opts.name,
      description: opts.description,
      url,
      areaServed: { '@type': 'Country', name: 'France' },
      provider: { '@id': `${SITE_URL}/#organization` },
    },
  ];
  if (opts.repairers.length) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `Réparateurs : ${opts.name}`,
      itemListElement: opts.repairers.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: absoluteUrl(`/reparateurs/${r.id}`) })),
    });
  }
  return out;
}
