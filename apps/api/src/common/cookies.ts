import { ForbiddenException } from '@nestjs/common';

/** Cookie names + helpers shared by the auth controller and services. */
export const ACCESS_COOKIE = 'kk_access';
export const REFRESH_COOKIE = 'kk_refresh';
export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;

export interface CookieResponse {
  cookie: (name: string, value: string, options?: Record<string, unknown>) => void;
  clearCookie: (name: string, options?: Record<string, unknown>) => void;
}

export interface CookieRequest {
  headers: Record<string, string | string[] | undefined>;
}

function sameSite(): 'lax' | 'strict' | 'none' {
  const value = (process.env.COOKIE_SAMESITE ?? 'lax').toLowerCase();
  return value === 'strict' || value === 'none' ? value : 'lax';
}

/** Secure is on in production, or explicitly forced. SameSite=None requires it. */
function isSecure(): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return process.env.NODE_ENV === 'production';
}

function attributes(path: string) {
  const sameSiteValue = sameSite();
  return {
    httpOnly: true,
    secure: isSecure() || sameSiteValue === 'none',
    sameSite: sameSiteValue,
    path,
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {})
  };
}

export function setAuthCookies(res: CookieResponse, tokens: { accessToken: string; refreshToken: string }) {
  // Access travels on every API route; refresh is scoped to the auth namespace only.
  res.cookie(ACCESS_COOKIE, tokens.accessToken, { ...attributes('/'), maxAge: ACCESS_TTL_SECONDS * 1000 });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...attributes('/v1/auth'),
    maxAge: REFRESH_TTL_SECONDS * 1000
  });
}

export function clearAuthCookies(res: CookieResponse) {
  res.clearCookie(ACCESS_COOKIE, attributes('/'));
  res.clearCookie(REFRESH_COOKIE, attributes('/v1/auth'));
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export function requestCookie(req: CookieRequest, name: string): string | undefined {
  const header = req.headers.cookie;
  return readCookie(Array.isArray(header) ? header.join('; ') : header, name);
}

/**
 * Lightweight CSRF defence for cookie-authenticated mutations: when a browser
 * sends Origin, it must belong to WEB_ORIGIN. Requests without Origin (curl,
 * mobile clients) are allowed and still require a valid cookie.
 */
export function assertSameOrigin(req: CookieRequest) {
  const origin = req.headers.origin;
  if (Array.isArray(origin) || !origin) return;
  const allowed = (process.env.WEB_ORIGIN ?? 'http://127.0.0.1:3000,http://localhost:3000').split(',').map((value) => value.trim());
  if (!allowed.includes(origin)) throw new ForbiddenException('Origin tidak diizinkan');
}
