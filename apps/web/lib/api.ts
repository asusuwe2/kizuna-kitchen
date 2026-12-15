export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '/v1';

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

/**
 * Endpoint yang 401-nya "wajar" (PIN salah, dll) — jangan memicu refresh.
 * /auth/session sengaja TIDAK di sini: user yang kembali setelah access token
 * habis harus di-refresh diam-diam, bukan ditendang ke login.
 */
const NO_REFRESH_PREFIXES = [
  '/auth/refresh',
  '/auth/pin', // /auth/pin/staff & /auth/pin/customer
  '/auth/login',
  '/auth/register',
  '/auth/logout'
];

const STAFF_SECTIONS = new Set(['staff', 'owner', 'hrd', 'marketing']);

/** Single-flight: banyak modul 401 bersamaan → cukup SATU panggilan refresh.
 *  Penting karena refresh Anda me-rotasi token — refresh paralel bisa saling membatalkan. */
let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  refreshInFlight ??= fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store'
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

/** Sesi benar-benar habis → bersihkan state staf & balik ke login.
 *  Hanya di browser dan hanya di route staf/HQ, supaya halaman pelanggan
 *  tidak "dibajak" ke portal karyawan. */
function handleSessionExpired(): void {
  if (typeof window === 'undefined') return;
  const [, locale = 'id', section = ''] = window.location.pathname.split('/');
  if (!STAFF_SECTIONS.has(section)) return;
  try {
    window.localStorage.removeItem('kk-staff'); // store zustand persist
  } catch {
    /* storage diblokir — abaikan */
  }
  window.location.replace(`/${locale}/staff/login`);
}

/** Calls the NestJS API with the httpOnly session cookie attached.
 *  401 → coba refresh sekali → ulangi request. Gagal refresh → sesi berakhir. */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const send = () =>
    fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });

  let response = await send();

  const canRefresh =
    typeof window !== 'undefined' && // di server (RSC) tidak ada cookie browser — skip
    !NO_REFRESH_PREFIXES.some((prefix) => path.startsWith(prefix));

  if (response.status === 401 && canRefresh) {
    if (await refreshSession()) {
      response = await send(); // ulangi SEKALI dengan cookie baru
    }
    if (response.status === 401) {
      handleSessionExpired();
      throw new ApiError(401, 'Sesi berakhir. Silakan masuk lagi.');
    }
  }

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
