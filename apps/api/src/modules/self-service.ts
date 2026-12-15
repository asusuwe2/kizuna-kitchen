import { BadRequestException, Controller, ForbiddenException, Get, Injectable, Module, Param, Post, Body, Req, Patch, Query } from '@nestjs/common';
import { SessionUser } from './auth';
import { AuthModule, AuthService } from './auth';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { readStore, writeStore } from '../common/persist';
import { slipsForEmployee } from '../common/payroll';
import { roleHasModule } from '../common/rbac-guard';

interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  outletCode: string;
  clockIn: string;
  clockOut: string | null;
  clockInLat: number;
  clockInLng: number;
  clockInSelfie: string | null;
  clockOutLat: number | null;
  clockOutLng: number | null;
  clockOutSelfie: string | null;
  status: 'present' | 'late' | 'absent';
  workMinutes: number | null;
  note: string | null;
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'annual' | 'sick' | 'personal' | 'unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  attachmentUrl: string | null;
  status: 'pending' | 'approved' | 'rejected';
  approverId: string | null;
  decidedAt: string | null;
  note: string | null;
  createdAt: string;
}

interface LeaveBalance {
  employeeId: string;
  type: string;
  year: number;
  entitled: number;
  used: number;
  remaining: number;
}

interface PayrollLine {
  id: string;
  employeeId: string;
  employeeName: string;
  baseSalary: number;
  allowances: number;
  overtime: number;
  deductions: number;
  netPay: number;
  pph21?: number;
  bpjs?: number;
  sentAt?: string | null;
}

interface PayrollRun {
  id: string;
  period: string;
  outletCode: string;
  status: 'draft' | 'finalized';
  lines: PayrollLine[];
  totalGross: number;
  totalNet: number;
  createdBy: string;
  createdAt: string;
  finalizedAt: string | null;
}

interface ShiftSwap {
  id: string;
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  fromShift: string;
  toShift: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy: string | null;
  createdAt: string;
}

interface EmployeeProfile {
  employeeId: string;
  address: string;
  phone: string;
  emergencyContact: string;
  bankAccount: string;
  photoUrl: string | null;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// outlet coords (demo)
const OUTLET_COORDS: Record<string, { lat: number; lng: number }> = {
  KZ: { lat: -6.2, lng: 106.8 },
  CGK: { lat: -6.12, lng: 106.65 },
};

@Injectable()
export class SelfServiceService {
  private readonly attendances: Attendance[] = [];
  private readonly leaves: LeaveRequest[] = [];
  private readonly balances = new Map<string, LeaveBalance[]>();
  private readonly payrolls: PayrollRun[] = [];
  private readonly swaps: ShiftSwap[] = [];
  private readonly profiles = new Map<string, EmployeeProfile>();

  constructor() {
    this.hydrate();
  }

  private hydrate() {
    const saved = readStore<{
      attendances?: Attendance[];
      leaves?: LeaveRequest[];
      payrolls?: PayrollRun[];
      swaps?: ShiftSwap[];
      profiles?: Record<string, EmployeeProfile>;
    }>('self-service', {});
    if (Array.isArray(saved.attendances)) this.attendances.push(...saved.attendances);
    if (Array.isArray(saved.leaves)) this.leaves.push(...saved.leaves);
    if (Array.isArray(saved.payrolls)) this.payrolls.push(...saved.payrolls);
    if (Array.isArray(saved.swaps)) this.swaps.push(...saved.swaps);
    for (const [key, value] of Object.entries(saved.profiles ?? {})) this.profiles.set(key, value);
  }

  private persist() {
    writeStore('self-service', {
      attendances: this.attendances.slice(-400),
      leaves: this.leaves.slice(-200),
      payrolls: this.payrolls.slice(-60),
      swaps: this.swaps.slice(-200),
      profiles: Object.fromEntries(this.profiles)
    });
  }

  private ensureBalance(employeeId: string) {
    if (!this.balances.has(employeeId)) {
      this.balances.set(employeeId, [
        { employeeId, type: 'annual', year: new Date().getFullYear(), entitled: 12, used: 0, remaining: 12 },
        { employeeId, type: 'sick', year: new Date().getFullYear(), entitled: 6, used: 0, remaining: 6 },
        { employeeId, type: 'personal', year: new Date().getFullYear(), entitled: 3, used: 0, remaining: 3 },
      ]);
    }
    return this.balances.get(employeeId)!;
  }

