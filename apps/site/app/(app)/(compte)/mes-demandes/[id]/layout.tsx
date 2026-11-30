import { privatePageMetadata } from '../../../../../lib/seo';

export const metadata = privatePageMetadata('Ma demande', '/mes-demandes');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
