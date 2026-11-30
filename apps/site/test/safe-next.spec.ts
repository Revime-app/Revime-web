import { describe, expect, it } from 'vitest';
import { safeNext } from '../lib/safe-next';

describe('safeNext', () => {
  it('keeps a path on this site', () => {
    expect(safeNext('/mes-demandes/1?x=2#a')).toBe('/mes-demandes/1?x=2#a');
  });
  it('refuses other sites', () => {
    for (const bad of ['https://evil.com', '//evil.com', '/\\evil.com', '/\\/evil.com', '\\\\evil.com', 'javascript:alert(1)', '/\tevil', '']) {
      expect(safeNext(bad)).toBeNull();
    }
    expect(safeNext(null)).toBeNull();
  });
});
