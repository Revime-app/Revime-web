import type { Metadata } from 'next';
import { buildMetadata } from '../../../../lib/seo';
import { API_URL } from '../../../../lib/site';

/**
 * The repairer's name in the tab title. The page stays out of Google until it has at least one
 * verified review (skill seo-pages-locales: no thin pages indexed).
 */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/reparateurs/${id}`;
  try {
    const r = await fetch(`${API_URL}/api/v1/repairers/${encodeURIComponent(id)}`, { next: { revalidate: 3600 } });
    if (!r.ok) return buildMetadata({ title: 'Réparateur', path, noindex: true });
    const p = (await r.json()) as { displayName?: string; username?: string; serviceAreaLabel?: string | null; reviewCount?: number };
    const name = p.displayName?.trim() || (p.username ? `@${p.username}` : 'Réparateur');
    const where = p.serviceAreaLabel ? ` à ${p.serviceAreaLabel}` : '';
    return buildMetadata({
      title: `${name}, réparateur${where}`.slice(0, 60),
      description: `Profil de ${name} sur REVIME : spécialités, zone, horaires et avis vérifiés. Demandez un devis gratuit.`,
      path,
      noindex: !(p.reviewCount && p.reviewCount > 0),
    });
  } catch {
    return buildMetadata({ title: 'Réparateur', path, noindex: true });
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
