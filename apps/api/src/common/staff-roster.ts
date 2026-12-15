/**
 * Satu sumber aturan nomor ID karyawan.
 * Dipakai dua tempat:
 *  - seed staf outlet di ops.ts (membuat ID KZ-<OUTLET>-<AWALAN><NN>)
 *  - validasi login di auth.ts (menolak ID di luar rentang seed)
 * Ubah daftar di sini saja, supaya keduanya tidak bisa berbeda.
 */
export type RosterRole = 'waiter' | 'kasir' | 'chef' | 'inventory' | 'manajer' | 'finance' | 'self';

export interface RosterGroup {
  role: RosterRole;
  jabatan: string;
  count: number;
  prefix: string;
}

/** Staf yang dibuat untuk setiap outlet. */
export const OUTLET_STAFF_GROUPS: RosterGroup[] = [
  { role: 'waiter', jabatan: 'Waiter', count: 11, prefix: 'WTR' },
  { role: 'kasir', jabatan: 'Kasir', count: 4, prefix: 'KSR' },
  { role: 'inventory', jabatan: 'Inventory', count: 3, prefix: 'INV' },
  { role: 'chef', jabatan: 'Chef', count: 1, prefix: 'CHF' },
  { role: 'chef', jabatan: 'Cook', count: 8, prefix: 'COK' },
  { role: 'self', jabatan: 'Steward', count: 4, prefix: 'STW' },
  { role: 'manajer', jabatan: 'Manajer', count: 1, prefix: 'MGR' },
  { role: 'manajer', jabatan: 'Supervisor', count: 1, prefix: 'SUP' },
  { role: 'finance', jabatan: 'Finance', count: 1, prefix: 'FIN' },
  { role: 'self', jabatan: 'Security', count: 2, prefix: 'SEC' }
];

/** Akun kantor pusat (KZ-HQ). Tidak diseed ke outlet, hanya dicatat rentangnya. */
export const HEAD_OFFICE_GROUPS: RosterGroup[] = [
  { role: 'manajer', jabatan: 'Owner', count: 9, prefix: 'OWN' },
  { role: 'self', jabatan: 'HRD', count: 9, prefix: 'HRD' },
  { role: 'self', jabatan: 'Marketing', count: 9, prefix: 'MKT' }
];

export const ROSTER_GROUPS: RosterGroup[] = [...OUTLET_STAFF_GROUPS, ...HEAD_OFFICE_GROUPS];

/** Batas nomor tertinggi per awalan, dihitung dari daftar grup di atas. */
export const SEEDED_NUMBER_LIMITS: Record<string, number> = ROSTER_GROUPS.reduce<Record<string, number>>((acc, group) => {
  acc[group.prefix] = Math.max(acc[group.prefix] ?? 0, group.count);
  return acc;
}, {});

/** ID seperti KZ-GI-WTR03 termasuk rentang seed? */
export function isSeededStaffId(staffId: string): boolean {
  const match = staffId.toUpperCase().match(/-([A-Z]{3})(\d{2})$/);
  if (!match) return false;
  const limit = SEEDED_NUMBER_LIMITS[match[1]!] ?? 0;
  const number = Number(match[2]);
  return number >= 1 && number <= limit;
}
