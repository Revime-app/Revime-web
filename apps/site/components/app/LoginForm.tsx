'use client';

import Link from 'next/link';
import { useState } from 'react';
import { authClient } from '../../lib/client/auth';
import { DEMO, setDemoSignedIn } from '../../lib/client/config';
import { useSession } from '../../lib/client/session';
import { Huge } from './huge';

/**
 * Sign-in with the app's account: password, or a code sent by e-mail. Used by /connexion and by
 * the sheet that opens when a visitor publishes. `onDone` runs once the session is readable.
 */
export function LoginForm({ onDone }: { onDone: () => void }) {
  const { refresh } = useSession();
  // Password only, as in the app's sign-in screen. The e-mail code path stays below for later.
  const [method] = useState<'password' | 'code'>('password');
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  // Staff accounts (super_admin) with two-factor on: the API answers the password with a
  // challenge instead of a session, and the code from the authenticator app finishes the sign-in.
  const [totp, setTotp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(
    action: () => Promise<{ data?: unknown; error: { message?: string } | null }>,
    after: 'session' | 'code',
  ) {
    setBusy(true);
    setError(null);
    try {
      if (DEMO) {
        if (after === 'session') setDemoSignedIn(true);
      } else {
        const res = await action();
        if (res.error) {
          // Better Auth answers in English: show the French message instead.
          const code = (res.error as { code?: string }).code ?? '';
          setError(
            totp || /INVALID_CODE|INVALID_OTP|TWO_FACTOR/.test(code)
              ? 'Code incorrect ou expiré. Réessayez.'
              : /INVALID_EMAIL_OR_PASSWORD|USER_NOT_FOUND|INVALID_PASSWORD/.test(code)
                ? 'Adresse e-mail ou mot de passe incorrect.'
                : /TOO_MANY|RATE/.test(code)
                ? 'Trop de tentatives. Réessayez dans quelques minutes.'
                : /EMAIL_NOT_VERIFIED/.test(code)
                  ? 'Confirmez d’abord votre adresse e-mail (lien reçu par mail).'
                  : 'Adresse e-mail ou mot de passe incorrect.',
          );
          return;
        }
        if ((res.data as { twoFactorRedirect?: boolean } | null | undefined)?.twoFactorRedirect) {
          setTotp(true);
          setCode('');
          return;
        }
      }
      if (after === 'code') {
        setCodeSent(true);
        return;
      }
      const me = await refresh();
      if (me) onDone();
      else setError('Connexion impossible pour le moment. Réessayez dans un instant.');
    } catch {
      setError('Connexion impossible. Vérifiez votre réseau et réessayez.');
    } finally {
      setBusy(false);
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (totp) void run(() => authClient.twoFactor.verifyTotp({ code: code.trim() }), 'session');
    else if (method === 'password') void run(() => authClient.signIn.email({ email: address, password }), 'session');
    else if (!codeSent) void run(() => authClient.emailOtp.sendVerificationOtp({ email: address, type: 'sign-in' }), 'code');
    else void run(() => authClient.signIn.emailOtp({ email: address, otp: code.trim() }), 'session');
  };


  return (
    <form className="ap-form" onSubmit={submit}>
      <label className="ap-field">
        <span>Adresse e-mail</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={codeSent}
        />
      </label>
      {method === 'password' && (
        <label className="ap-field">
          <span>Mot de passe</span>
          <span className="ap-pass">
            <input
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="button" className="ap-pass__eye" aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={show} onClick={() => setShow((v) => !v)}>
              <Huge name="View" size={20} />
            </button>
          </span>
        </label>
      )}
      <p className="ap-hint ap-hint--right">
        <Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
      </p>
      {totp && (
        <label className="ap-field">
          <span>Code de votre application d’authentification</span>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
        </label>
      )}
      {method === 'code' && codeSent && (
        <label className="ap-field">
          <span>Code reçu à {email.trim()}</span>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
        </label>
      )}
      {error && (
        <p className="ap-error" role="alert">
          {error}
        </p>
      )}
      <button className="ap-btn ap-btn--primary ap-btn--block" disabled={busy}>
        {busy
          ? 'Un instant…'
          : totp
            ? 'Valider le code'
            : method === 'password'
            ? 'Se connecter'
            : codeSent
              ? 'Valider le code'
              : 'Recevoir un code'}
      </button>
      <p className="ap-hint ap-center-text">
        Vous n’avez pas de compte ? <Link href="/inscription">S’inscrire</Link>
      </p>
    </form>
  );
}