  clockIn(employeeId: string, employeeName: string, outletCode: string, lat: number, lng: number, selfie: string | null) {
    const code = outletCode.toUpperCase();
    const coord = OUTLET_COORDS[code] ?? OUTLET_COORDS.KZ;
    const distance = haversine(lat, lng, coord.lat, coord.lng);
    const inGeofence = distance <= 100;
    const now = new Date();
    const hour = now.getHours();
    const status: Attendance['status'] = hour >= 9 ? 'late' : 'present';
    const rec: Attendance = {
      id: uid(),
      employeeId,
      employeeName,
      outletCode: code,
      clockIn: now.toISOString(),
      clockOut: null,
      clockInLat: lat,
      clockInLng: lng,
      clockInSelfie: selfie,
      clockOutLat: null,
      clockOutLng: null,
      clockOutSelfie: null,
      status: inGeofence ? status : 'absent',
      workMinutes: null,
      note: inGeofence ? null : `di luar geofence (${Math.round(distance)}m)`
    };
    this.attendances.push(rec);
    this.persist();
    return { ...rec, distance: Math.round(distance), inGeofence };
  }

  clockOut(attendanceId: string, employeeId: string, lat: number, lng: number, selfie: string | null) {
    const rec = this.attendances.find((a) => a.id === attendanceId);
    if (!rec) throw new BadRequestException('Attendance tidak ditemukan');
    if (rec.employeeId !== employeeId) throw new ForbiddenException('Bukan attendance Anda');
    if (rec.clockOut) throw new BadRequestException('Sudah clock-out');
    rec.clockOut = new Date().toISOString();
    rec.clockOutLat = lat;
    rec.clockOutLng = lng;
    rec.clockOutSelfie = selfie;
    rec.workMinutes = Math.round((new Date(rec.clockOut).getTime() - new Date(rec.clockIn).getTime()) / 60000);
    this.persist();
    return rec;
  }

  myAttendance(employeeId: string, from?: string, to?: string) {
    let rows = this.attendances.filter((a) => a.employeeId === employeeId);
    if (from) rows = rows.filter((a) => a.clockIn >= from);
    if (to) rows = rows.filter((a) => a.clockIn <= to);
    return rows;
  }

  outletAttendance(outletCode: string, date?: string) {
    let rows = this.attendances.filter((a) => a.outletCode === outletCode.toUpperCase());
    if (date) rows = rows.filter((a) => a.clockIn.startsWith(date));
    return rows;
  }

