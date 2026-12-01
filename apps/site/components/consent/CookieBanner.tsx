'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OPEN_EVENT, activeCategories, allChoices, readConsent, saveConsent, type ConsentCategory } from './consent';
import './cookies.css';

/**
 * The consent banner (owner's choice, 1/12/2026: « Accepter » highlighted, refusal as a
 * « Continuer sans accepter » link, as on La Centrale). Shown only when at least one optional
 * category is connected (or in preview), until the visitor chooses. « Préférences » opens one
 * switch per category, all off by default, and nothing optional runs before a choice.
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
        {/* CNIL: « Continuer sans accepter » is a valid way to refuse if it is visible and as quick as
            accepting. Kept at the top, legible and underlined, one click like « Accepter ». */}
        <button type="button" className="ck__skip" onClick={() => decide(allChoices(false))}>
          Continuer sans accepter <span aria-hidden="true">→</span>
        </button>

        <div className="ck__head">
          <span className="ck__icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="40" height="40">
              <path d="M24 5a19 19 0 1 0 19 19 6 6 0 0 1-7-6 6 6 0 0 1-6-7 6 6 0 0 1-6-6Z" fill="#ffe3e8" stroke="#ff1f4b" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="17" cy="20" r="2.6" fill="#ff1f4b" />
              <circle cx="27" cy="30" r="2.6" fill="#ff1f4b" />
              <circle cx="17" cy="32" r="2" fill="#25324f" />
              <circle cx="31" cy="21" r="1.6" fill="#25324f" />
            </svg>
          </span>
          <div>
            <h2 id="ck-title">Un petit cookie ?</h2>
            <p id="ck-text">
              Nous utilisons des cookies pour faire fonctionner le site et, avec votre accord, pour mesurer nos publicités et
              améliorer votre expérience. Vous pouvez changer d’avis à tout moment depuis « Gérer les cookies ».{' '}
              <Link href="/cookies">En savoir plus</Link>
            </p>
          </div>
        </div>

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
          {custom ? (
            <button type="button" className="ck__btn ck__btn--ghost" onClick={() => decide(choices)}>Enregistrer mes choix</button>
          ) : (
            <button type="button" className="ck__btn ck__btn--ghost" onClick={() => setCustom(true)}>Préférences</button>
          )}
          <button type="button" className="ck__btn ck__btn--accept" onClick={() => decide(allChoices(true))}>Accepter et fermer</button>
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
