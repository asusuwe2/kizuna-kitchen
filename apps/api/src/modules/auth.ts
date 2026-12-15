import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Injectable,
  Module,
  Post,
  Req,
  Res,
  UnauthorizedException
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { randomInt, randomUUID } from 'node:crypto';
import { changeStaffPinSchema, loginCustomerSchema, loginStaffPinSchema, outlets, verifyOtpSchema } from '@kizuna/shared';
import type { Outlet } from '@kizuna/shared';
import { parseOrThrow } from '../common/zod';
import { readStore, writeStore } from '../common/persist';
import { hashPin, isPinHash, verifyPin } from '../common/pin';
import { isSeededStaffId } from '../common/staff-roster';
import { createDatabase, type Database } from '../db';
import { employees as employeesTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';
import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE,
  REFRESH_TTL_SECONDS,
  assertSameOrigin,
  clearAuthCookies,
  requestCookie,
  setAuthCookies,
  type CookieRequest,
  type CookieResponse
} from '../common/cookies';

const ROLE_MAP: Record<string, { role: string; label: string }> = {
  WTR: { role: 'waiter', label: 'Waiter' },
  KSR: { role: 'kasir', label: 'Kasir' },
  INV: { role: 'inventory', label: 'Inventory / Purchasing' },
  CHF: { role: 'chef', label: 'Chef' },
  COK: { role: 'chef', label: 'Cook' },
  MGR: { role: 'manajer', label: 'Manajer' },
  FIN: { role: 'finance', label: 'Finance' },
  SUP: { role: 'manajer', label: 'Supervisor' },
  STW: { role: 'self', label: 'Steward' },
  SEC: { role: 'self', label: 'Security' },
  OWN: { role: 'owner', label: 'Owner' },
  HRD: { role: 'hrd', label: 'HRD' },
  MKT: { role: 'marketing', label: 'Marketing' }
};

const CENTRAL_OUTLET: Outlet = {
  code: 'KZ-HQ',
  name: 'Kizuna Kitchen HQ',
  mall: 'Head Office',
  city: 'Jakarta Selatan',
  floor: 'HQ · Lantai 8',
  phone: '021-5150 8800',
  mapsQ: 'Kizuna Kitchen Head Office Jakarta',
  facilities: ['Head office']
};

interface OtpRecord {
  code: string;
  expiresAt: number;
  attempts: number;
}

export interface SessionUser {
  sub: string;
  kind: 'customer' | 'staff';
  role: string;
  outletCode?: string;
  outletName?: string;
}

interface RefreshRecord {
  sub: string;
  expiresAt: number;
}

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** Lama kunci dalam kata: detik bila kurang dari satu menit, sisanya menit. */
function formatWait(ms: number) {
  if (ms < 60_000) return `${Math.max(1, Math.ceil(ms / 1000))} detik`;
  return `${Math.ceil(ms / 60_000)} menit`;
}

/** Staff IDs encode outlet + role: KZ-{OUTLET}-{ROLE}{NN}. */
function parseStaffId(value: string) {
  const match = value.toUpperCase().match(/^KZ-([A-Z]{2,6})-([A-Z]{3})(\d{2})$/);
  const outlet = match ? (match[1] === 'HQ' ? CENTRAL_OUTLET : outlets.find((item) => item.code === `KZ-${match[1]}`)) : undefined;
  const role = match ? ROLE_MAP[match[2]] : undefined;
  return match && outlet && role ? { id: value.toUpperCase(), role, outlet } : null;
}

@Injectable()
export class AuthService {
  private readonly otps = new Map<string, OtpRecord>();
  /** Revocation list for refresh rotation; in-memory by design (restart = re-login). */
  private readonly refreshSessions = new Map<string, RefreshRecord>();
  /** PIN karyawan disimpan sebagai hash. Default dari env, HRD dapat menggantinya saat membuat akun. */
  private readonly pins = new Map<string, string>();
  /** PIN salah berulang: kunci sementara per ID karyawan. */
  private readonly pinFailures = new Map<string, { count: number; lockedUntil: number }>();
  private readonly pinMaxAttempts = Number(process.env.PIN_MAX_ATTEMPTS ?? 5);
  private readonly pinLockMs = Number(process.env.PIN_LOCK_SECONDS ?? 900) * 1000;
  private readonly defaultPin = process.env.STAFF_DEFAULT_PIN ?? '123456';
  private readonly defaultPinHash = hashPin(this.defaultPin);
  private readonly db: Database | null;

