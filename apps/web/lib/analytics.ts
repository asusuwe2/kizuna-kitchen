export function trackEvent(name: string, props?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  // eslint-disable-next-line no-console
  console.info('[analytics]', name, props ?? {});
}

export function captureError(err: unknown, context?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  // eslint-disable-next-line no-console
  console.error('[error]', err, context ?? {});
}