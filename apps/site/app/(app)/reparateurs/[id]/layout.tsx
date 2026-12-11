import type { Metadata } from 'next';
import { buildMetadata } from '../../../../lib/seo';
import { API_URL } from '../../../../lib/site';
import { repairerIndexable } from '../../../../lib/repairer-seo';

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
    const p = (await r.json()) as { displayName?: string; username?: string; serviceAreaLabel?: string | null; reviewCount?: number; bio?: string | null; specialities?: string[] };
    const name = p.displayName?.trim() || (p.username ? `@${p.username}` : 'Réparateur');
    const area = p.serviceAreaLabel?.replace(/ Arrondissement$/i, '');
    const spec = p.specialities?.[0]?.toLowerCase();
    const full = `${name}, réparateur${spec ? ` ${spec}` : ''}${area ? ` à ${area}` : ''}`;
    const short = `${name}, réparateur${area ? ` à ${area}` : ''}`;
    return buildMetadata({
      title: full.length <= 52 ? full : short.slice(0, 52),
      description: `${name}, réparateur${spec ? ` ${spec}` : ''}${area ? ` à ${area}` : ''} sur REVIME : avis vérifiés, spécialités, zone et horaires. Demandez un devis gratuit.`.slice(0, 158),
      path,
      noindex: !repairerIndexable(p),
    });
  } catch {
    return buildMetadata({ title: 'Réparateur', path, noindex: true });
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