  constructor(private readonly jwt: JwtService) {
    const storedPins = readStore<Record<string, string>>('staff-pins', {});
    let migrated = false;
    for (const [id, value] of Object.entries(storedPins)) {
      // File lama menyimpan PIN sebagai teks biasa. Ubah ke hash lalu tulis ulang.
      const hashed = isPinHash(value) ? value : hashPin(value);
      if (hashed !== value) migrated = true;
      this.pins.set(id.toUpperCase(), hashed);
    }
    if (migrated) writeStore('staff-pins', Object.fromEntries(this.pins));
    const url = process.env.DATABASE_URL;
    if (url) {
      this.db = createDatabase(url).db;
      console.log('[kizuna:auth] Memakai Postgres/Supabase untuk lookup karyawan.');
    } else {
      this.db = null;
    }
  }

  /* ---------------- OTP ---------------- */
  private issueOtp(identifier: string, channel: 'email' | 'staff') {
    const code = process.env.NODE_ENV === 'production' ? String(randomInt(100000, 999999)) : '123456';
    this.otps.set(identifier.toLowerCase(), { code, expiresAt: Date.now() + 5 * 60_000, attempts: 0 });

    // Production: hash the code and send it through Resend. Dev exposes it for local testing.
    const devCode = process.env.NODE_ENV === 'production' ? undefined : code;
    return { identifier, channel, expiresInSeconds: 300, devCode };
  }

  requestCustomer(body: unknown) {
    const { email } = parseOrThrow(loginCustomerSchema, body);
    return this.issueOtp(email, 'email');
  }

  async resolveStaff(staffId: string): Promise<{ id: string; role: { role: string; label: string }; outlet: (typeof outlets)[number] } | null> {
    const key = staffId.toUpperCase();
    if (this.db) {
      const rows = await this.db
        .select({ employee: employeesTable, outlet: outletsTable })
        .from(employeesTable)
        .innerJoin(outletsTable, eq(employeesTable.outletId, outletsTable.id))
        .where(eq(employeesTable.kodeKaryawan, key))
        .limit(1);
      if (rows.length) {
        const { employee, outlet } = rows[0];
        const sharedOutlet = outlets.find((item) => item.code === outlet.code);
        if (sharedOutlet) {
          return {
            id: key,
            role: { role: employee.role, label: employee.jabatan },
            outlet: sharedOutlet
          };
        }
      }
    }
    return parseStaffId(key);
  }

  /** PIN awal untuk akun baru; HRD memakai ini saat membuat karyawan. */
  setStaffPin(staffId: string, pin: string) {
    if (!/^\d{6}$/.test(pin)) throw new UnauthorizedException('PIN harus 6 digit angka');
    this.pins.set(staffId.toUpperCase(), hashPin(pin));
    writeStore('staff-pins', Object.fromEntries(this.pins));
  }

  /** Ganti PIN sendiri. PIN lama wajib benar; PIN baru hanya disimpan sebagai hash. */
  changePin(user: SessionUser, body: unknown) {
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan');
    const { currentPin, newPin } = parseOrThrow(changeStaffPinSchema, body);
    const stored = this.pins.get(user.sub) ?? this.defaultPinHash;
    if (!verifyPin(currentPin, stored)) throw new UnauthorizedException('PIN lama salah');
    if (verifyPin(newPin, stored)) throw new BadRequestException('PIN baru harus berbeda dari PIN lama');
    this.pins.set(user.sub, hashPin(newPin));
    writeStore('staff-pins', Object.fromEntries(this.pins));
    this.pinFailures.delete(user.sub);
    console.log(`[kizuna:auth] PIN ${user.sub} diganti oleh karyawan.`);
    return { message: 'PIN berhasil diganti. Pakai PIN baru saat login berikutnya.' };
  }

  /** HRD melepas kunci setelah PIN direset. */
  clearPinLock(staffId: string) {
    this.pinFailures.delete(staffId.toUpperCase());
  }

  /** Hapus PIN karyawan yang akunnya dihapus, supaya ID-nya tidak bisa dipakai lagi. */
  removeStaffPin(staffId: string) {
    const key = staffId.toUpperCase();
    this.pinFailures.delete(key);
    if (this.pins.delete(key)) writeStore('staff-pins', Object.fromEntries(this.pins));
  }

  /**
   * ID sah: terdaftar oleh HRD, atau ada di rentang karyawan seed.
   * PIN tersimpan saja tidak cukup, supaya akun yang sudah dihapus tidak bisa masuk.
   */
  private isKnownStaff(staffId: string): boolean {
    const key = staffId.toUpperCase();
    const saved = readStore<{ employees?: { id: string; status?: string }[] }>('staff-accounts', {}).employees ?? [];
    const account = saved.find((person) => person.id?.toUpperCase() === key);
    // Akun yang di-offboard tetap tercatat, tetapi tidak boleh dipakai login.
    if (account) return account.status !== 'offboarded';
    return isSeededStaffId(key);
  }

