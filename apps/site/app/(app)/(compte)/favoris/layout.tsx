import { privatePageMetadata } from '../../../../lib/seo';

export const metadata = privatePageMetadata('Mes favoris', '/favoris');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
