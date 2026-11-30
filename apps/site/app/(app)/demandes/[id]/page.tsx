'use client';

import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';
import { useSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { Loader } from '../../../../components/app/ui';

/**
 * `/demandes/:id`, a link to one demande (shared, or from a notification): its owner lands on his
 * own page, a réparateur on « Faire une offre », a visitor on the login first.
 */
export default function DemandeLink({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { status } = useSession();
  const mine = useApi<{ id: string }[]>(status === 'in' ? '/demandes/mine' : null);
  useEffect(() => {
    if (status === 'out') router.replace(`/connexion?suite=${encodeURIComponent(`/demandes/${id}`)}`);
    if (status !== 'in' || mine.loading) return;
    const own = (mine.data ?? []).some((x) => x.id === id);
    router.replace(own ? `/mes-demandes/${id}` : `/demandes/${id}/offre`);
  }, [status, mine.loading, mine.data, id, router]);
  return <Loader />;
}