  /** Tolak login bila ID sedang dikunci karena PIN salah berulang. */
  private assertPinNotLocked(staffId: string) {
    const record = this.pinFailures.get(staffId);
    if (!record?.lockedUntil) return;
    const remaining = record.lockedUntil - Date.now();
    if (remaining <= 0) {
      this.pinFailures.delete(staffId);
      return;
    }
    throw new HttpException(
      `PIN salah terlalu sering. ID ini dikunci sementara. Coba lagi dalam ${formatWait(remaining)}.`,
      HttpStatus.TOO_MANY_REQUESTS
    );
  }

  /** Catat PIN salah. Setelah batas tercapai, kunci ID untuk sementara. */
  private registerPinFailure(staffId: string) {
    const record = this.pinFailures.get(staffId) ?? { count: 0, lockedUntil: 0 };
    record.count += 1;
    if (record.count >= this.pinMaxAttempts) {
      record.lockedUntil = Date.now() + this.pinLockMs;
      record.count = 0;
      this.pinFailures.set(staffId, record);
      throw new HttpException(
        `PIN salah ${this.pinMaxAttempts} kali. ID ini dikunci ${formatWait(this.pinLockMs)}.`,
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
    this.pinFailures.set(staffId, record);
    const left = this.pinMaxAttempts - record.count;
    throw new UnauthorizedException(`PIN salah. Sisa ${left} percobaan sebelum ID dikunci.`);
  }

  /** Login karyawan memakai ID + PIN, tanpa OTP. */
  async loginWithPin(body: unknown): Promise<{ user: SessionUser; tokens: Tokens }> {
    const { staffId, pin } = parseOrThrow(loginStaffPinSchema, body);
    const staff = await this.resolveStaff(staffId);
    if (!staff || !this.isKnownStaff(staff.id)) throw new UnauthorizedException('ID karyawan tidak dikenali');
    this.assertPinNotLocked(staff.id);
    const stored = this.pins.get(staff.id) ?? this.defaultPinHash;
    if (!verifyPin(pin, stored)) this.registerPinFailure(staff.id);
    this.pinFailures.delete(staff.id);
    const user: SessionUser = {
      sub: staff.id,
      kind: 'staff',
      role: staff.role.role,
      outletCode: staff.outlet.code,
      outletName: staff.outlet.name
    };
    return { user, tokens: this.signSession(user) };
  }

  /* ---------------- Sessions ---------------- */
  private signSession(user: SessionUser): Tokens {
    const jti = randomUUID();
    const accessToken = this.jwt.sign(user, { expiresIn: ACCESS_TTL_SECONDS });
    const refreshToken = this.jwt.sign({ ...user, type: 'refresh' }, { expiresIn: REFRESH_TTL_SECONDS, jwtid: jti });

    this.refreshSessions.set(jti, { sub: user.sub, expiresAt: Date.now() + REFRESH_TTL_SECONDS * 1000 });
    this.sweepRefreshSessions();

    return { accessToken, refreshToken };
  }

  private sweepRefreshSessions() {
    const now = Date.now();
    for (const [jti, record] of this.refreshSessions) {
      if (record.expiresAt <= now) this.refreshSessions.delete(jti);
    }
  }

  async verify(body: unknown): Promise<{ user: SessionUser; tokens: Tokens }> {
    const { identifier, code } = parseOrThrow(verifyOtpSchema, body);
    const key = identifier.toLowerCase();
    const record = this.otps.get(key);
    if (!record) throw new UnauthorizedException('Kode tidak ditemukan, minta kode baru');
    if (Date.now() > record.expiresAt) {
      this.otps.delete(key);
      throw new UnauthorizedException('Kode kedaluwarsa');
    }
    record.attempts += 1;
    if (record.attempts > 5) {
      this.otps.delete(key);
      throw new UnauthorizedException('Terlalu banyak percobaan, minta kode baru');
    }
    if (record.code !== code) throw new UnauthorizedException('Kode salah');

    this.otps.delete(key);

    const staff = await this.resolveStaff(key);
    const user: SessionUser = staff
      ? {
          sub: staff.id,
          kind: 'staff',
          role: staff.role.role,
          outletCode: staff.outlet.code,
          outletName: staff.outlet.name
        }
      : { sub: key, kind: 'customer', role: 'customer' };

    return { user, tokens: this.signSession(user) };
  }

  /** Rotates a refresh token: the presented jti is revoked and replaced. */
  rotate(refreshToken: string): { user: SessionUser; tokens: Tokens } {
    let payload: (SessionUser & { type?: string; jti?: string }) | undefined;
    try {
      payload = this.jwt.verify<SessionUser & { type?: string; jti?: string }>(refreshToken);
    } catch {
      throw new UnauthorizedException('Refresh token tidak valid atau kedaluwarsa');
    }
    if (!payload || payload.type !== 'refresh' || !payload.jti) {
      throw new UnauthorizedException('Refresh token bukan token sesi');
    }

    const record = this.refreshSessions.get(payload.jti);
    if (!record) {
      // Reuse of a rotated/revoked token: assume theft and drop the whole family.
      for (const [jti, session] of this.refreshSessions) {
        if (session.sub === payload.sub) this.refreshSessions.delete(jti);
      }
      throw new UnauthorizedException('Refresh token sudah dipakai; seluruh sesi dicabut');
    }
    if (record.expiresAt <= Date.now()) {
      this.refreshSessions.delete(payload.jti);
      throw new UnauthorizedException('Refresh token kedaluwarsa');
    }

    this.refreshSessions.delete(payload.jti);
    const user = this.toUser(payload);
    return { user, tokens: this.signSession(user) };
  }

  /** Strips token-only claims so the returned shape is exactly SessionUser. */
  private toUser(payload: SessionUser): SessionUser {
    return {
      sub: payload.sub,
      kind: payload.kind,
      role: payload.role,
      ...(payload.outletCode ? { outletCode: payload.outletCode } : {}),
      ...(payload.outletName ? { outletName: payload.outletName } : {})
    };
  }

  logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    try {
      const payload = this.jwt.verify<{ jti?: string }>(refreshToken);
      if (payload.jti) this.refreshSessions.delete(payload.jti);
    } catch {
      // An invalid or expired refresh token is already signed out.
    }
  }

  session(accessToken: string | undefined): SessionUser {
    if (!accessToken) throw new UnauthorizedException('Belum masuk');
    try {
      const payload = this.jwt.verify<SessionUser & { type?: string }>(accessToken);
      if (payload.type === 'refresh') throw new Error('wrong token type');
      return this.toUser(payload);
    } catch {
      throw new UnauthorizedException('Sesi tidak valid');
    }
  }

  /** Issues the same httpOnly cookie pair as OTP login, for customer password auth. */
  issueCustomerSession(sub: string) {
    return this.signSession({ sub, kind: 'customer', role: 'customer' });
  }

}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('otp/customer')
  customer(@Body() body: unknown) {
    return this.auth.requestCustomer(body);
  }

