'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from './api';

export type ApiState<T> = {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  reload: () => void;
};

export type ApiOptions = {
  /**
   * Re-read the path every `refreshMs` while the tab is visible. Used by the personal pages so a
   * change made in the mobile app (an offer accepted, a message sent) shows up here without a
   * reload: both read the same API, the site only has to ask again.
   */
  refreshMs?: number;
};

/**
 * Reads one API path when the component mounts (or the path changes). `null` skips the call.
 *
 * The path is also read again, silently, when the person comes back to the tab: the app and the
 * site share one account, so what was done on the phone meanwhile appears as soon as the site is
 * looked at again.
 */
export function useApi<T>(path: string | null, options: ApiOptions = {}): ApiState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(path !== null);
  const [tick, setTick] = useState(0);
  const hasData = useRef(false);

  useEffect(() => {
    hasData.current = false;
  }, [path]);

  useEffect(() => {
    if (path === null) return;
    let live = true;
    // A silent refresh keeps what is shown until the new answer arrives: no loader flash.
    if (!hasData.current) setLoading(true);
    setError(null);
    api
      .get<T>(path)
      .then((d) => {
        if (!live) return;
        hasData.current = true;
        setData(d);
      })
      .catch((e) => live && !hasData.current && setError(errorMessage(e)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [path, tick]);

  useEffect(() => {
    if (path === null || typeof document === 'undefined') return;
    const again = () => {
      if (document.visibilityState === 'visible') setTick((t) => t + 1);
    };
    document.addEventListener('visibilitychange', again);
    const timer = options.refreshMs ? setInterval(again, options.refreshMs) : undefined;
    return () => {
      document.removeEventListener('visibilitychange', again);
      if (timer) clearInterval(timer);
    };
  }, [path, options.refreshMs]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
}
