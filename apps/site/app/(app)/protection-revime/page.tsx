import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../lib/seo';
import { CtaBand, Crumbs, InfoHero } from '../../../components/app/info';

export const metadata: Metadata = buildMetadata({
  title: 'Protection REVIME : votre paiement protégé',
  description: 'Votre argent reste bloqué jusqu’à ce que vous validiez la réparation. En cas de problème, REVIME étudie le dossier avant tout versement.',
  path: '/protection-revime',
});

export default function ProtectionPage() {
  return (
    <div className="ap-info">
      <Crumbs here="Protection REVIME" />
      <InfoHero
        tone="navy"
        eyebrow="PROTECTION REVIME"
        title="Votre argent reste bloqué jusqu’à ce que la réparation soit faite"
        lede="Vous payez sur REVIME au moment de choisir l’offre. Le réparateur est payé seulement quand vous avez validé."
      />
      <div className="ap-igrid ap-igrid--3">
        <div className="ap-icard">
          <h3>Prix connu avant de payer</h3>
          <p>Vous payez le prix de l’offre choisie, plus la Protection REVIME, affichée avant le paiement.</p>
        </div>
        <div className="ap-icard">
          <h3>Payé après validation</h3>
          <p>Sans action de votre part, les fonds sont versés à la date indiquée sur la commande.</p>
        </div>
        <div className="ap-icard">
          <h3>Un problème ? On s’en occupe</h3>
          <p>Signalez-le depuis la commande : l’argent reste bloqué pendant que REVIME étudie le dossier.</p>
        </div>
      </div>
      <section className="ap-section ap-narrowtext">
        <h2>Combien ça coûte ?</h2>
        <p className="ap-ip">
          Publier une demande et recevoir des offres est gratuit. Quand vous choisissez une offre, le détail du montant à
          payer, Protection REVIME comprise, est affiché avant le paiement : aucune surprise.
        </p>
      </section>
      <section className="ap-section ap-narrowtext">
        <h2>En cas de litige</h2>
        <ol className="ap-iol">
          <li>Vous cliquez sur « Signaler un problème » dans le suivi de la réparation, avant de valider.</li>
          <li>L’argent reste bloqué. Vous, le réparateur et REVIME échangez dans une conversation dédiée.</li>
          <li>REVIME prend une décision et vous l’explique.</li>
          <li>Si vous n’êtes pas d’accord, vous pouvez saisir gratuitement le médiateur de la consommation (CM2C).</li>
        </ol>
        <p className="ap-hint">
          Le détail est dans le document <Link href="/protection">Protection REVIME</Link>.
        </p>
      </section>
      <CtaBand title="Faites réparer en toute tranquillité" text="Le réparateur n’est payé qu’une fois la réparation validée." cta="Décrire ma panne" href="/publier" />
    </div>
  );
}
