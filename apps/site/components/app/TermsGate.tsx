'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from '../../lib/client/session';

/**
 * A signed-in account with no recorded CGU acceptance (an Apple or Google sign-up: the e-mail form
 * accepts them on the spot) is sent to /conditions, then back where it was. The API refuses almost
 * everything until then (CGU_ACCEPTANCE_REQUIRED). Deleting the account stays open, as in the app.
 */
const OPEN = ['/conditions', '/parametres/supprimer'];

export function TermsGate() {
  const { me, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (status !== 'in' || !me || (me.cguVersion ?? null) !== null) return;
    if (OPEN.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
    router.replace(`/conditions?suite=${encodeURIComponent(pathname)}`);
  }, [me, status, pathname, router]);
  return null;
}
