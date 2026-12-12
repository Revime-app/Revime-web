import { NextResponse, type NextRequest } from 'next/server';

/**
 * `/api/*` is proxied to the API by next.config.ts (rewrites), so the API sees this server's
 * address for every visitor. Here we pass on the visitor's real address: `cf-connecting-ip`,
 * set by Cloudflare in front of this site (a value the visitor cannot choose), with the secret
 * shared with the API (`SITE_PROXY_SECRET`, server-side only). The API trusts the address only
 * when the secret matches (apps/api/src/auth/site-client-ip.ts in the Revime repo). Headers of
 * the same name sent by the browser are always dropped.
 */
export function proxy(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.delete('x-revime-client-ip');
  headers.delete('x-revime-proxy-secret');
  const ip = req.headers.get('cf-connecting-ip');
  const secret = process.env.SITE_PROXY_SECRET;
  if (ip && secret) {
    headers.set('x-revime-client-ip', ip);
    headers.set('x-revime-proxy-secret', secret);
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ['/api/:path*'] };
