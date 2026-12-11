import type { Metadata } from 'next';
import { Suspense } from 'react';
import { buildMetadata } from '../../../lib/seo';
import { Loader } from '../../../components/app/ui';
import { RepairerDirectory } from './RepairerDirectory';

export const metadata: Metadata = buildMetadata({
  title: 'Trouver un réparateur près de chez vous',
  description:
    'Réparateurs vérifiés de téléphones, ordinateurs, vélos, électroménager et plus : comparez leurs avis et leur zone, puis demandez un devis.',
  path: '/reparateurs',
});

export default function ReparateursPage() {
  return (
    <Suspense
      fallback={
        // Server HTML: the list needs the browser (filters in the URL), so Google gets the heading
        // and a sentence here, and visitors see them for the instant the list takes to load.
        <div className="ap-page">
          <h1>Les réparateurs vérifiés autour de vous</h1>
          <p>Téléphones, ordinateurs, vélos, électroménager, chaussures et plus : comparez les avis et la zone de chaque réparateur, puis demandez un devis gratuit.</p>
          <Loader />
        </div>
      }
    >
      <RepairerDirectory />
    </Suspense>
  );
}
