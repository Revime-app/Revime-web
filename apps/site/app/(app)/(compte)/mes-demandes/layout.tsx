import { privatePageMetadata } from '../../../../lib/seo';

export const metadata = privatePageMetadata('Mes réparations', '/mes-demandes');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
