import * as Sentry from '@sentry/nextjs';
import { scrubMonitoringEvent } from '@revime/shared';

/**
 * Erreurs du navigateur vers Sentry (projet revime-web, 14/12/2026).
 * Éteint sans NEXT_PUBLIC_SENTRY_DSN (dev, pré-prod). Aucune donnée personnelle : pas de PII,
 * pas de replay, pas de cookie, et chaque événement passe par scrubMonitoringEvent comme dans
 * l'appli et l'API.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
if (dsn) {
  Sentry.init({
    dsn,
    environment: 'production',
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: (event) => scrubMonitoringEvent(event),
    beforeBreadcrumb: (breadcrumb) => scrubMonitoringEvent(breadcrumb),
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
