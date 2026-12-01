import 'server-only';
import { API_URL } from './site';

/**
 * Public API reads for server-rendered pages (fiches, category pages, sitemap). The content is in
 * the first HTML, so search engines and AI crawlers see it without running JavaScript.
 * `null` means « not found or API unavailable »: the page decides between a 404 and a fallback.
 */
export async function serverGet<T>(path: string, revalidate = 600): Promise<T | null> {
  try {
    const r = await fetch(`${API_URL}/api/v1${path}`, { next: { revalidate }, headers: { accept: 'application/json' } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

/** Distinguishes « this réparateur does not exist » (404) from « the API is down » (retry later). */
export async function serverGetStatus<T>(path: string, revalidate = 600): Promise<{ status: number; data: T | null }> {
  try {
    const r = await fetch(`${API_URL}/api/v1${path}`, { next: { revalidate }, headers: { accept: 'application/json' } });
    return { status: r.status, data: r.ok ? ((await r.json()) as T) : null };
  } catch {
    return { status: 0, data: null };
  }
}
