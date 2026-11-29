'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { VERIFIED_BADGE_LABEL, type DirectoryCardDto, type PublicDemandeView } from '@revime/shared';
import { useApi } from '../../lib/client/use-api';
import { Huge } from '../app/huge';
import { ago, initials } from '../app/ui';
import { SAMPLE_DEMANDES, SAMPLE_REPAIRERS, SAMPLE_TICKER, SHOW_SAMPLE } from './home-sample';

/** The objects people repair most, each opening the demande form with its category chosen. */
const TILES: { label: string; icon: string; slug?: string }[] = [
  { label: 'Téléphone', icon: 'SmartPhone01', slug: 'smartphone' },
  { label: 'Ordinateur', icon: 'Laptop', slug: 'ordinateur' },
  { label: 'Électro­mé­nager', icon: 'WashingMachine', slug: 'petit-electromenager' },
  { label: 'Vélo', icon: 'Bicycle01', slug: 'velos' },
  { label: 'Trottinette', icon: 'Scooter01', slug: 'trottinettes-electriques' },
  { label: 'Télé, son', icon: 'Tv01', slug: 'televisions' },
  { label: 'Console', icon: 'GameController01', slug: 'console' },
  { label: 'Montre', icon: 'SmartWatch01', slug: 'montres-bijoux' },
  { label: 'Meuble', icon: 'Sofa01', slug: 'meubles' },
  { label: 'Vêtements', icon: 'TShirt', slug: 'vetements' },
  { label: 'Autre', icon: 'Grid02' },
];

