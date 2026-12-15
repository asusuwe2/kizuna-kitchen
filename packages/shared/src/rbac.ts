/**
 * Katalog izin per peran (RBAC).
 * Dipakai panel owner, menu staf, dan penjagaan aksi di API.
 * Nilai yang disimpan adalah `key`. Label hanya untuk tampilan.
 */

export interface RbacRow {
  role: string;
  modules: string[];
}

export interface RbacModule {
  key: string;
  label: string;
  aliases: string[];
}

export const RBAC_MODULES: RbacModule[] = [
  { key: 'dashboard', label: 'Dashboard', aliases: ['ringkasan', 'ringkasan outlet', 'kpi'] },
  { key: 'menu', label: 'Menu', aliases: ['menu & resep'] },
  { key: 'outlet', label: 'Outlet', aliases: ['outlet & pengguna'] },
  { key: 'staff', label: 'SDM', aliases: ['karyawan', 'sdm'] },
  { key: 'marketing', label: 'Marketing', aliases: [] },
  { key: 'audit', label: 'Audit', aliases: ['audit log'] },
  { key: 'access', label: 'Akses', aliases: ['akses', 'izin'] },
  { key: 'pos', label: 'POS', aliases: ['pesanan', 'pos & meja'] },
  { key: 'table', label: 'Meja', aliases: [] },
  { key: 'reservation', label: 'Reservasi', aliases: [] },
  { key: 'kds', label: 'KDS', aliases: ['kitchen display', 'dapur'] },
  { key: 'recipe', label: 'Resep', aliases: [] },
  { key: 'prep', label: 'Prep', aliases: ['persiapan'] },
  { key: 'cashier', label: 'Kasir', aliases: ['pembayaran', 'kasir & pembayaran'] },
  { key: 'inventory', label: 'Inventory', aliases: ['stok'] },
  { key: 'po', label: 'PO', aliases: ['purchase order'] },
  { key: 'supplier', label: 'Supplier', aliases: ['pemasok'] },
  { key: 'opname', label: 'Opname', aliases: ['stock opname'] },
  { key: 'finance', label: 'Laporan keuangan', aliases: ['finance', 'keuangan'] },
  { key: 'report', label: 'Laporan', aliases: ['laporan outlet', 'penjualan'] },
  { key: 'manager', label: 'Manajemen outlet', aliases: ['manager'] },
  { key: 'approval', label: 'Approval', aliases: ['persetujuan'] },
  { key: 'logbook', label: 'Logbook', aliases: ['buku harian'] },
  { key: 'announcement', label: 'Pengumuman', aliases: ['announcement'] },
  { key: 'asset', label: 'Aset', aliases: ['asset'] },
  { key: 'checklist', label: 'Checklist', aliases: [] },
  { key: 'complaint', label: 'Komplain', aliases: ['keluhan'] },
  { key: 'schedule', label: 'Jadwal', aliases: ['jadwal shift', 'shift'] },
  { key: 'self', label: 'Self-service', aliases: ['self service', 'selfservice', 'selfsvc'] },
  { key: 'pin', label: 'Ganti PIN', aliases: ['pin', 'keamanan akun'] },
  { key: 'recruitment', label: 'Rekrutmen', aliases: ['pelamar'] },
  { key: 'payroll', label: 'Payroll', aliases: ['gaji'] },
  { key: 'attendance', label: 'Kehadiran', aliases: ['absensi'] },
  { key: 'contract', label: 'Kontrak', aliases: [] },
  { key: 'training', label: 'Pelatihan', aliases: ['training'] },
  { key: 'campaign', label: 'Kampanye', aliases: ['campaign'] },
  { key: 'promo', label: 'Promo', aliases: ['promosi'] },
  { key: 'content', label: 'Konten', aliases: ['content'] },
  { key: 'review', label: 'Ulasan', aliases: ['review'] },
  { key: 'audience', label: 'Audiens', aliases: ['audiens'] }
];

const BY_KEY = new Map(RBAC_MODULES.map((row) => [row.key, row]));
const BY_ALIAS = new Map<string, string>();
for (const row of RBAC_MODULES) {
  BY_ALIAS.set(row.key, row.key);
  BY_ALIAS.set(row.label.toLowerCase(), row.key);
  for (const alias of row.aliases) BY_ALIAS.set(alias.toLowerCase(), row.key);
}

export const MODULE_LABEL: Record<string, string> = Object.fromEntries(
  RBAC_MODULES.map((row) => [row.key, row.label])
);

export function normalizeModule(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim().toLowerCase();
  if (!clean) return null;
  return BY_ALIAS.get(clean) ?? null;
}

/** Ubah label lama atau nama bebas menjadi daftar key yang sah. */
export function normalizeModules(values: unknown): string[] {
  const list = Array.isArray(values) ? values : [];
  const out: string[] = [];
  for (const value of list) {
    const key = normalizeModule(value);
    if (key && !out.includes(key)) out.push(key);
  }
  return out;
}

export function moduleLabel(key: string): string {
  return MODULE_LABEL[key] ?? key;
}

/** Izin bawaan per peran, dipakai saat data lama belum punya baris peran itu. */
export const RBAC_DEFAULT: Record<string, string[]> = {
  owner: ['dashboard', 'menu', 'outlet', 'staff', 'marketing', 'audit', 'access'],
  hrd: ['staff', 'recruitment', 'payroll', 'attendance', 'contract', 'training'],
  marketing: ['campaign', 'promo', 'content', 'review', 'audience'],
  manajer: [
    'dashboard', 'pos', 'table', 'reservation', 'kds', 'cashier', 'inventory', 'finance',
    'report', 'manager', 'approval', 'logbook', 'announcement', 'asset', 'checklist',
    'complaint', 'schedule', 'self', 'pin', 'staff'
  ],
  waiter: ['pos', 'table', 'reservation', 'logbook', 'checklist', 'complaint', 'schedule', 'self', 'pin'],
  kasir: ['pos', 'table', 'reservation', 'cashier', 'logbook', 'checklist', 'complaint', 'schedule', 'self', 'pin'],
  chef: ['kds', 'recipe', 'prep', 'logbook', 'checklist', 'schedule', 'self', 'pin'],
  inventory: ['inventory', 'po', 'supplier', 'opname', 'logbook', 'schedule', 'self', 'pin'],
  finance: ['finance', 'cashier', 'approval', 'logbook', 'schedule', 'self', 'pin']
};

export function defaultModulesFor(role: string): string[] {
  return RBAC_DEFAULT[role] ?? [];
}

/** Daftar key modul milik satu peran dari baris RBAC; kembali ke bawaan bila kosong. */
export function modulesForRole(role: string, rows: RbacRow[]): string[] {
  const row = rows.find((item) => item.role === role);
  if (!row) return defaultModulesFor(role);
  return normalizeModules(row.modules);
}

export function hasModule(role: string, moduleKey: string, rows: RbacRow[]): boolean {
  return modulesForRole(role, rows).includes(moduleKey);
}

export function isKnownModule(key: string): boolean {
  return BY_KEY.has(key);
}
