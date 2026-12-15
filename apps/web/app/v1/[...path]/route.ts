import type { NextRequest } from 'next/server';
import { resolveProxyTarget } from './proxy-target';

/**
 * Proxy same-origin /v1 -> NestJS API.
 * Dibaca saat request (runtime), jadi domain API bisa diganti tanpa build ulang.
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const TARGET = resolveProxyTarget();

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const url = new URL(request.url);
  const target = `${TARGET}/v1/${path.join('/')}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');
  headers.delete('accept-encoding');

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
      cache: 'no-store'
    });
  } catch (error) {
    console.error('[kizuna:web-proxy] API request failed', {
      target,
      method: request.method,
      path,
      error
    });
    return Response.json({ statusCode: 502, message: 'API tidak dapat dihubungi.' }, { status: 502 });
  }

  const out = new Headers();
  response.headers.forEach((value, key) => {
    if (key !== 'set-cookie' && key !== 'content-encoding' && key !== 'content-length' && key !== 'transfer-encoding') {
      out.set(key, value);
    }
  });
  const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
  for (const cookie of cookies) out.append('set-cookie', cookie);

  return new Response(response.body, { status: response.status, headers: out });
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
  proxy as OPTIONS,
  proxy as HEAD
};
