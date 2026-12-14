'use client';

import { use } from 'react';
import { useRequireSession } from '../../../../../../lib/client/session';
import { Loader, PageTitle } from '../../../../../../components/app/ui';
import { DisputeSpace } from '../../../../../../components/app/DisputeSpace';

/** The app's dispute space (DisputeSpace in the conversation's « Litige » tab), on its own page. */
export default function LitigePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const me = useRequireSession();
  if (!me) return <Loader />;
  const otherSide = me.profile.activeMode === 'REPAIRER' ? 'Le client' : 'Le réparateur';
  return (
    <div className="ap-page ap-narrow">
      <PageTitle title="Litige" back={`/commandes/${id}`} />
      <section className="ap-box">
        <DisputeSpace commandeId={id} otherSide={otherSide} />
      </section>
    </div>
  );
}
