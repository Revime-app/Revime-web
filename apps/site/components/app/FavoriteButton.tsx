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
export function FavoriteButton({ repairerUserId, demandeId }: { repairerUserId?: string; demandeId?: string }) {
  const kind = demandeId ? 'demandes' : 'repairers';
  const target = (demandeId ?? repairerUserId)!;
  const { status, me } = useSession();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status !== 'in') return;
    api
      .get<{ userId?: string; id?: string }[]>(`/favorites/${kind}`)
      .then((list) => setOn(list.some((r) => (kind === 'demandes' ? r.id : r.userId) === target)))
      .catch(() => {});
  }, [status, kind, target]);

  if (!demandeId && me?.id === repairerUserId) return null;

  async function toggle() {
    if (status !== 'in') {
      router.push(`/connexion?suite=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const next = !on;
    setOn(next);
    setBusy(true);
    try {
      if (next) await api.put(`/favorites/${kind}/${target}`);
      else await api.del(`/favorites/${kind}/${target}`);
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