  createLeave(employeeId: string, employeeName: string, type: LeaveRequest['type'], startDate: string, endDate: string, reason: string, attachmentUrl: string | null) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) throw new BadRequestException('Rentang tanggal tidak valid');
    const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
    const bal = this.ensureBalance(employeeId).find((b) => b.type === type);
    if (bal && bal.remaining < days && type !== 'unpaid') throw new BadRequestException('Saldo cuti tidak cukup');
    const rec: LeaveRequest = {
      id: uid(),
      employeeId,
      employeeName,
      type,
      startDate,
      endDate,
      days,
      reason,
      attachmentUrl,
      status: 'pending',
      approverId: null,
      decidedAt: null,
      note: null,
      createdAt: new Date().toISOString()
    };
    this.leaves.push(rec);
    this.persist();
    return rec;
  }

  myLeaves(employeeId: string) {
    return this.leaves.filter((l) => l.employeeId === employeeId);
  }

  pendingLeaves() {
    return this.leaves.filter((l) => l.status === 'pending');
  }

  decideLeave(id: string, status: 'approved' | 'rejected', approverId: string, note: string | null) {
    const rec = this.leaves.find((l) => l.id === id);
    if (!rec) throw new BadRequestException('Leave tidak ditemukan');
    if (rec.status !== 'pending') throw new BadRequestException('Sudah diputuskan');
    rec.status = status;
    rec.approverId = approverId;
    rec.decidedAt = new Date().toISOString();
    this.persist();
    rec.note = note;
    if (status === 'approved') {
      const bal = this.ensureBalance(rec.employeeId).find((b) => b.type === rec.type);
      if (bal) {
        bal.used += rec.days;
        bal.remaining = Math.max(0, bal.entitled - bal.used);
      }
    }
    return rec;
  }

  getBalances(employeeId: string) {
    return this.ensureBalance(employeeId);
  }

  createPayrollRun(period: string, outletCode: string, userId: string, baseSalary = 3000000) {
    const code = outletCode.toUpperCase();
    const employees = ['KZ-GI-WTR01', 'KZ-GI-KSR01', 'KZ-GI-CHF01', 'KZ-GI-INV01', 'KZ-GI-MGR01'];
    const lines: PayrollLine[] = employees.map((eid) => {
      const att = this.attendances.filter((a) => a.employeeId === eid && a.clockIn.startsWith(period) && a.clockOut);
      const overtime = att.reduce((s, a) => s + Math.max(0, (a.workMinutes ?? 0) - 480), 0);
      const overtimePay = Math.round((overtime / 60) * 25000);
      const allowances = 500000;
      const deductions = 100000;
      const netPay = baseSalary + allowances + overtimePay - deductions;
      return { id: uid(), employeeId: eid, employeeName: eid, baseSalary, allowances, overtime: overtimePay, deductions, netPay };
    });
    const totalGross = lines.reduce((s, l) => s + l.baseSalary + l.allowances + l.overtime, 0);
    const totalNet = lines.reduce((s, l) => s + l.netPay, 0);
    const run: PayrollRun = {
      id: uid(),
      period,
      outletCode: code,
      status: 'draft',
      lines,
      totalGross,
      totalNet,
      createdBy: userId,
      createdAt: new Date().toISOString(),
      finalizedAt: null
    };
    this.payrolls.push(run);
    this.persist();
    return run;
  }

  listPayrolls(outletCode?: string) {
    if (outletCode) return this.payrolls.filter((p) => p.outletCode === outletCode.toUpperCase());
    return this.payrolls;
  }

  /** Slip gaji milik satu karyawan. Sumber utama: slip yang dikirim HRD dari panel pusat. */
  myPayslips(employeeId: string) {
    const fromHrd = slipsForEmployee(employeeId).map((slip) => ({
      id: slip.id,
      period: slip.period,
      outletCode: slip.outletCode,
      status: 'final' as const,
      source: 'hrd' as const,
      baseSalary: slip.base,
      allowances: slip.allowance,
      overtime: slip.overtime,
      bonus: slip.bonus,
      deductions: slip.deduction,
      pph21: slip.pph21,
      bpjs: slip.bpjs,
      netPay: slip.net,
      sentAt: slip.sentAt
    }));
    const fromRuns = this.payrolls
      .filter((run) => run.status === 'finalized')
      .flatMap((run) =>
        run.lines
          .filter((line) => line.employeeId === employeeId)
          .map((line) => ({
            ...line,
            period: run.period,
            outletCode: run.outletCode,
            status: run.status,
            source: 'self-service' as const,
            pph21: line.pph21 ?? 0,
            bpjs: line.bpjs ?? 0,
            bonus: 0,
            sentAt: line.sentAt ?? null
          }))
      );
    const seen = new Set(fromHrd.map((slip) => slip.period));
    return [...fromHrd, ...fromRuns.filter((slip) => !seen.has(slip.period))];
  }

  sendPayslips(period: string, outletCode?: string) {
    let count = 0;
    for (const run of this.payrolls) {
      if (period && run.period !== period) continue;
      if (outletCode && run.outletCode !== outletCode.toUpperCase()) continue;
      for (const line of run.lines) {
        line.sentAt = new Date().toISOString();
        count += 1;
      }
    }
    if (!count) throw new BadRequestException('Belum ada slip pada periode ini');
    return { count, sentAt: new Date().toISOString() };
  }

  calculateTax(period: string) {
    const lines = this.payrolls.filter((run) => !period || run.period === period).flatMap((run) => run.lines);
    if (!lines.length) throw new BadRequestException('Belum ada slip pada periode ini');
    for (const line of lines) {
      line.bpjs = Math.round(line.baseSalary * 0.04);
      const taxable = Math.max(0, line.baseSalary + line.allowances + line.overtime - line.bpjs);
      line.pph21 = Math.round(taxable * 0.05);
      line.netPay = Math.max(0, line.baseSalary + line.allowances + line.overtime - line.deductions - line.bpjs - line.pph21);
    }
    return lines;
  }

  finalizePayroll(id: string) {
    const run = this.payrolls.find((p) => p.id === id);
    if (!run) throw new BadRequestException('Payroll run tidak ditemukan');
    if (run.status === 'finalized') throw new BadRequestException('Sudah difinalisasi');
    run.status = 'finalized';
    run.finalizedAt = new Date().toISOString();
    this.persist();
    return run;
  }

  createSwap(requesterId: string, requesterName: string, targetId: string, targetName: string, fromShift: string, toShift: string) {
    const rec: ShiftSwap = {
      id: uid(),
      requesterId,
      requesterName,
      targetId,
      targetName,
      fromShift,
      toShift,
      status: 'pending',
      approvedBy: null,
      createdAt: new Date().toISOString()
    };
    this.swaps.push(rec);
    this.persist();
    return rec;
  }

  listSwaps(employeeId?: string) {
    if (employeeId) return this.swaps.filter((s) => s.requesterId === employeeId || s.targetId === employeeId);
    return this.swaps;
  }

  decideSwap(id: string, status: 'approved' | 'rejected', approverId: string) {
    const rec = this.swaps.find((s) => s.id === id);
    if (!rec) throw new BadRequestException('Swap tidak ditemukan');
    rec.status = status;
    rec.approvedBy = approverId;
    this.persist();
    return rec;
  }

  getProfile(employeeId: string) {
    if (!this.profiles.has(employeeId)) {
      this.profiles.set(employeeId, { employeeId, address: '', phone: '', emergencyContact: '', bankAccount: '', photoUrl: null });
    }
    return this.profiles.get(employeeId)!;
  }

  updateProfile(employeeId: string, patch: Partial<EmployeeProfile>) {
    const p = this.getProfile(employeeId);
    Object.assign(p, patch);
    this.persist();
    return p;
  }
}

