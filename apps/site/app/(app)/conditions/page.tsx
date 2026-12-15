'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SIGNUP_CONNECTED_WITH, SIGNUP_TERMS_HINT, SIGNUP_TERMS_SUBTITLE, platformStatusSchema, termsTitle } from '@revime/shared';
import { api, ApiError } from '../../../lib/client/api';
import { HOME_PATH } from '../../../lib/client/config';
import { safeNext } from '../../../lib/safe-next';
import { useRequireSession, useSession } from '../../../lib/client/session';
import { Loader, PageTitle } from '../../../components/app/ui';

/**
 * The app's terms step (apps/mobile/app/(auth)/conditions.tsx): an account with no recorded CGU
 * acceptance, typically one just created with Apple or Google, ticks both boxes, then
 * `POST /users/me/signup-acceptance` with the active version. TermsGate sends such accounts here.
 */
function Conditions() {
  const me = useRequireSession();
  const { refresh, signOut } = useSession();
  const router = useRouter();
  const next = safeNext(useSearchParams().get('suite')) ?? HOME_PATH;
  const [cgu, setCgu] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!me) return <Loader />;

  const method = me.signupMethod ?? null;
  const connectedWith = method === 'APPLE' ? 'Apple' : method === 'GOOGLE' ? 'Google' : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!cgu || !privacy || busy) return;
    setBusy(true);
    setError(null);
    try {
      const version = platformStatusSchema.parse(await api.get<unknown>('/platform/status')).cgu?.version;
      if (!version) throw new Error('version');
      await api.post('/users/me/signup-acceptance', { cguVersion: version });
      await refresh();
      router.replace(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible d'enregistrer votre accord. Réessayez.");
      setBusy(false);
    }
  }

  return (
    <div className="ap-page ap-settings">
      <PageTitle title={termsTitle({ signupMethod: method })} />
      <p className="ap-muted">{SIGNUP_TERMS_SUBTITLE}</p>
      {connectedWith && (
        <p className="ap-muted">
          {SIGNUP_CONNECTED_WITH} {connectedWith} : <strong>{me.email}</strong>
        </p>
      )}
      <form className="ap-form" onSubmit={submit}>
        <label className="ap-check">
          <input type="checkbox" checked={cgu} onChange={(e) => setCgu(e.target.checked)} disabled={busy} />
          <span>
            J&apos;accepte les{' '}
            <Link href="/cgu" target="_blank" style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}>
              Conditions générales d&apos;utilisation
            </Link>
          </span>
        </label>
        <label className="ap-check">
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} disabled={busy} />
          <span>
            J&apos;accepte la{' '}
            <Link href="/confidentialite" target="_blank" style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}>
              Politique de confidentialité
            </Link>
          </span>
        </label>
        {error && <p className="ap-field__error">{error}</p>}
        <button className="ap-btn ap-btn--primary ap-btn--block" disabled={!cgu || !privacy || busy}>
          {busy ? 'Enregistrement…' : 'Continuer'}
        </button>
        {(!cgu || !privacy) && <p className="ap-muted">{SIGNUP_TERMS_HINT}</p>}
      </form>
      <p className="ap-muted" style={{ marginTop: 24 }}>
        <button
          type="button"
          className="ap-link"
          onClick={() => {
            void signOut().then(() => router.replace('/'));
          }}
        >
          Se déconnecter
        </button>
        {' · '}
        <Link href="/parametres/supprimer" className="ap-link">
          Supprimer mon compte
        </Link>
      </p>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <Conditions />
    </Suspense>
  );
}
