import { describe, expect, it } from 'vitest';
import { resolveApiBase } from '../lib/api';

describe('resolveApiBase', () => {
  it('uses the same-origin proxy in production', () => {
    expect(
      resolveApiBase({
        NODE_ENV: 'production',
        NEXT_PUBLIC_API_URL: 'https://kizunaapi-production.up.railway.app/v1'
      })
    ).toBe('/v1');
  });

  it('preserves a configured direct API in development', () => {
    expect(
      resolveApiBase({
        NODE_ENV: 'development',
        NEXT_PUBLIC_API_URL: 'http://127.0.0.1:4000/v1'
      })
    ).toBe('http://127.0.0.1:4000/v1');
  });

  it('defaults to the same-origin proxy', () => {
    expect(resolveApiBase({ NODE_ENV: 'development' })).toBe('/v1');
  });
});
