import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '../../../lib/seo';
import { SUPPORT_EMAIL } from '../../../lib/documents';
import { ManageCookiesLink } from '../../../components/consent/CookieBanner';

export const metadata: Metadata = buildMetadata({
  title: 'Cookies et mesure d’audience',
  description: 'Les cookies utilisés sur revime.fr, la mesure d’audience sans cookie, et comment gérer vos choix.',
  path: '/cookies',
});

/**
 * The site's own cookie notice (the app's privacy policy, shared word for word, does not cover the
 * website). Keep the tables in step with components/consent/consent.ts when a tracker is added.
 */
export default function CookiesPage() {
  return (
    <article className="doc">
      <h1 className="doc__title">Cookies et mesure d’audience</h1>
      <p>Mise à jour le 1er décembre 2026.</p>

      <h2>Ce qu’est un cookie</h2>
      <p>
        Un cookie est un petit fichier déposé sur votre appareil quand vous visitez un site. Certains sont indispensables au
        fonctionnement du site ; les autres ne sont utilisés qu’avec votre accord, que vous pouvez retirer à tout moment.
      </p>

      <h2>Les cookies indispensables</h2>
      <p>Ils ne demandent pas votre accord, car le site ne peut pas fonctionner sans eux.</p>
      <ul>
        <li><strong>Connexion</strong> : garder votre session ouverte et sécuriser votre compte (REVIME).</li>
        <li><strong>Paiement</strong> : prévenir la fraude lors du paiement par carte (Stripe, uniquement sur les pages de paiement).</li>
        <li><strong>Vos choix</strong> : mémoriser vos préférences sur les cookies, pendant 6 mois.</li>
      </ul>

      <h2>La mesure d’audience sans cookie</h2>
      <p>
        Nous utilisons Umami pour compter les visites (pages vues, provenance, type d’appareil). Umami ne dépose aucun cookie,
        ne conserve pas d’identifiant d’un jour à l’autre et ne permet pas de vous suivre sur d’autres sites. Les données sont
        anonymes et agrégées.
      </p>

      <h2>Les cookies soumis à votre accord</h2>
      <p>
        Si nous ajoutons des outils de mesure détaillée, de publicité ou des contenus d’autres sites (vidéos), ils ne seront
        activés qu’après votre accord, catégorie par catégorie. Refuser est aussi simple qu’accepter, et votre choix est
        redemandé tous les 6 mois.
      </p>

      <h2>Changer vos choix</h2>
      <p>
        Vous pouvez modifier vos choix à tout moment : <ManageCookiesLink className="ck__manage" />. Vous pouvez aussi supprimer
        les cookies depuis les réglages de votre navigateur.
      </p>

      <h2>Vos droits</h2>
      <p>
        Pour toute question sur vos données, écrivez à <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Voir aussi notre{' '}
        <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>
    </article>
  );
}
