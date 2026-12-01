import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '../../../lib/guides';
import { buildMetadata } from '../../../lib/seo';
import { Crumb, EndCta } from '../../../components/v3/ui';
import { ObjectIllustration } from '../../../components/v3/ObjectIllustration';
import './guides.css';

export const metadata: Metadata = buildMetadata({
  title: 'Guides de panne : les vérifications avant de faire réparer',
  description: 'Ordinateur qui ne charge plus, trottinette qui ne démarre plus, manette qui dérive : les vérifications simples avant de faire réparer.',
  path: '/guides',
});

export default function GuidesIndex() {
  return (
    <div className="v3 v3-guide">
      <section className="in sec">
        <Crumb here="Guides de panne" path="/guides" />
        <h1 style={{ marginTop: 16 }}>Avant d’appeler : nos guides de panne</h1>
        <p className="lead" style={{ maxWidth: 720, marginTop: 10 }}>Les vérifications simples et sans risque à faire avant de publier une demande. Parfois, elles suffisent.</p>
        <ul className="g-list">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="g-card card lift">
                <ObjectIllustration name={g.illustration} />
                <span>
                  <em>{g.category}</em>
                  <strong>{g.title}</strong>
                  <small>Par l’équipe REVIME · {g.minutes} min de lecture</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <EndCta title="Ça ne suffit pas ?" sub="Décrivez la panne : les réparateurs vérifiés de votre zone vous envoient leurs offres." />
    </div>
  );
}
