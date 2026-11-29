import Link from 'next/link';
import { AuthSide } from './AuthSide';

/** The two-panel frame of the account pages (connexion, inscription, mot de passe). */
export function AuthShell({ title, lede, children }: { title: string; lede?: string; children: React.ReactNode }) {
  return (
    <div className="ap-auth">
      <main id="contenu" className="ap-auth__panel ap-auth__panel--v2">
        <Link href="/" aria-label="REVIME, accueil" className="ap-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/revime-logo.png" alt="REVIME" width={124} height={22} />
        </Link>
        <h1>{title}</h1>
        {lede && <p className="ap-muted">{lede}</p>}
        {children}
      </main>
      <AuthSide />
    </div>
  );
}