/** « Qu’est-ce qui est en panne ? »: pick the object, give the postcode, go to the form. */
export function HomeQuickStart() {
  const router = useRouter();
  const [picked, setPicked] = useState(0);
  const [cp, setCp] = useState('');
  const recent = useApi<PublicDemandeView[]>('/demandes/browse');
  const live = (recent.data ?? []).slice(0, 3).map((d) => ({ when: ago(d.createdAt), what: d.title, where: d.locationLabel, offers: '' }));
  const ticker = live.length > 0 ? live : SHOW_SAMPLE ? SAMPLE_TICKER : [];
  const go = () => {
    const slug = TILES[picked]?.slug;
    router.push(slug ? `/publier?categorie=${slug}` : '/publier');
  };
  return (
    <form
      className="hm-quick"
      aria-labelledby="hm-quick-title"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <div className="hm-quick__head">
        <h2 id="hm-quick-title">Qu’est-ce qui est en panne ?</h2>
        <span>Gratuit, environ 2 minutes</span>
      </div>
      <div className="hm-tiles" role="group" aria-label="Type d’objet">
        {TILES.map((t, i) => (
          <button key={t.label} type="button" className="hm-tile" aria-pressed={i === picked} onClick={() => setPicked(i)}>
            <span className="hm-tile__icon">
              <Huge name={t.icon} size={26} />
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <div className="hm-quick__row">
        <label className="hm-field hm-field--icon">
          <Huge name="Location01" size={22} />
          <input
            inputMode="numeric"
            maxLength={5}
            placeholder="Votre code postal"
            aria-label="Code postal"
            value={cp}
            onChange={(e) => setCp(e.target.value.replace(/\D/g, ''))}
          />
        </label>
        <button className="hm-btn hm-btn--red hm-quick__go">Publier ma demande</button>
      </div>
      {ticker.length > 0 && (
        <div className="hm-ticker" aria-live="off">
          {ticker.map((t, i) => (
            <p key={i} className={`hm-cyc hm-c${i}`}>
              <span className="hm-dot" />
              <span>
                <strong>{t.what}</strong> · {t.where}
                {t.offers && ` · ${t.offers}`} <em>{t.when}</em>
              </span>
            </p>
          ))}
        </div>
      )}
    </form>
  );
}

function Stars() {
  return (
    <span className="hm-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width="14" height="14">
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

/** Verified réparateurs: the real best-rated ones; the example cards only on pre-production. */
export function HomeRepairers() {
  const api = useApi<DirectoryCardDto[]>('/repairers?sort=note');
  const real = (api.data ?? []).slice(0, 4);
  if (real.length === 0 && !SHOW_SAMPLE) return null;
  return (
    <section className="hm-in hm-sec">
      <div className="hm-head">
        <div>
          <h2>Des réparateurs vérifiés, notés par leurs clients</h2>
          <p>Identité contrôlée, SIRET vérifié pour les pros, avis laissés uniquement après une vraie réparation.</p>
        </div>
        <Link href="/reparateurs" className="hm-more">
          Voir tous les réparateurs <Huge name="ArrowRight01" size={18} />
        </Link>
      </div>
      <div className="hm-grid4">
        {real.length > 0
          ? real.map((r) => (
              <Link key={r.userId} href={`/reparateurs/${r.userId}`} className="hm-rep hm-lift">
                <span className="hm-rep__photo">
                  {r.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.avatarUrl} alt="" loading="lazy" />
                  ) : (
                    <span className="hm-rep__initials">{initials(r.displayName)}</span>
                  )}
                  {r.verifiedBadge && (
                    <span className="hm-rep__badge">
                      <Huge name="CheckmarkBadge01" size={14} /> {VERIFIED_BADGE_LABEL[r.verifiedBadge]}
                    </span>
                  )}
                </span>
                <span className="hm-rep__body">
                  <strong>{r.displayName}</strong>
                  <span className="hm-muted">
                    <Huge name="Location01" size={15} /> {r.serviceAreaLabel ?? 'Zone non précisée'}
                  </span>
                  {r.rating !== null && (
                    <span className="hm-rate">
                      <Stars /> <strong>{r.rating.toFixed(1).replace('.', ',')}</strong> <span className="hm-muted">({r.reviewCount} avis)</span>
                    </span>
                  )}
                  <span className="hm-btn hm-btn--line">Voir le profil</span>
                </span>
              </Link>
            ))
          : SAMPLE_REPAIRERS.map((r) => (
              <div key={r.name} className="hm-rep hm-lift">
                <span className="hm-rep__photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.img} alt="" loading="lazy" />
                  <span className="hm-rep__badge">
                    <Huge name="CheckmarkBadge01" size={14} /> {r.badge}
                  </span>
                </span>
                <span className="hm-rep__body">
                  <strong>{r.name}</strong>
                  <span>{r.specialty}</span>
                  <span className="hm-muted">
                    <Huge name="Location01" size={15} /> {r.city} · {r.reply}
                  </span>
                  <span className="hm-rate">
                    <Stars /> <strong>{r.rating}</strong> <span className="hm-muted">({r.reviews} avis)</span>
                  </span>
                  <span className="hm-btn hm-btn--line">Voir le profil</span>
                </span>
              </div>
            ))}
      </div>
    </section>
  );
}

/** « Publiées cette semaine »: real public demandes, then the card inviting to publish. */
export function HomeDemandes() {
  const api = useApi<PublicDemandeView[]>('/demandes/browse');
  const real = (api.data ?? []).slice(0, 3);
  if (real.length === 0 && !SHOW_SAMPLE) return null;
  const cards =
    real.length > 0
      ? real.map((d) => ({ img: d.photos[0] ?? null, category: d.category.labelFr, where: d.locationLabel, title: d.title, offers: ago(d.createdAt) }))
      : SAMPLE_DEMANDES;
  return (
    <div className="hm-band hm-band--grey">
      <section className="hm-in hm-sec">
        <div className="hm-head">
          <h2>Publiées cette semaine</h2>
          <Link href="/demandes" className="hm-more">
            Voir les demandes en cours <Huge name="ArrowRight01" size={18} />
          </Link>
        </div>
        <div className="hm-grid4">
          {cards.map((c) => (
            <Link key={c.title} href="/demandes" className="hm-dem hm-lift hm-zoom">
              <span className="hm-dem__photo">
                {c.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.img} alt="" loading="lazy" />
                ) : (
                  <Huge name="Wrench01" size={32} />
                )}
              </span>
              <span className="hm-dem__body">
                <span className="hm-muted">
                  {c.category} · {c.where}
                </span>
                <strong>{c.title}</strong>
                <span className="hm-pill">{c.offers}</span>
              </span>
            </Link>
          ))}
          <Link href="/publier" className="hm-yours hm-lift">
            <span className="hm-yours__icon hm-pulse">
              <Huge name="Camera01" size={28} />
            </span>
            <strong>Votre objet ici ?</strong>
            <span>Une photo, la panne, c’est publié.</span>
            <span className="hm-yours__cta">
              Publier ma demande <Huge name="ArrowRight01" size={18} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
