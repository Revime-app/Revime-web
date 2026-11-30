import { privatePageMetadata } from '../../../../lib/seo';

export const metadata = privatePageMetadata('Informations fiscales', '/fiscalite');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
