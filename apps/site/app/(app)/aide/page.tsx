import type { Metadata } from 'next';
import { buildMetadata } from '../../../lib/seo';
import { SUPPORT_EMAIL } from '../../../lib/documents';
import { Crumb, Ic } from '../../../components/v3/ui';
import { HelpCenter } from './HelpCenter';

export const metadata: Metadata = buildMetadata({
  title: 'Aide et questions',
  description: 'Demande, offres, paiement protégé, suivi, litige, devenir réparateur, compte : les réponses aux questions fréquentes sur REVIME, et un contact.',
  path: '/aide',
});

export default function AidePage() {
  return (
    <div className="v3 v3-help">
      <div className="in help-crumb">
        <Crumb here="Aide et questions" path="/aide" />
      </div>
      <HelpCenter />
      <section className="in sec">
        <div className="help-contact">
          <span className="sq sq-navy"><Ic n="Mail01" s={24} /></span>
          <div>
            <h2>Vous n’avez pas trouvé ?</h2>
            <p>Écrivez-nous en précisant votre e-mail de compte et, si c’est une commande, son numéro (#CMD-…). Nous répondons à chaque message.</p>
          </div>
          <a className="btn btn-red" href={`mailto:${SUPPORT_EMAIL}`}>
            Écrire à {SUPPORT_EMAIL}
          </a>
        </div>
      </section>
    </div>
  );
}
