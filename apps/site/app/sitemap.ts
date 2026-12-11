import type { MetadataRoute } from 'next';
import type { DirectoryCardDto } from '@revime/shared';
import { PUBLIC_DOCUMENTS } from '../lib/documents';
import { indexableObjectSlugs } from '../lib/object-pages';
import { GUIDES } from '../lib/guides';
import { serverGet } from '../lib/server-api';
import { absoluteUrl } from '../lib/site';
import { repairerIndexable } from '../lib/repairer-seo';

/** Rebuilt every hour, so a page that passes the data threshold joins the sitemap the same day. */
export const revalidate = 3600;

/**
 * sitemap.xml. Only pages that exist, return 200 and are indexable are listed.
 *
 * - No `changeFrequency` / `priority`: Google ignores them.
 * - `lastModified` only where a real content date is known. Never `new Date()` at build time:
 *   Google stops trusting lastmod on sites that stamp every URL with "now".
 *
 * Category, city, repairer and guide pages are added here as each one ships (phase 2 onward),
 * each with the date of its last real data change.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [objects, repairers] = await Promise.all([indexableObjectSlugs(), serverGet<DirectoryCardDto[]>('/repairers?sort=note', 3600)]);
  // Same rule as the fiche's metadata: read the profile (bio) of those with at least one review.
  const reviewed = (repairers ?? []).filter((r) => r.reviewCount > 0).slice(0, 200);
  const profiles = await Promise.all(
    reviewed.map(async (r) => ({ id: r.userId, p: await serverGet<{ reviewCount: number; bio: string | null }>(`/repairers/${r.userId}`, 3600) })),
  );
  return [
    { url: absoluteUrl('/') },
    ...['/comment-ca-marche', '/comment-ca-marche/reparateur', '/protection-revime', '/reparation', '/devenir-reparateur', '/qui-sommes-nous', '/aide', '/reparateurs', '/demandes'].map((p) => ({ url: absoluteUrl(p) })),
    ...PUBLIC_DOCUMENTS.map((d) => ({ url: absoluteUrl(`/${d.slug}`) })),
    { url: absoluteUrl('/suppression-compte') },
    { url: absoluteUrl('/cookies') },
    { url: absoluteUrl('/guides') },
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/guides/${g.slug}`) })),
    ...objects.map((slug) => ({ url: absoluteUrl(`/reparation/${slug}`) })),
    ...profiles.filter((x) => x.p && repairerIndexable(x.p)).map((x) => ({ url: absoluteUrl(`/reparateurs/${x.id}`) })),
  ];
}
