import * as Sentry from '@sentry/nextjs';
import { scrubMonitoringEvent } from '@revime/shared';

/** Erreurs côté serveur du site vers Sentry (projet revime-web). Éteint sans NEXT_PUBLIC_SENTRY_DSN. */
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: 'production',
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: (event) => scrubMonitoringEvent(event),
    beforeBreadcrumb: (breadcrumb) => scrubMonitoringEvent(breadcrumb),
  });
}

export const onRequestError = Sentry.captureRequestError;
