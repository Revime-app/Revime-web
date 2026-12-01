'use client';

import { useEffect, useState } from 'react';
import { CONSENT_EVENT, hasConsent, type ConsentCategory } from './consent';

/**
 * Renders its children (a tracking script, an embedded video) only once the visitor has accepted
 * this category, and removes them if he withdraws it. Pass `fallback` for a placeholder, for
 * example « Cette vidéo YouTube s’affichera si vous acceptez les contenus externes ».
 */
export function ConsentGate({ category, children, fallback = null }: { category: ConsentCategory; children: React.ReactNode; fallback?: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const sync = () => setOk(hasConsent(category));
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, [category]);
  return <>{ok ? children : fallback}</>;
}
