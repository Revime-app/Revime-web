'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  STEP_UP_COPY,
  stepUpChoices,
  type GoogleStepUpStartResponse,
  type StepUpChoice,
  type StepUpMethodResponse,
  type StepUpProvider,
  type StepUpPurpose,
} from '@revime/shared';
import { api, ApiError, errorMessage } from '../../lib/client/api';
import { authClient } from '../../lib/client/auth';
import { IconClose } from './icons';

/**
 * The app's step-up (apps/mobile/src/lib/step-up-context.tsx + StepUpSheet): a sensitive call that the
 * API answers with STEP_UP_REQUIRED asks the person to confirm, then runs the call again: with Apple or
 * Google for an account linked to them (always for a deletion), else the password, else a code by e-mail.
 */
type Result<T> = { ok: true; value: T } | { ok: false; cancelled: true };
type WithStepUp = <T>(call: () => Promise<T>, purpose?: StepUpPurpose) => Promise<Result<T>>;

const Ctx = createContext<WithStepUp | null>(null);

/** Shown only when the site can sign in with each provider (same build flags as SocialButtons). */
const GOOGLE_READY = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === '1';
const APPLE_READY = process.env.NEXT_PUBLIC_APPLE_SIGNIN === '1';
const APPLE_WEB_CLIENT_ID = process.env.NEXT_PUBLIC_APPLE_WEB_CLIENT_ID || 'fr.revime.web';
/** The query the Google return lands on: `?stepup=google`. */
const RETURN_PARAM = 'stepup';

type Request = { choices: StepUpChoice[]; providers: StepUpProvider[]; hasPassword: boolean; purpose: StepUpPurpose };

