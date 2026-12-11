import 'server-only';
import { SEO_CATEGORIES } from './categories';
import { serverGet } from './server-api';

type Cat = { id: string; parentId: string | null; slug: string; labelFr: string };

/**
 * A repairer's fiche goes to Google only once it says something of its own (skill
 * seo-pages-locales: no thin pages in series): at least one verified review, AND either a real
 * presentation (40 characters or more) or at least three reviews.
 */
export function repairerIndexable(p: { reviewCount?: number | null; bio?: string | null }): boolean {
  const reviews = p.reviewCount ?? 0;
  return reviews >= 1 && ((p.bio?.trim().length ?? 0) >= 40 || reviews >= 3);
}

/** Declared specialities (category labels) → the object page to link to, when there is one. */
export async function specialityLinks(labels: string[]): Promise<{ label: string; href: string | null }[]> {
  const cats = (await serverGet<Cat[]>('/categories', 3600)) ?? [];
  return labels.map((label) => {
    const cat = cats.find((c) => c.labelFr === label);
    if (!cat) return { label, href: null };
    const slugs = [cat.slug, ...cats.filter((c) => c.parentId === cat.id).map((c) => c.slug)];
    const seo = SEO_CATEGORIES.find((s) => s.internalSlug === cat.slug) ?? SEO_CATEGORIES.find((s) => slugs.includes(s.internalSlug));
    return { label, href: seo ? `/reparation/${seo.seoSlug}` : null };
  });
}

/** « réparateur de vélos à Lyon 3e » from the first speciality and the area, for the H1 and title. */
export function repairerRole(p: { specialities?: string[]; serviceAreaLabel?: string | null }): string {
  const spec = p.specialities?.[0];
  const area = p.serviceAreaLabel?.replace(/ Arrondissement$/i, '');
  return `Réparateur${spec ? ` · ${spec}` : ''}${area ? ` à ${area}` : ''}`;
}
