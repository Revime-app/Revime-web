'use client';

import { useState } from 'react';
import { authClient } from '../../lib/client/auth';

/**
 * « Continuer avec Apple / Google », as in the app (Apple in black first, then Google, then « OU »).
 * The app signs in natively with an id token; the web needs the redirect flow, which the API only
 * serves once each provider is set up for the site's address (Google: the redirect URI in the
 * Google Cloud console; Apple: a Services ID and its secret). Until a provider's flag is set at build
 * time, its button stays and says so plainly instead of failing.
 */
const GOOGLE = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === '1';
const APPLE = process.env.NEXT_PUBLIC_APPLE_SIGNIN === '1';

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.9-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3z" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" />
      <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853" />
      <path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.6L6.4 14z" fill="#FBBC05" />
      <path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z" fill="#EA4335" />
    </svg>
  );
}

export function SocialButtons({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null);

  async function go(provider: 'google' | 'apple') {
    setError(null);
    const ready = provider === 'google' ? GOOGLE : APPLE;
    const name = provider === 'google' ? 'Google' : 'Apple';
    if (!ready) {
      setError(`La connexion avec ${name} arrive bientôt sur le site. En attendant, utilisez votre e-mail ou l’appli REVIME.`);
      return;
    }
    const res = await authClient.signIn.social({ provider, callbackURL: next, newUserCallbackURL: '/verification' });
    if (res?.error) setError('Ce mode de connexion n’est pas disponible pour le moment.');
  }

  return (
    <div className="ap-social ap-social--v2">
      <button type="button" className="ap-socialbtn ap-socialbtn--apple" onClick={() => void go('apple')}>
        <AppleMark /> Continuer avec Apple
      </button>
      <button type="button" className="ap-socialbtn" onClick={() => void go('google')}>
        <GoogleMark /> Continuer avec Google
      </button>
      {error && (
        <p className="ap-error" role="alert">
          {error}
        </p>
      )}
      <p className="ap-social__or2">
        <span>OU</span>
      </p>
    </div>
  );
}
