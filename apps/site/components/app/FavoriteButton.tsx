'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../../lib/client/api';
import { useSession } from '../../lib/client/session';
import { IconHeart } from './icons';

/**
 * The app's heart on a repairer's page: `PUT` / `DELETE /favorites/repairers/:userId`.
 * Signed out, it asks for the login first and comes back to this page.
 */
export function FavoriteButton({ repairerUserId }: { repairerUserId: string }) {
  const { status, me } = useSession();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status !== 'in') return;
    api
      .get<{ userId: string }[]>('/favorites/repairers')
      .then((list) => setOn(list.some((r) => r.userId === repairerUserId)))
      .catch(() => {});
  }, [status, repairerUserId]);

  if (me?.id === repairerUserId) return null;

  async function toggle() {
    if (status !== 'in') {
      router.push(`/connexion?suite=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const next = !on;
    setOn(next);
    setBusy(true);
    try {
      if (next) await api.put(`/favorites/repairers/${repairerUserId}`);
      else await api.del(`/favorites/repairers/${repairerUserId}`);
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={on ? 'ap-btn ap-btn--secondary ap-fav is-on' : 'ap-btn ap-btn--secondary ap-fav'}
      onClick={() => void toggle()}
      disabled={busy}
      aria-pressed={on}
      aria-label={on ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      title={on ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      <IconHeart size={18} />
    </button>
  );
}