  @Post('pin/staff')
  @HttpCode(HttpStatus.OK)
  async staffPin(@Body() body: unknown, @Res({ passthrough: true }) res: CookieResponse) {
    const { user, tokens } = await this.auth.loginWithPin(body);
    setAuthCookies(res, tokens);
    return { user, tokenTransport: 'httpOnly-cookie', expiresIn: ACCESS_TTL_SECONDS };
  }

  @Post('pin/change')
  @HttpCode(HttpStatus.OK)
  changePin(@Req() req: CookieRequest, @Body() body: unknown) {
    assertSameOrigin(req);
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    return this.auth.changePin(user, body);
  }

  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  async verify(@Body() body: unknown, @Res({ passthrough: true }) res: CookieResponse) {
    const { user, tokens } = await this.auth.verify(body);
    setAuthCookies(res, tokens);
    return { user, tokenTransport: 'httpOnly-cookie', expiresIn: ACCESS_TTL_SECONDS };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Req() req: CookieRequest, @Res({ passthrough: true }) res: CookieResponse) {
    try {
      assertSameOrigin(req);
      const token = requestCookie(req, REFRESH_COOKIE);
      if (!token) throw new UnauthorizedException('Refresh cookie tidak ditemukan');
      const { user, tokens } = this.auth.rotate(token);
      setAuthCookies(res, tokens);
      return { user, rotated: true, expiresIn: ACCESS_TTL_SECONDS };
    } catch (error) {
      clearAuthCookies(res);
      if (error instanceof HttpException) throw error;
      throw new UnauthorizedException('Refresh token tidak valid');
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Req() req: CookieRequest, @Res({ passthrough: true }) res: CookieResponse) {
    assertSameOrigin(req);
    this.auth.logout(requestCookie(req, REFRESH_COOKIE));
    clearAuthCookies(res);
    return { signedOut: true };
  }

  @Get('session')
  session(@Req() req: CookieRequest) {
    return { user: this.auth.session(requestCookie(req, ACCESS_COOKIE)) };
  }

}

@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') ?? 'dev-only-insecure-secret',
        signOptions: { issuer: 'kizuna-api', audience: 'kizuna-web' }
      })
    })
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [JwtModule, AuthService]
})
export class AuthModule {}
