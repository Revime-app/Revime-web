'use client';

/**
 * Cookie consent, following the CNIL's guidelines (délibération 2020-091 and recommandation
 * 2020-092): refusing is as easy as accepting (same buttons, same weight, same place), nothing
 * optional runs before a choice, the choice is kept 6 months then asked again, and it can be
 * changed at any time from « Gérer les cookies » in the footer.
 *
 * Strictly necessary cookies (session, Stripe's anti-fraud during payment) and Umami (no cookie,
 * no lasting identifier) need no consent and are not listed as choices.
 *
 * HOW TO CONNECT A NEW TRACKER LATER
 * 1. Set its category's `enabled` to true below (or through its env variable).
 * 2. Load it only inside <ConsentGate category="…"> (components/consent/ConsentGate.tsx), or call
 *    `hasConsent('…')` before sending anything. The banner then appears on its own.
 * 3. Describe it on /cookies.
 */
export type ConsentCategory = 'audience' | 'marketing' | 'media';

export type CategoryInfo = { key: ConsentCategory; label: string; description: string; enabled: boolean };

export const CONSENT_CATEGORIES: CategoryInfo[] = [
  {
    key: 'audience',
    label: 'Mesure d’audience détaillée',
    description: 'Comprendre comment le site est utilisé au-delà des statistiques anonymes (par exemple Google Analytics).',
    enabled: process.env.NEXT_PUBLIC_CONSENT_AUDIENCE === '1',
  },
  {
    key: 'marketing',
    label: 'Publicité',
    description: 'Mesurer l’efficacité de nos publicités sur les réseaux sociaux et vous montrer des annonces adaptées (Meta, TikTok, Google Ads).',
    enabled: process.env.NEXT_PUBLIC_CONSENT_MARKETING === '1',
  },
  {
    key: 'media',
    label: 'Contenus externes',
    description: 'Afficher des vidéos et contenus d’autres sites (YouTube, Instagram) directement dans nos pages.',
    enabled: process.env.NEXT_PUBLIC_CONSENT_MEDIA === '1',
  },
];

/**
 * `NEXT_PUBLIC_CONSENT_PREVIEW=1` shows the banner with every category, to try it on the
 * pré-production before any tracker is connected.
 */
const PREVIEW = process.env.NEXT_PUBLIC_CONSENT_PREVIEW === '1';

export function activeCategories(): CategoryInfo[] {
  return CONSENT_CATEGORIES.filter((c) => c.enabled || PREVIEW);
}

export type ConsentChoice = { v: 1; at: string; choices: Record<ConsentCategory, boolean> };

const KEY = 'revime_consent';
/** CNIL: ask again after about 6 months. */
const MAX_AGE_DAYS = 182;
export const CONSENT_EVENT = 'revime:consent';
export const OPEN_EVENT = 'revime:consent-open';

export function readConsent(): ConsentChoice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as ConsentChoice;
    if (c.v !== 1 || !c.at) return null;
    if (Date.now() - new Date(c.at).getTime() > MAX_AGE_DAYS * 86_400_000) return null;
    return c;
  } catch {
    return null;
  }
}

export function saveConsent(choices: Record<ConsentCategory, boolean>): ConsentChoice {
  const c: ConsentChoice = { v: 1, at: new Date().toISOString(), choices };
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* private mode: the choice lasts for the visit */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
  return c;
}

/** True only after an explicit « yes » for this category. */
export function hasConsent(category: ConsentCategory): boolean {
  return readConsent()?.choices[category] === true;
}

/** Reopens the banner (footer link « Gérer les cookies »). */
export function openConsent(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export const allChoices = (value: boolean): Record<ConsentCategory, boolean> => ({ audience: value, marketing: value, media: value });
