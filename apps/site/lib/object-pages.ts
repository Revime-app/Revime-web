import 'server-only';
import type { CategoryDto, DirectoryCardDto, PublicDemandeView } from '@revime/shared';
import { SEO_CATEGORIES, findBySeoSlug, type SeoCategory } from './categories';
import { serverGet } from './server-api';

/** Shared by the object pages (/reparation/[objet]) and the sitemap. */
const VOWEL = /^[aeiouyhàâéèêëîïôöûü]/i;
export const deObj = (o: string) => (VOWEL.test(o) ? `d’${o}` : `de ${o}`);
export const euros = (c: number) => `${Math.round(c / 100).toLocaleString('fr-FR')} €`;

export function h1For(c: SeoCategory) {
  return c.titleWord && c.titleWord !== 'Retouche' && c.titleWord !== 'Restauration'
    ? `${c.titleWord} : réparation ${deObj(c.object)}`
    : `${c.titleWord ?? 'Réparation'} ${deObj(c.object)}`;
}

export type PageData = {
  seo: SeoCategory;
  /** null when the API could not be reached: the page still renders (not indexed) instead of a cached 404. */
  category: CategoryDto | null;
  children: CategoryDto[];
  repairers: DirectoryCardDto[];
  demandes: PublicDemandeView[];
};

export async function loadObjectPage(objet: string): Promise<PageData | null> {
  const seo = findBySeoSlug(objet);
  if (!seo) return null;
  const all = await serverGet<CategoryDto[]>('/categories', 3600);
  if (!all) return { seo, category: null, children: [], repairers: [], demandes: [] };
  const category = all.find((c) => c.slug === seo.internalSlug);
  if (!category) return null;
  const [repairers, demandes] = await Promise.all([
    serverGet<DirectoryCardDto[]>(`/repairers?categoryId=${category.id}&sort=note`, 3600),
    serverGet<PublicDemandeView[]>(`/demandes/browse?categoryId=${category.id}`, 3600),
  ]);
  return {
    seo,
    category,
    children: all.filter((c) => c.parentId === category.id),
    repairers: repairers ?? [],
    demandes: demandes ?? [],
  };
}

export const hasData = (d: PageData) => d.repairers.length > 0 || d.demandes.length > 0;


/** The object pages that currently pass the data threshold (for the sitemap). */
export async function indexableObjectSlugs(): Promise<string[]> {
  const pages = await Promise.all(SEO_CATEGORIES.map((c) => loadObjectPage(c.seoSlug)));
  return pages.filter((d): d is PageData => d !== null && hasData(d)).map((d) => d.seo.seoSlug);
}
