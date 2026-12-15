export function resolveApiBase(env: Record<string, string | undefined> = process.env) {
  if (env.NODE_ENV === 'production') return '/v1';
  return env.NEXT_PUBLIC_API_URL?.trim() || '/v1';
}

export const API_BASE = resolveApiBase();

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
};

/** Calls the NestJS API with the httpOnly session cookie attached. */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    cache: 'no-store',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const payload = data as { message?: string | string[] } | null;
    const message = Array.isArray(payload?.message) ? payload?.message[0] : payload?.message;
    throw new ApiError(response.status, message ?? 'Permintaan gagal diproses.');
  }

  return data as T;
}