@Controller('self-service')
export class SelfServiceController {
  constructor(private readonly svc: SelfServiceService, private readonly auth: AuthService) {}

  private staff(req: CookieRequest) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan');
    return user;
  }

  private hr(req: CookieRequest) {
    const user = this.staff(req);
    if (!roleHasModule(user.role, 'staff')) throw new ForbiddenException('Peran Anda tidak punya izin modul SDM');
    return user;
  }

  @Post('attendance/clock-in')
  clockIn(@Body() body: { lat: number; lng: number; selfie: string | null }, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.clockIn(user.sub, user.sub, user.outletCode ?? 'KZ', Number(body.lat), Number(body.lng), body.selfie ?? null);
  }

  @Post('attendance/clock-out')
  clockOut(@Body() body: { attendanceId: string; lat: number; lng: number; selfie: string | null }, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.clockOut(body.attendanceId, user.sub, Number(body.lat), Number(body.lng), body.selfie ?? null);
  }

  @Get('attendance/me')
  myAttendance(@Query('from') from: string, @Query('to') to: string, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.myAttendance(user.sub, from, to);
  }

  @Get('attendance/outlet/:code')
  outletAttendance(@Param('code') code: string, @Query('date') date: string, @Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.outletAttendance(code, date);
  }

  @Post('leave')
  createLeave(@Body() body: { type: LeaveRequest['type']; startDate: string; endDate: string; reason: string; attachmentUrl?: string | null }, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.createLeave(user.sub, user.sub, body.type, body.startDate, body.endDate, body.reason, body.attachmentUrl ?? null);
  }

  @Get('leave/me')
  myLeaves(@Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.myLeaves(user.sub);
  }

  @Get('leave/pending')
  pendingLeaves(@Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.pendingLeaves();
  }

  @Get('leave/balances/me')
  balances(@Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.getBalances(user.sub);
  }

  @Patch('leave/:id')
  decideLeave(@Param('id') id: string, @Body() body: { status: 'approved' | 'rejected'; note?: string | null }, @Req() req: CookieRequest) {
    const user = this.hr(req);
    return this.svc.decideLeave(id, body.status, user.sub, body.note ?? null);
  }

  @Post('payroll/runs')
  createPayroll(@Body() body: { period: string; outletCode: string }, @Req() req: CookieRequest) {
    const user = this.hr(req);
    return this.svc.createPayrollRun(body.period, body.outletCode, user.sub);
  }

  @Get('payroll/runs')
  listPayrolls(@Query('outletCode') outletCode: string, @Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.listPayrolls(outletCode);
  }

  @Patch('payroll/runs/:id/finalize')
  finalizePayroll(@Param('id') id: string, @Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.finalizePayroll(id);
  }

  @Get('payroll/me')
  myPayslips(@Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.myPayslips(user.sub);
  }

  @Post('payroll/send')
  sendPayslips(@Body() body: { period?: string; outletCode?: string }, @Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.sendPayslips(body.period ?? '', body.outletCode);
  }

  @Post('payroll/tax')
  calculateTax(@Body() body: { period?: string }, @Req() req: CookieRequest) {
    this.hr(req);
    return this.svc.calculateTax(body.period ?? '');
  }

  @Post('swaps')
  createSwap(@Body() body: { targetId: string; targetName: string; fromShift: string; toShift: string }, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.createSwap(user.sub, user.sub, body.targetId, body.targetName, body.fromShift, body.toShift);
  }

  @Get('swaps')
  listSwaps(@Query('employeeId') employeeId: string, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.listSwaps(employeeId || user.sub);
  }

  @Patch('swaps/:id')
  decideSwap(@Param('id') id: string, @Body() body: { status: 'approved' | 'rejected' }, @Req() req: CookieRequest) {
    const user = this.hr(req);
    return this.svc.decideSwap(id, body.status, user.sub);
  }

  @Get('profile/me')
  getProfile(@Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.getProfile(user.sub);
  }

  @Patch('profile/me')
  updateProfile(@Body() body: Partial<{ address: string; phone: string; emergencyContact: string; bankAccount: string; photoUrl: string | null }>, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return this.svc.updateProfile(user.sub, body);
  }
}

@Module({ imports: [AuthModule], controllers: [SelfServiceController], providers: [SelfServiceService], exports: [SelfServiceService] })
export class SelfServiceModule {}
