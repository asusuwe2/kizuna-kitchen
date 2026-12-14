import { modulesForRole, type RbacRow } from '@kizuna/shared';
import { readStore } from './persist';

/**
 * Cek izin modul dari data RBAC yang disimpan panel owner.
 * Dipakai modul yang tidak bisa mengimpor OpsService (mis. orders karena siklus modul).
 */
export function roleHasModule(role: string, moduleKey: string): boolean {
  const saved = readStore<{ rbac?: RbacRow[] }>('central', {});
  return modulesForRole(role, saved.rbac ?? []).includes(moduleKey);
}

export function assertModule(role: string, moduleKey: string) {
  if (roleHasModule(role, moduleKey)) return;
  throw new Error(`Peran ${role} tidak punya izin modul ${moduleKey}`);
}
