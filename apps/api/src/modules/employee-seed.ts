import { Injectable, OnModuleInit } from '@nestjs/common';
import { outlets as sharedOutlets } from '@kizuna/shared';
import { createDatabase, type Database } from '../db';
import { employees as employeesTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';

const ROLE_META: { role: string; jabatan: string; prefix: string; name: string }[] = [
  { role: 'waiter', jabatan: 'Waiter', prefix: 'WTR', name: 'Waiter Outlet' },
  { role: 'kasir', jabatan: 'Kasir', prefix: 'KSR', name: 'Kasir Outlet' },
  { role: 'inventory', jabatan: 'Inventory', prefix: 'INV', name: 'Inventory Outlet' },
  { role: 'chef', jabatan: 'Chef', prefix: 'CHF', name: 'Chef Outlet' },
  { role: 'manajer', jabatan: 'Manajer', prefix: 'MGR', name: 'Manajer Outlet' }
];

const DEMO_EMPLOYEES: { kode: string; outletCode: string; fullName: string; jabatan: string; role: string }[] = sharedOutlets.flatMap((outlet) =>
  ROLE_META.map((meta) => ({
    kode: `KZ-${outlet.code.replace('KZ-', '')}-${meta.prefix}01`,
    outletCode: outlet.code,
    fullName: meta.name,
    jabatan: meta.jabatan,
    role: meta.role
  }))
);

@Injectable()
export class EmployeeSeedService implements OnModuleInit {
  private readonly db: Database | null;

  constructor() {
    const url = process.env.DATABASE_URL;
    this.db = url ? createDatabase(url).db : null;
  }

  async onModuleInit() {
    if (!this.db) return;
    // Ensure outlets exist first (idempotent).
    for (const outlet of sharedOutlets) {
      await this.db
        .insert(outletsTable)
        .values({ code: outlet.code, name: outlet.name, mall: outlet.mall, city: outlet.city, floor: outlet.floor, phone: outlet.phone })
        .onConflictDoNothing({ target: outletsTable.code });
    }
    for (const emp of DEMO_EMPLOYEES) {
      const [outlet] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, emp.outletCode)).limit(1);
      if (!outlet) continue;
      await this.db
        .insert(employeesTable)
        .values({
          outletId: outlet.id,
          kodeKaryawan: emp.kode,
          fullName: emp.fullName,
          jabatan: emp.jabatan,
          role: emp.role
        })
        .onConflictDoNothing({ target: employeesTable.kodeKaryawan });
    }
    console.log(`[kizuna:employees] Seeded ${DEMO_EMPLOYEES.length} demo employees (${sharedOutlets.length} outlet x ${ROLE_META.length} peran).`);
  }
}