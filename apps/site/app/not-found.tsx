import Link from 'next/link';

/** A real 404 (status 404), with the ways back to what people usually came for. */
export default function NotFound() {
  return (
    <div className="doc doc--plain">
      <h1 className="doc__title">Cette page n’existe pas</h1>
      <p>Le lien est peut-être ancien ou mal copié. Voici par où continuer :</p>
      <ul>
        <li><Link href="/publier">Décrire ma panne et recevoir des offres</Link></li>
        <li><Link href="/reparation">Tout ce qu’on répare</Link></li>
        <li><Link href="/guides">Les guides de panne</Link></li>
        <li><Link href="/reparateurs">Trouver un réparateur</Link></li>
        <li><Link href="/aide">Aide et questions</Link></li>
      </ul>
      <p>
        <Link href="/">Revenir à l’accueil</Link>
      </p>
    </div>
  );
}
