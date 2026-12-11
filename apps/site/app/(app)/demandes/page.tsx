import type { Metadata } from 'next';
import { Suspense } from 'react';
import { buildMetadata } from '../../../lib/seo';
import { Loader } from '../../../components/app/ui';
import { DemandeBrowse } from './DemandeBrowse';

export const metadata: Metadata = buildMetadata({
  title: 'Demandes de réparation en cours',
  description: 'Les demandes de réparation publiées sur REVIME : téléphones, vélos, électroménager, chaussures et plus.',
  path: '/demandes',
});

export default function DemandesPage() {
  return (
    <Suspense
      fallback={
        // Server HTML: the list needs the browser (filters in the URL), so Google gets the heading
        // and a sentence here, and visitors see them for the instant the list takes to load.
        <div className="ap-page">
          <h1>Demandes de réparation en cours</h1>
          <p>Les objets que les particuliers veulent faire réparer en ce moment sur REVIME. Réparateur ? Proposez votre prix.</p>
          <Loader />
        </div>
      }
    >
      <DemandeBrowse />
    </Suspense>
  );
}
