import { privatePageMetadata } from '../../../../lib/seo';

export const metadata = privatePageMetadata('Profil', '/profil');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
