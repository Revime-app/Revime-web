'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OPEN_EVENT, activeCategories, allChoices, readConsent, saveConsent, type ConsentCategory } from './consent';
import './cookies.css';

/**
 * The consent banner. Shown only when at least one optional category is connected (or in
 * preview), until the visitor chooses. Same-weight « Tout refuser » and « Tout accepter », a
 * « Personnaliser » panel with one switch per category, and nothing optional runs before a choice.
 */
export function CookieBanner() {
  const cats = activeCategories();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState<Record<ConsentCategory, boolean>>(allChoices(false));

  useEffect(() => {
    if (cats.length === 0) return;
    const saved = readConsent();
    if (!saved) setOpen(true);
    else setChoices(saved.choices);
    const reopen = () => {
      const s = readConsent();
      if (s) setChoices(s.choices);
      setCustom(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!open || cats.length === 0) return null;

  const decide = (c: Record<ConsentCategory, boolean>) => {
    saveConsent(c);
    setChoices(c);
    setOpen(false);
    setCustom(false);
  };

  return (
    <div className="ck" role="dialog" aria-modal="false" aria-labelledby="ck-title" aria-describedby="ck-text">
      <div className="ck__box">
        <h2 id="ck-title">Vos choix sur les cookies</h2>
        <p id="ck-text">
          REVIME utilise des cookies indispensables au fonctionnement du site (connexion, paiement sécurisé) et des statistiques
          anonymes sans cookie. Avec votre accord, nous aimerions aussi utiliser quelques cookies optionnels. Vous pouvez changer
          d’avis à tout moment depuis « Gérer les cookies » en bas de page. <Link href="/cookies">En savoir plus</Link>
        </p>

        {custom && (
          <ul className="ck__list">
            <li>
              <div>
                <strong>Indispensables</strong>
                <span>Connexion à votre compte, sécurité du paiement, mémorisation de ce choix.</span>
              </div>
              <span className="ck__always">Toujours actifs</span>
            </li>
            {cats.map((c) => (
              <li key={c.key}>
                <div>
                  <strong id={`ck-${c.key}`}>{c.label}</strong>
                  <span>{c.description}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={choices[c.key]}
                  aria-labelledby={`ck-${c.key}`}
                  className="ck__switch"
                  onClick={() => setChoices((p) => ({ ...p, [c.key]: !p[c.key] }))}
                >
                  <span />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="ck__actions">
          <button type="button" className="ck__btn" onClick={() => decide(allChoices(false))}>Tout refuser</button>
          {custom ? (
            <button type="button" className="ck__btn" onClick={() => decide(choices)}>Enregistrer mes choix</button>
          ) : (
            <button type="button" className="ck__btn ck__btn--link" onClick={() => setCustom(true)}>Personnaliser</button>
          )}
          <button type="button" className="ck__btn" onClick={() => decide(allChoices(true))}>Tout accepter</button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function ManageCookiesLink({ className }: { className?: string }) {
  if (activeCategories().length === 0) return <Link href="/cookies" className={className}>Cookies</Link>;
  return (
    <button type="button" className={className ?? 'ck__manage'} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Gérer les cookies
    </button>
  );
}
