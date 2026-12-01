import { describe, expect, it } from 'vitest';
import { isSafeApiPath } from '../lib/client/api';

describe('isSafeApiPath', () => {
  it('accepts normal paths', () => {
    expect(isSafeApiPath('/demandes/abc-123')).toBe(true);
    expect(isSafeApiPath('/demandes?matching=1&page=2')).toBe(true);
    expect(isSafeApiPath('/commandes/cm1/shipping-address')).toBe(true);
  });
  it('refuses traversal and tricks', () => {
    for (const p of ['/demandes/../users/me', '/demandes/..%2fusers', '/demandes/%2e%2e/users', '//evil.com', 'demandes', '/a\\b', '/a/./b', '/a%5cb', '/x%3fy']) {
      expect(isSafeApiPath(p), p).toBe(false);
    }
  });
});
