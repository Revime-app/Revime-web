import type { Metadata } from 'next';
import { privatePageMetadata } from '../../../../lib/seo';

/** A redirect page (to the owner's demande or the offer form): never indexed. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return privatePageMetadata('Demande', `/demandes/${id}`);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
