/**
 * Breakdown guides (« avant d'appeler »), one per search people actually make (DataForSEO, France,
 * 23/11/2026: « écran pc noir », « changer pile montre », « détartrer machine à café »…).
 *
 * Written by the REVIME team and signed as such: a guide is never attributed to a réparateur who
 * did not write it (Google treats invented authors as very low quality, and it would mislead the
 * reader). When a réparateur writes or reviews one, add him in `reviewedBy`.
 *
 * Each guide answers first, gives a symptom table, safe checks in order, the safety limits, when to
 * call a réparateur, a short FAQ and what to write in the demande. No prices: those come only from
 * real demandes, on the object pages.
 */
import { ELECTROMENAGER_GUIDES } from './electromenager';
import { HIGH_TECH_GUIDES } from './high-tech';
import { MAISON_MODE_MOBILITE_GUIDES } from './maison-mode-mobilite';
import type { Guide } from './types';

export type { Guide, GuideRow, GuideSection } from './types';

export const GUIDES: Guide[] = [...HIGH_TECH_GUIDES, ...ELECTROMENAGER_GUIDES, ...MAISON_MODE_MOBILITE_GUIDES];

/** The three shown on the home page. */
export const FEATURED_GUIDES = ['ecran-pc-noir', 'manette-qui-derive', 'machine-a-laver-fuit'].map((s) => GUIDES.find((g) => g.slug === s)!).filter(Boolean);

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Guides about the same object page, for « Autres guides » and the object pages. */
export const guidesFor = (objectSlug: string) => GUIDES.filter((g) => g.objectSlug === objectSlug);