export function StepUpProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const [returned, setReturned] = useState<{ ok: boolean; message: string } | null>(null);
  const pending = useRef<((ok: boolean) => void) | null>(null);

  // Back from Google (linkSocial is a full-page redirect, so the original call cannot resume): the server
  // checks that the link carried this session's nonce, then the person repeats the action, which the
  // stored confirmation now lets through.
  useEffect(() => {
    const url = new URL(window.location.href);
    const flag = url.searchParams.get(RETURN_PARAM);
    if (!flag) return;
    url.searchParams.delete(RETURN_PARAM);
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    if (flag !== 'google') {
      setReturned({ ok: false, message: STEP_UP_COPY.googleNotConfirmed });
      return;
    }
    api
      .post('/security/step-up/google/confirm', {})
      .then(() => setReturned({ ok: true, message: 'Identité confirmée avec Google. Vous pouvez continuer.' }))
      .catch((e) => setReturned({ ok: false, message: errorMessage(e) || STEP_UP_COPY.googleNotConfirmed }));
  }, []);

  const confirm = useCallback(async (purpose: StepUpPurpose) => {
    const r = await api.get<StepUpMethodResponse>('/security/step-up');
    const hasPassword = r.hasPassword ?? r.method === 'PASSWORD';
    const linked = (r.providers ?? []).filter((p) => (p === 'GOOGLE' ? GOOGLE_READY : APPLE_READY));
    const choices = stepUpChoices({ providers: linked, hasPassword, purpose, appleAvailable: APPLE_READY });
    return new Promise<boolean>((resolve) => {
      pending.current = resolve;
      setRequest({ choices, providers: linked, hasPassword, purpose });
    });
  }, []);

  const withStepUp = useCallback<WithStepUp>(
    async (call, purpose = 'SENSITIVE') => {
      try {
        return { ok: true, value: await call() };
      } catch (err) {
        if (!(err instanceof ApiError && err.code === 'STEP_UP_REQUIRED')) throw err;
      }
      if (!(await confirm(purpose))) return { ok: false, cancelled: true };
      return { ok: true, value: await call() };
    },
    [confirm],
  );

  const done = (ok: boolean) => {
    setRequest(null);
    pending.current?.(ok);
    pending.current = null;
  };

  return (
    <Ctx.Provider value={withStepUp}>
      {children}
      {request && <StepUpSheet request={request} onDone={done} />}
      {returned && (
        <div className="ap-sheet" role="dialog" aria-modal="true" aria-labelledby="stepup-back" onClick={() => setReturned(null)}>
          <div className="ap-sheet__panel ap-stepup" onClick={(e) => e.stopPropagation()}>
            <h2 id="stepup-back">{returned.ok ? 'Identité confirmée' : STEP_UP_COPY.title}</h2>
            <p className={returned.ok ? 'ap-muted' : 'ap-field__error'}>{returned.message}</p>
            <button type="button" className="ap-btn ap-btn--primary ap-btn--block" onClick={() => setReturned(null)}>
              {returned.ok ? 'Continuer' : 'Fermer'}
            </button>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStepUp(): WithStepUp {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStepUp must be used inside StepUpProvider');
  return ctx;
}

type AppleJs = {
  auth: {
    init: (o: { clientId: string; scope: string; redirectURI: string; usePopup: boolean }) => void;
    signIn: () => Promise<{ authorization?: { id_token?: string } }>;
  };
};

/** Sign in with Apple JS, loaded only when someone confirms with Apple. */
function loadAppleJs(): Promise<AppleJs> {
  const w = window as unknown as { AppleID?: AppleJs };
  if (w.AppleID) return Promise.resolve(w.AppleID);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/fr_FR/appleid.auth.js';
    s.async = true;
    s.onload = () => (w.AppleID ? resolve(w.AppleID) : reject(new Error('apple')));
    s.onerror = () => reject(new Error('apple'));
    document.head.appendChild(s);
  });
}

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

function StepUpSheet({ request, onDone }: { request: Request; onDone: (ok: boolean) => void }) {
  const { choices, providers, hasPassword } = request;
  const password = choices.includes('PASSWORD');
  const code = choices.includes('EMAIL_CODE');
  const apple = choices.includes('APPLE');
  const google = choices.includes('GOOGLE');
  const [value, setValue] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtitle = (() => {
    const first = providers.find((p) => choices.includes(p));
    if (!first) {
      return password
        ? 'Pour votre sécurité, saisissez votre mot de passe avant de continuer.'
        : 'Pour votre sécurité, nous vous envoyons un code par e-mail avant de continuer.';
    }
    if (apple && google) return 'Pour votre sécurité, reconnectez-vous avec Apple ou Google avant de continuer.';
    return password && hasPassword ? STEP_UP_COPY.passwordOrProviderSubtitle(first) : STEP_UP_COPY.providerSubtitle(first);
  })();

  async function send() {
    setBusy(true);
    setError(null);
    try {
      await api.post('/security/step-up/code/send', {});
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      if (password) await api.post('/security/step-up', { password: value });
      else await api.post('/security/step-up/code', { code: value.trim() });
      onDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function withApple() {
    setBusy(true);
    setError(null);
    try {
      const AppleID = await loadAppleJs();
      AppleID.auth.init({
        clientId: APPLE_WEB_CLIENT_ID,
        scope: '',
        redirectURI: `${window.location.origin}/api/auth/callback/apple`,
        usePopup: true,
      });
      let token: string | undefined;
      try {
        token = (await AppleID.auth.signIn()).authorization?.id_token;
      } catch (err) {
        // Closing the Apple window is a cancel, not an error.
        if ((err as { error?: string } | null)?.error === 'popup_closed_by_user') return;
        throw err;
      }
      if (!token) throw new Error('apple');
      await api.post('/security/step-up/apple', { identityToken: token });
      onDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'La confirmation avec Apple a échoué.');
    } finally {
      setBusy(false);
    }
  }

  async function withGoogle() {
    setBusy(true);
    setError(null);
    try {
      const started = await api.post<Partial<GoogleStepUpStartResponse>>('/security/step-up/google/start', {});
      const nonce = typeof started?.nonce === 'string' && started.nonce ? started.nonce : null;
      if (!nonce) throw new Error('google');
      const here = window.location.pathname + window.location.search;
      const join = here.includes('?') ? '&' : '?';
      const res = await authClient.linkSocial({
        provider: 'google',
        callbackURL: `${here}${join}${RETURN_PARAM}=google`,
        errorCallbackURL: `${here}${join}${RETURN_PARAM}=erreur`,
        additionalData: { stepUpNonce: nonce },
      });
      if (res?.error) throw new Error('google');
      // The browser now leaves for Google; the provider above finishes on the way back.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : STEP_UP_COPY.googleNotConfirmed);
      setBusy(false);
    }
  }

  return (
    <div className="ap-sheet" role="dialog" aria-modal="true" aria-labelledby="stepup-title" onClick={() => !busy && onDone(false)}>
      <form className="ap-sheet__panel ap-stepup" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <button type="button" className="ap-sheet__close" aria-label="Fermer" onClick={() => onDone(false)} disabled={busy}>
          <IconClose size={18} />
        </button>
        <h2 id="stepup-title">{STEP_UP_COPY.title}</h2>
        <p className="ap-muted">{subtitle}</p>

        {(apple || google) && (
          <div className="ap-social ap-social--v2">
            {apple && (
              <button type="button" className="ap-socialbtn ap-socialbtn--apple" onClick={() => void withApple()} disabled={busy}>
                <AppleMark /> Continuer avec Apple
              </button>
            )}
            {google && (
              <button type="button" className="ap-socialbtn" onClick={() => void withGoogle()} disabled={busy}>
                <GoogleMark /> Continuer avec Google
              </button>
            )}
            {password && (
              <p className="ap-social__or2">
                <span>OU</span>
              </p>
            )}
          </div>
        )}

        {(password || (code && sent)) && (
          <label className="ap-field">
            <span>{password ? 'Mot de passe' : 'Code reçu par e-mail'}</span>
            <input
              type={password ? 'password' : 'text'}
              inputMode={password ? undefined : 'numeric'}
              autoComplete={password ? 'current-password' : 'one-time-code'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus={!apple && !google}
            />
          </label>
        )}
        {error && <p className="ap-field__error">{error}</p>}
        {(password || (code && sent)) && (
          <button className="ap-btn ap-btn--primary ap-btn--block" disabled={busy || value.length === 0}>
            {busy ? 'Vérification…' : 'Confirmer'}
          </button>
        )}
        {code && !sent && (
          <button type="button" className="ap-btn ap-btn--primary ap-btn--block" onClick={() => void send()} disabled={busy}>
            {busy ? 'Envoi…' : 'Recevoir un code'}
          </button>
        )}
        {code && sent && (
          <button type="button" className="ap-link" onClick={() => void send()} disabled={busy}>
            Renvoyer un code
          </button>
        )}
        <button type="button" className="ap-link ap-link--muted" onClick={() => onDone(false)} disabled={busy}>
          Annuler
        </button>
      </form>
    </div>
  );
}
