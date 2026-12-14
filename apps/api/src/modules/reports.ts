import { BadRequestException, Controller, ForbiddenException, Get, Injectable, Module, Param, Req } from '@nestjs/common';
import { outlets } from '@kizuna/shared';
import { AuthModule, AuthService } from './auth';
import { OrdersModule, OrdersService } from './orders';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { createDatabase, type Database } from '../db';
import { orders as ordersTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';
import { roleHasModule } from '../common/rbac-guard';

interface ReportSummary {
  outletCode: string;
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  revenue: number;
  byStatus: Record<string, number>;
}

@Injectable()
export class ReportsService {
  constructor(private readonly orders: OrdersService) {}

  private readonly db: Database | null = null;

  // lazy init via constructor side-effect is not possible with readonly; use getter
  private getDb(): Database | null {
    const url = process.env.DATABASE_URL;
    if (!url) return null;
    return createDatabase(url).db;
  }

  async summary(code: string): Promise<ReportSummary> {
    const outletCode = code.toUpperCase();
    const shared = outlets.find((o) => o.code === outletCode);
    if (!shared) throw new BadRequestException('Outlet tidak ditemukan');

    const db = this.getDb();
    let orders: { status: string; total: number }[] = [];
    if (db) {
      const [outlet] = await db.select().from(outletsTable).where(eq(outletsTable.code, outletCode)).limit(1);
      if (outlet) {
        const rows = await db.select().from(ordersTable).where(eq(ordersTable.outletId, outlet.id));
        orders = rows.map((r) => ({ status: r.status, total: r.total }));
      }
    } else {
      const list = await this.orders.listForOutlet(outletCode);
      orders = list.map((o) => ({ status: o.status, total: o.totals.total }));
    }

    const byStatus: Record<string, number> = {};
    for (const o of orders) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;

    return {
      outletCode,
      totalOrders: orders.length,
      activeOrders: orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length,
      completedOrders: byStatus['completed'] ?? 0,
      cancelledOrders: byStatus['cancelled'] ?? 0,
      revenue: orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
      byStatus
    };
  }
}

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService, private readonly auth: AuthService) {}

  private async staff(req: CookieRequest, outletCode: string) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan outlet');
    if (!roleHasModule(user.role, 'report') && !roleHasModule(user.role, 'finance')) {
      throw new ForbiddenException('Peran Anda tidak punya izin modul Laporan');
    }
    if (user.outletCode !== outletCode.toUpperCase()) throw new ForbiddenException('Outlet tidak sesuai');
    return user;
  }

  @Get('outlet/:code/summary')
  async summary(@Param('code') code: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.reports.summary(code);
  }
}

@Module({ imports: [AuthModule, OrdersModule], controllers: [ReportsController], providers: [ReportsService] })
export class ReportsModule {}
