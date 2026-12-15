const LOCAL_TARGET = 'http://127.0.0.1:4000';
const RAILWAY_API_TARGET = 'https://kizunaapi-production.up.railway.app';

function isLoopbackTarget(target: string) {
  try {
    const url = new URL(target);
    return url.hostname === '127.0.0.1' || url.hostname === 'localhost';
  } catch {
    return false;
  }
}

export function resolveProxyTarget(env: NodeJS.ProcessEnv = process.env) {
  const configured = env.API_PROXY_TARGET?.trim();
  const isProduction = env.NODE_ENV === 'production';

  if (configured && !(isProduction && isLoopbackTarget(configured))) {
    return configured.replace(/\/+$/, '');
  }

  return (isProduction ? RAILWAY_API_TARGET : LOCAL_TARGET).replace(/\/+$/, '');
}
