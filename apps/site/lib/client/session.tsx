'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { MeResponse } from '@revime/shared';
import { api, ApiError } from './api';
import { authClient } from './auth';
import { DEMO, demoSignedIn, setDemoSignedIn } from './config';

type Status = 'loading' | 'in' | 'out';
type SessionValue = {
  me: MeResponse | null;
  status: Status;
  /** While loading on the first page: the last visit ended signed out (for the header only). */
  guessOut: boolean;
  /** Reads `/users/me` again, after a sign-in. */
  refresh: () => Promise<MeResponse | null>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionValue>({
  me: null,
  status: 'loading',
  guessOut: false,
  refresh: async () => null,
  signOut: async () => {},
});

export const useSession = () => useContext(SessionContext);

/**
 * The visitor may or may not be signed in: the site shows demandes, réparateurs and the publish
 * form to everyone, and asks for an account only for what is personal. `/users/me` answering 401
 * simply means « signed out ».
 */
/**
 * Last answer, kept for the whole visit: the providers of the different page groups remount on
 * navigation, and starting again from « loading » made « Se connecter » disappear and reappear.
 */
let known: { me: MeResponse | null; status: Status } | null = null;
const HINT = 'revime_signed';

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [me, setMeState] = useState<MeResponse | null>(known?.me ?? null);
  const [status, setStatusState] = useState<Status>(known?.status ?? 'loading');
  const setMe = useCallback((m: MeResponse | null) => {
    known = { me: m, status: known?.status ?? 'loading' };
    setMeState(m);
  }, []);
  const setStatus = useCallback((st: Status) => {
    known = { me: known?.me ?? null, status: st };
    if (st !== 'loading') {
      try {
        localStorage.setItem(HINT, st);
      } catch {
        /* private mode */
      }
    }
    setStatusState(st);
  }, []);

  // First page of the visit: until /users/me answers, use the last visit's answer if it was
  // « signed out », so the header does not jump when the API is slow to wake up.
  const [guessOut, setGuessOut] = useState(false);
  useEffect(() => {
    if (known) return;
    try {
      if (localStorage.getItem(HINT) === 'out') setGuessOut(true);
    } catch {
      /* private mode */
    }
  }, []);

  const refresh = useCallback(async () => {
    if (DEMO && !demoSignedIn()) {
      setMe(null);
      setStatus('out');
      return null;
    }
    try {
      const next = await api.get<MeResponse>('/users/me');
      setMe(next);
      setStatus('in');
      return next;
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 401) console.error(e);
      setMe(null);
      setStatus('out');
      return null;
    }
  }, [setMe, setStatus]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    if (DEMO) setDemoSignedIn(false);
    else await authClient.signOut();
    setMe(null);
    setStatus('out');
  }, [setMe, setStatus]);

  return <SessionContext.Provider value={{ me, status, guessOut: status === 'loading' && guessOut, refresh, signOut }}>{children}</SessionContext.Provider>;
}

/** For the personal pages: a signed-out visitor goes to sign-in, then comes back here. */
export function useRequireSession(): MeResponse | null {
  const { me, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === 'out') router.replace(`/connexion?suite=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);
  return me;
}
