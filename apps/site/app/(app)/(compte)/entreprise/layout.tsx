import { privatePageMetadata } from '../../../../lib/seo';

export const metadata = privatePageMetadata('Mon entreprise', '/entreprise');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
