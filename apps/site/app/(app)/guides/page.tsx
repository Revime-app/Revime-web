import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '../../../lib/guides';
import { buildMetadata } from '../../../lib/seo';
import { Crumb, EndCta } from '../../../components/v3/ui';
import { ObjectIllustration } from '../../../components/v3/ObjectIllustration';
import './guides.css';

export const metadata: Metadata = buildMetadata({
  title: 'Guides de panne : les vérifications avant de faire réparer',
  description: 'Écran noir, lave-linge qui fuit, iPhone qui ne charge plus, montre, vélo : les vérifications simples et sans risque avant de faire réparer.',
  path: '/guides',
});

export default function GuidesIndex() {
  return (
    <div className="v3 v3-guide">
      <section className="in sec">
        <Crumb here="Guides de panne" path="/guides" />
        <h1 style={{ marginTop: 16 }}>Avant d’appeler : nos guides de panne</h1>
        <p className="lead" style={{ maxWidth: 720, marginTop: 10 }}>Les vérifications simples et sans risque à faire avant de publier une demande. Parfois, elles suffisent.</p>
        {[...new Set(GUIDES.map((g) => g.category))].map((cat) => (
          <div key={cat} className="g-group">
            <h2>{cat}</h2>
            <ul className="g-list">
              {GUIDES.filter((g) => g.category === cat).map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="g-card card lift">
                    <ObjectIllustration name={g.illustration} />
                    <span>
                      <strong>{g.title}</strong>
                      <small>{g.minutes} min de lecture</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <EndCta title="Ça ne suffit pas ?" sub="Décrivez la panne : les réparateurs vérifiés de votre zone vous envoient leurs offres." />
    </div>
  );
}
