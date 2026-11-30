import type { Metadata } from 'next';
import { privatePageMetadata } from '../../../../../lib/seo';

// The parent segment sets a plain title, which stops the root « %s | REVIME » template here: spelled out.
export const metadata: Metadata = { ...privatePageMetadata('Ma demande', '/mes-demandes'), title: { absolute: 'Ma demande | REVIME' } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
