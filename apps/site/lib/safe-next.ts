/**
 * Where to go after login / signup / verification (`?suite=`): a path on this site only.
 * Refuses `//host`, `/\host` and any backslash or control character, which browsers read as
 * another site (open redirect).
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith('/')) return null;
  if (raw.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(raw)) return null;
  try {
    const u = new URL(raw, 'https://revime.invalid');
    if (u.origin !== 'https://revime.invalid') return null;
    return u.pathname + u.search + u.hash;
  } catch {
    return null;
  }
}
