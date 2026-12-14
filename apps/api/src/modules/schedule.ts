import { BadRequestException, Controller, ForbiddenException, Get, Injectable, Module, Param, Req } from '@nestjs/common';
import { outlets } from '@kizuna/shared';
import { SessionUser } from './auth';
import { AuthModule, AuthService } from './auth';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { createDatabase, type Database } from '../db';
import { schedules as schedulesTable, employees as employeesTable, shifts as shiftsTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';

interface ScheduleRow {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  shift: string;
  startTime: string;
  endTime: string;
  workDate: string;
  published: boolean;
}

@Injectable()
export class ScheduleService {
  private readonly db: Database | null;

  constructor() {
    const url = process.env.DATABASE_URL;
    this.db = url ? createDatabase(url).db : null;
  }

  async listForOutlet(code: string): Promise<ScheduleRow[]> {
    const outletCode = code.toUpperCase();
    if (this.db) {
      const [outlet] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, outletCode)).limit(1);
      if (!outlet) return [];
      const rows = await this.db
        .select({ schedule: schedulesTable, employee: employeesTable, shift: shiftsTable })
        .from(schedulesTable)
        .innerJoin(employeesTable, eq(schedulesTable.employeeId, employeesTable.id))
        .innerJoin(shiftsTable, eq(schedulesTable.shiftId, shiftsTable.id))
        .where(eq(schedulesTable.outletId, outlet.id));
      return rows.map((r) => ({
        id: r.schedule.id,
        employeeId: r.employee.id,
        employeeName: r.employee.fullName,
        role: r.employee.role,
        shift: r.shift.name,
        startTime: r.shift.startTime,
        endTime: r.shift.endTime,
        workDate: r.schedule.workDate.toISOString(),
        published: Boolean(r.schedule.publishedAt)
      }));
    }
    return [];
  }
}

@Controller('schedule')
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService, private readonly auth: AuthService) {}

  private async staff(req: CookieRequest, outletCode: string) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan outlet');
    if (user.outletCode !== outletCode.toUpperCase()) throw new ForbiddenException('Outlet tidak sesuai');
    return user;
  }

  @Get('outlet/:code')
  async list(@Param('code') code: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.schedule.listForOutlet(code);
  }
}

@Module({ imports: [AuthModule], controllers: [ScheduleController], providers: [ScheduleService], exports: [ScheduleService] })
export class ScheduleModule {}
