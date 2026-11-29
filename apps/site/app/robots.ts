import type { MetadataRoute } from 'next';
import { absoluteUrl } from '../lib/site';

/**
 * robots.txt. Decided 24/11/2026: search engines AND AI crawlers (search and training) are
 * allowed; only private and technical paths are closed. CSS and JS are never blocked.
 *
 * Filter and sort parameters of the directory are blocked so crawlers do not explore endless
 * combinations (Google faceted-navigation guidance).
 */
export const PRIVATE_PATHS = [
  '/api/',
  '/profil',
  '/compte',
  '/connexion',
  '/inscription',
  '/mot-de-passe-oublie',
  '/nouveau-mot-de-passe',
  '/verification',
  '/messages',
  '/notifications',
  '/favoris',
  '/offres-recues',
  '/parametres',
  '/publier',
  '/mes-demandes',
  '/commandes',
  '/tableau-de-bord',
  '/mes-propositions',
  '/mes-missions',
  '/profil-pro',
  '/profil',
  '/statut-verification',
  '/entreprise',
  '/fiscalite',
  '/mode-reparateur',
  '/identite/',
  '/demandes/*/offre',
  '/commande/',
  '/paiement',
  '/pro/',
  '/parametres',
  '/avis/',
  '/*?*tri=',
  '/*?*filtre=',
];

export default function robots(): MetadataRoute.Robots {
  // Pré-production is never indexed: the real site will be revime.fr.
  if (process.env.NEXT_PUBLIC_PREPROD === '1') return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: PRIVATE_PATHS }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
