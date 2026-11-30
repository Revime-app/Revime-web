import type { NextConfig } from 'next';
import { HTML_LIMITED_BOTS } from './lib/bots';

/**
 * The browser only ever calls revime.fr. `/api/*` (Better Auth under /api/auth, the REST API
 * under /api/v1) is proxied to the API server, so session cookies are first-party on revime.fr
 * and the API needs no CORS entry for the site.
 */
const API_URL = (process.env.API_URL ?? 'https://api.revime.fr').replace(/\/+$/, '');

const config: NextConfig = {
  // AI crawlers do not run JavaScript: give them complete <head> metadata (lib/bots.ts).
  htmlLimitedBots: HTML_LIMITED_BOTS,
  poweredByHeader: false,
  /**
   * Security headers on every page: no framing by another site (clickjacking on the payment page),
   * HTTPS only, no MIME sniffing, no full URL sent to other sites, no camera/micro/location.
   * A full script CSP would have to list Stripe, Umami and the inline JSON-LD; this one only does
   * what cannot break anything.
   */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=(self "https://js.stripe.com")' },
        ],
      },
    ];
  },
  // Addresses of the first web version (24/11/2026), kept working.
  async redirects() {
    return [
      { source: '/accueil', destination: '/', permanent: true },
      { source: '/demande/:id', destination: '/mes-demandes/:id', permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
};

export default config;
