/**
 * Links and backgrounds built from what the API returns (photos, documents, tracking pages).
 * Only http(s) is allowed, so a stored `javascript:` or `data:` value can never run when clicked.
 */
export function safeHref(u: string | null | undefined): string | undefined {
  if (!u) return undefined;
  try {
    const url = new URL(u, 'https://revime.fr');
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** A CSS `url()` that a quote or parenthesis in the address cannot break out of. */
export function cssUrl(u: string | null | undefined): string | undefined {
  const safe = safeHref(u);
  return safe ? `url(${JSON.stringify(safe)})` : undefined;
}
