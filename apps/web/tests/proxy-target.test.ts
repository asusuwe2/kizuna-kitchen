import { describe, expect, it } from 'vitest';
import { resolveProxyTarget } from '../app/v1/[...path]/proxy-target';

describe('resolveProxyTarget', () => {
  it('uses the local API in development', () => {
    expect(resolveProxyTarget({ NODE_ENV: 'development' })).toBe('http://127.0.0.1:4000');
  });

  it('uses the production API when Railway has no target', () => {
    expect(resolveProxyTarget({ NODE_ENV: 'production' })).toBe(
      'https://kizunaapi-production.up.railway.app'
    );
  });

  it('does not retain a loopback target in production', () => {
    expect(
      resolveProxyTarget({
        NODE_ENV: 'production',
        API_PROXY_TARGET: 'http://127.0.0.1:4000/'
      })
    ).toBe('https://kizunaapi-production.up.railway.app');
  });

  it('preserves a configured remote target', () => {
    expect(
      resolveProxyTarget({
        NODE_ENV: 'production',
        API_PROXY_TARGET: 'https://api.example.com/'
      })
    ).toBe('https://api.example.com');
  });
});
