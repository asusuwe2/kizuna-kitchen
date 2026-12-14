import { Injectable, OnModuleInit } from '@nestjs/common';
import { outlets as sharedOutlets } from '@kizuna/shared';
import { createDatabase, type Database } from '../db';
import { employees as employeesTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';

const DEMO_EMPLOYEES: { kode: string; outletCode: string; fullName: string; jabatan: string; role: string }[] = [
  { kode: 'KZ-GI-WTR01', outletCode: 'KZ-GI', fullName: 'Budi Santoso', jabatan: 'Waiter', role: 'waiter' },
  { kode: 'KZ-GI-KSR01', outletCode: 'KZ-GI', fullName: 'Siti Rahayu', jabatan: 'Kasir', role: 'kasir' },
  { kode: 'KZ-GI-CHF01', outletCode: 'KZ-GI', fullName: 'Chef Haruto', jabatan: 'Chef', role: 'chef' },
  { kode: 'KZ-GI-MGR01', outletCode: 'KZ-GI', fullName: 'Manajer Outlet', jabatan: 'Manajer', role: 'manajer' }
];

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
    console.log(`[kizuna:employees] Seeded ${DEMO_EMPLOYEES.length} demo employees.`);
  }
}