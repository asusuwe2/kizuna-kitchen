import {
  BadGatewayException,
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Injectable,
  Module,
  Patch,
  Post,
  Req,
  Res,
  ServiceUnavailableException,
  UnauthorizedException
} from '@nestjs/common';
import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { createHash, randomBytes, randomInt, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { emailSchema, otpSchema } from '@kizuna/shared';
import { customerAccounts, otpVerifications } from '@kizuna/db/schema';
import { z } from 'zod';
import { createDatabase, type Database } from '../db';
import { parseOrThrow } from '../common/zod';
import { AuthModule, AuthService } from './auth';
import {
  ACCESS_TTL_SECONDS,
  clearAuthCookies,
  requestCookie,
  setAuthCookies,
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  type CookieRequest,
  type CookieResponse
} from '../common/cookies';

/* ---------------- validation ---------------- */

const username = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9._-]{3,20}$/, 'Username 3–20 karakter: huruf, angka, titik, garis bawah.');

const requestCodeSchema = z.object({ email: emailSchema });
const registerSchema = z.object({
  email: emailSchema,
  username,
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(128),
  code: otpSchema,
  name: z.string().trim().min(2).max(120).optional()
});
const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Masukkan username atau email.'),
  password: z.string().min(1, 'Masukkan kata sandi.')
});
const requestLoginCodeSchema = z.object({ email: emailSchema });
const loginCodeSchema = z.object({ email: emailSchema, code: otpSchema });
const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  username,
  phone: z.string().trim().max(24).default(''),
  birthday: z.string().trim().max(10).default(''),
  city: z.string().trim().max(80).default(''),
  address: z.string().trim().max(500).default(''),
  allergies: z.string().trim().max(300).default(''),
  spice: z.enum(['mild', 'medium', 'hot']).default('medium')
});
const passwordSchema = z.object({
  current: z.string().min(1),
  next: z.string().min(8, 'Kata sandi baru minimal 8 karakter.').max(128)
});

/* ---------------- records ---------------- */

export interface CustomerRecord {
  id: string;
  memberCode: string;
  username: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  birthday: string;
  city: string;
  address: string;
  allergies: string;
  spice: 'mild' | 'medium' | 'hot';
  points: number;
  stamps: number;
  joinedAt: string;
}

export interface CustomerMember {
  name: string;
  username: string;
  email: string;
  phone: string;
  birthday: string;
  city: string;
  address: string;
  allergies: string;
  spice: 'mild' | 'medium' | 'hot';
  points: number;
  stamps: number;
  code: string;
  joinedAt: string;
}

function toMember(row: CustomerRecord): CustomerMember {
  return {
    name: row.name,
    username: row.username,
    email: row.email,
    phone: row.phone,
    birthday: row.birthday,
    city: row.city,
    address: row.address,
    allergies: row.allergies,
    spice: row.spice,
    points: row.points,
    stamps: row.stamps,
    code: row.memberCode,
    joinedAt: row.joinedAt
  };
}

/* ---------------- passwords ---------------- */

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const digest = scryptSync(password.normalize('NFKC'), salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${digest}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, digest] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !digest) return false;
  const expected = Buffer.from(digest, 'hex');
  if (expected.length !== KEY_LENGTH) return false;
  const candidate = scryptSync(password.normalize('NFKC'), salt, KEY_LENGTH);
  return timingSafeEqual(candidate, expected);
}

/* ---------------- OTP delivery ---------------- */

function otpDigest(purpose: string, identifier: string, code: string) {
  const secret = process.env.OTP_SECRET ?? process.env.JWT_SECRET ?? 'dev-only-insecure-secret';
  return createHash('sha256').update(`${purpose}:${identifier}:${code}:${secret}`).digest('hex');
}

function emailHtml(code: string) {
  return `<!doctype html><html><body style="margin:0;background:#14110f;padding:32px 16px;font-family:Georgia,serif;color:#f6f1e7">
  <table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#1b1714;border:1px solid #a8874a">
    <tr><td style="padding:28px 32px 8px">
      <p style="margin:0;font-size:11px;letter-spacing:4px;color:#a8874a">KIZUNA KITCHEN</p>
      <h1 style="margin:14px 0 0;font-size:24px;font-weight:400">Verifikasi email Anda</h1>
      <p style="margin:12px 0 0;font-size:14px;line-height:24px;color:#cfc6b8">Gunakan kode berikut untuk menyelesaikan pendaftaran akun Kizuna Circle. Kode berlaku 10 menit.</p>
    </td></tr>
    <tr><td style="padding:24px 32px">
      <p style="margin:0;padding:16px;border:1px solid #a8874a;text-align:center;font-size:30px;letter-spacing:12px;color:#d7b97f">${code}</p>
    </td></tr>
    <tr><td style="padding:0 32px 28px">
      <p style="margin:0;font-size:12px;line-height:20px;color:#8b8378">Jika Anda tidak meminta kode ini, abaikan email ini. Tidak ada akun yang dibuat tanpa verifikasi.</p>
    </td></tr>
  </table>
</body></html>`;
}

/* ---------------- store ---------------- */

interface OtpRecord {
  digest: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class CustomerAuthService {
  private readonly db: Database | null;
  private readonly production = process.env.NODE_ENV === 'production';
  private readonly memoryAccounts = new Map<string, CustomerRecord>();
  private readonly memoryOtps = new Map<string, OtpRecord>();
  private readonly lastSent = new Map<string, number>();

  constructor(private readonly auth: AuthService) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      if (this.production) {
        throw new Error('DATABASE_URL wajib diatur di produksi agar akun pelanggan tersimpan di Supabase.');
      }
      console.warn('[kizuna:auth] DATABASE_URL kosong — akun pelanggan disimpan di memori proses (dev saja).');
      this.db = null;
      return;
    }
    this.db = createDatabase(url).db;
    console.log('[kizuna:auth] Akun pelanggan memakai Postgres/Supabase.');
  }

  /* ---- account queries ---- */

  private async findByEmail(email: string): Promise<CustomerRecord | null> {
    if (!this.db) {
      return [...this.memoryAccounts.values()].find((row) => row.email === email.toLowerCase()) ?? null;
    }
    const [row] = await this.db.select().from(customerAccounts).where(eq(customerAccounts.email, email.toLowerCase())).limit(1);
    return (row as CustomerRecord | undefined) ?? null;
  }

  private async findByIdentifier(identifier: string): Promise<CustomerRecord | null> {
    const needle = identifier.trim().toLowerCase();
    if (!this.db) {
      return (
        [...this.memoryAccounts.values()].find(
          (row) => row.email.toLowerCase() === needle || row.username.toLowerCase() === needle
        ) ?? null
      );
    }
    const [row] = await this.db
      .select()
      .from(customerAccounts)
      .where(or(eq(customerAccounts.email, needle), eq(customerAccounts.username, needle)))
      .limit(1);
    return (row as CustomerRecord | undefined) ?? null;
  }

  private async findById(id: string): Promise<CustomerRecord | null> {
    if (!this.db) return this.memoryAccounts.get(id) ?? null;
    const [row] = await this.db.select().from(customerAccounts).where(eq(customerAccounts.id, id)).limit(1);
    return (row as CustomerRecord | undefined) ?? null;
  }

  private async usernameTaken(username: string, exceptId?: string): Promise<boolean> {
    if (!this.db) {
      return [...this.memoryAccounts.values()].some(
        (row) => row.id !== exceptId && row.username.toLowerCase() === username.toLowerCase()
      );
    }
    const [row] = await this.db
      .select({ id: customerAccounts.id })
      .from(customerAccounts)
      .where(eq(customerAccounts.username, username.toLowerCase()))
      .limit(1);
    return Boolean(row && row.id !== exceptId);
  }

  private async createAccount(input: {
    email: string;
    username: string;
    password: string;
    name: string;
  }): Promise<CustomerRecord> {
    const record: CustomerRecord = {
      id: randomUUID(),
      memberCode: `KZ-CIRCLE-${randomInt(100000, 1000000)}`,
      email: input.email.toLowerCase(),
      username: input.username,
      passwordHash: hashPassword(input.password),
      name: input.name,
      phone: '',
      birthday: '',
      city: '',
      address: '',
      allergies: '',
      spice: 'medium',
      points: 250,
      stamps: 0,
      joinedAt: new Date().toISOString().slice(0, 10)
    };

    if (!this.db) {
      this.memoryAccounts.set(record.id, record);
      return record;
    }

    const [row] = await this.db
      .insert(customerAccounts)
      .values({
        memberCode: record.memberCode,
        username: record.username,
        email: record.email,
        passwordHash: record.passwordHash,
        name: record.name,
        phone: record.phone,
        birthday: record.birthday,
        city: record.city,
        address: record.address,
        allergies: record.allergies,
        spice: record.spice,
        points: record.points,
        stamps: record.stamps,
        joinedAt: record.joinedAt,
        emailVerifiedAt: new Date()
      })
      .returning();
    return row as CustomerRecord;
  }

  /* ---- OTP ---- */

  private async saveOtp(identifier: string, purpose: string, code: string) {
    const digest = otpDigest(purpose, identifier, code);
    const expiresAt = new Date(Date.now() + 10 * 60_000);

    if (!this.db) {
      this.memoryOtps.set(`${purpose}:${identifier}`, { digest, expiresAt: expiresAt.getTime(), attempts: 0 });
      return;
    }

    // Only the newest code for an email/purpose may be used; older ones are void.
    await this.db
      .update(otpVerifications)
      .set({ consumedAt: new Date() })
      .where(
        and(
          eq(otpVerifications.identifier, identifier.toLowerCase()),
          eq(otpVerifications.purpose, purpose),
          isNull(otpVerifications.consumedAt)
        )
      );

    await this.db.insert(otpVerifications).values({
      identifier: identifier.toLowerCase(),
      codeHash: digest,
      purpose,
      expiresAt
    });
  }

  private async verifyOtp(identifier: string, purpose: string, code: string) {
    const needle = identifier.toLowerCase();

    if (!this.db) {
      const record = this.memoryOtps.get(`${purpose}:${needle}`);
      if (!record) return false;
      record.attempts += 1;
      if (record.attempts > 5 || record.expiresAt < Date.now()) {
        this.memoryOtps.delete(`${purpose}:${needle}`);
        return false;
      }
      const ok = record.digest === otpDigest(purpose, needle, code);
      if (ok) this.memoryOtps.delete(`${purpose}:${needle}`);
      return ok;
    }

    const [record] = await this.db
      .select()
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.identifier, needle),
          eq(otpVerifications.purpose, purpose),
          isNull(otpVerifications.consumedAt)
        )
      )
      .orderBy(desc(otpVerifications.createdAt))
      .limit(1);

    if (!record) return false;
    if (record.expiresAt.getTime() < Date.now() || record.attempts >= 5) {
      await this.db
        .update(otpVerifications)
        .set({ consumedAt: new Date() })
        .where(eq(otpVerifications.id, record.id));
      return false;
    }

    const ok = record.codeHash === otpDigest(purpose, needle, code);
    await this.db
      .update(otpVerifications)
      .set({ attempts: record.attempts + 1, ...(ok ? { consumedAt: new Date() } : {}) })
      .where(eq(otpVerifications.id, record.id));
    return ok;
  }

  private async deliverOtp(email: string, code: string) {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      if (this.production) {
        throw new ServiceUnavailableException('Email verifikasi belum dikonfigurasi. Hubungi administrator.');
      }
      console.log(`[kizuna:dev-otp] ${email} -> ${code} (berlaku 10 menit)`);
      return 'console';
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? 'Kizuna Kitchen <onboarding@resend.dev>',
        to: [email],
        subject: 'Kode verifikasi Kizuna Kitchen',
        html: emailHtml(code)
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('[kizuna:resend]', response.status, detail.slice(0, 500));
      throw new BadGatewayException('Email verifikasi gagal dikirim. Coba lagi beberapa saat.');
    }
    return 'email';
  }

  /* ---- public flows ---- */

  async requestCode(body: unknown) {
    const { email } = parseOrThrow(requestCodeSchema, body);
    const address = email.toLowerCase();

    const existing = await this.findByEmail(address);
    if (existing) throw new ConflictException('Email ini sudah terdaftar. Silakan masuk.');

    const last = this.lastSent.get(address) ?? 0;
    if (Date.now() - last < 45_000) {
      throw new HttpException('Tunggu sebentar sebelum meminta kode baru.', HttpStatus.TOO_MANY_REQUESTS);
    }
    this.lastSent.set(address, Date.now());

    const code = String(randomInt(100000, 1000000));
    await this.saveOtp(address, 'register', code);
    await this.deliverOtp(address, code);

    return { sent: true, expiresInSeconds: 600 };
  }

  async register(body: unknown, res: CookieResponse) {
    const input = parseOrThrow(registerSchema, body);
    const address = input.email.toLowerCase();

    if (await this.findByEmail(address)) {
      throw new ConflictException('Email ini sudah terdaftar. Silakan masuk.');
    }
    if (await this.usernameTaken(input.username)) {
      throw new ConflictException('Username sudah dipakai. Pilih yang lain.');
    }

    const valid = await this.verifyOtp(address, 'register', input.code);
    if (!valid) {
      throw new UnauthorizedException('Kode verifikasi tidak sesuai atau sudah kedaluwarsa.');
    }

    const record = await this.createAccount({
      email: address,
      username: input.username,
      password: input.password,
      name: input.name?.trim() || input.username
    });

    const tokens = this.auth.issueCustomerSession(record.id);
    setAuthCookies(res, tokens);
    return { member: toMember(record), expiresIn: ACCESS_TTL_SECONDS };
  }

  async login(body: unknown, res: CookieResponse) {
    const input = parseOrThrow(loginSchema, body);
    const record = await this.findByIdentifier(input.identifier);
    if (!record || !verifyPassword(input.password, record.passwordHash)) {
      throw new UnauthorizedException('Username/email atau kata sandi salah.');
    }

    const tokens = this.auth.issueCustomerSession(record.id);
    setAuthCookies(res, tokens);
    return { member: toMember(record), expiresIn: ACCESS_TTL_SECONDS };
  }

  async requestLoginCode(body: unknown) {
    const { email } = parseOrThrow(requestLoginCodeSchema, body);
    const address = email.toLowerCase();
    const existing = await this.findByEmail(address);

    const last = this.lastSent.get(address) ?? 0;
    if (Date.now() - last < 45_000) {
      throw new HttpException('Tunggu sebentar sebelum meminta kode baru.', HttpStatus.TOO_MANY_REQUESTS);
    }
    this.lastSent.set(address, Date.now());

    if (existing) {
      const code = String(randomInt(100000, 1000000));
      await this.saveOtp(address, 'login', code);
      await this.deliverOtp(address, code);
    }

    return { sent: true, expiresInSeconds: 600 };
  }

  async loginWithCode(body: unknown, res: CookieResponse) {
    const input = parseOrThrow(loginCodeSchema, body);
    const address = input.email.toLowerCase();
    const record = await this.findByEmail(address);
    if (!record) {
      throw new UnauthorizedException('Email tidak terdaftar. Silakan daftar terlebih dahulu.');
    }

    const valid = await this.verifyOtp(address, 'login', input.code);
    if (!valid) {
      throw new UnauthorizedException('Kode verifikasi tidak sesuai atau sudah kedaluwarsa.');
    }

    const tokens = this.auth.issueCustomerSession(record.id);
    setAuthCookies(res, tokens);
    return { member: toMember(record), expiresIn: ACCESS_TTL_SECONDS };
  }

  /** OAuth users have no password; the stored hash can never match scrypt input. */
  async findOrCreateOAuthAccount(email: string, name: string) {
    const existing = await this.findByEmail(email);
    if (existing) return { id: existing.id, member: toMember(existing) };

    let base =
      email
        .split('@')[0]
        ?.toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .slice(0, 15) || 'kizuna';
    if (base.length < 3) base = `kizuna${base}`;

    let username = base;
    let suffix = 1;
    while (await this.usernameTaken(username)) {
      username = `${base.slice(0, 15)}${suffix}`;
      suffix += 1;
      if (suffix > 999) {
        username = `kizuna${randomInt(1000, 10000)}`;
        break;
      }
    }

    const record = await this.createAccount({
      email,
      username,
      password: randomBytes(24).toString('hex'),
      name: name.trim().slice(0, 120) || username
    });
    return { id: record.id, member: toMember(record) };
  }

  async session(req: CookieRequest) {
    const token = requestCookie(req, ACCESS_COOKIE);
    const user = this.auth.session(token);
    if (user.kind !== 'customer') throw new UnauthorizedException('Sesi bukan akun pelanggan.');
    const record = await this.findById(user.sub);
    if (!record) throw new UnauthorizedException('Akun tidak ditemukan.');
    return { member: toMember(record) };
  }

  async updateProfile(req: CookieRequest, body: unknown) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    const record = await this.findById(user.sub);
    if (!record) throw new UnauthorizedException('Akun tidak ditemukan.');

    const input = parseOrThrow(profileSchema, body);
    if (await this.usernameTaken(input.username, record.id)) {
      throw new ConflictException('Username sudah dipakai. Pilih yang lain.');
    }

    const patch = {
      name: input.name,
      username: input.username,
      phone: input.phone,
      birthday: input.birthday,
      city: input.city,
      address: input.address,
      allergies: input.allergies,
      spice: input.spice,
      updatedAt: new Date()
    };

    if (!this.db) {
      const next = { ...record, ...patch } as CustomerRecord;
      this.memoryAccounts.set(record.id, next);
      return { member: toMember(next) };
    }

    const [row] = await this.db
      .update(customerAccounts)
      .set(patch)
      .where(eq(customerAccounts.id, record.id))
      .returning();
    return { member: toMember(row as CustomerRecord) };
  }

  async changePassword(req: CookieRequest, body: unknown) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    const record = await this.findById(user.sub);
    if (!record) throw new UnauthorizedException('Akun tidak ditemukan.');

    const input = parseOrThrow(passwordSchema, body);
    if (!verifyPassword(input.current, record.passwordHash)) {
      throw new BadRequestException('Kata sandi saat ini tidak sesuai.');
    }

    const passwordHash = hashPassword(input.next);
    if (!this.db) {
      this.memoryAccounts.set(record.id, { ...record, passwordHash });
    } else {
      await this.db
        .update(customerAccounts)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(customerAccounts.id, record.id));
    }
    return { updated: true };
  }
}

@Controller('auth/customer')
export class CustomerAuthController {
  constructor(
    private readonly customers: CustomerAuthService,
    private readonly auth: AuthService
  ) {}

  @Post('request-code')
  @HttpCode(HttpStatus.OK)
  request(@Body() body: unknown) {
    return this.customers.requestCode(body);
  }

  @Post('register')
  register(@Body() body: unknown, @Res({ passthrough: true }) res: CookieResponse) {
    return this.customers.register(body, res);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: unknown, @Res({ passthrough: true }) res: CookieResponse) {
    return this.customers.login(body, res);
  }

  @Post('request-login-code')
  @HttpCode(HttpStatus.OK)
  requestLoginCode(@Body() body: unknown) {
    return this.customers.requestLoginCode(body);
  }

  @Post('login-code')
  @HttpCode(HttpStatus.OK)
  loginCode(@Body() body: unknown, @Res({ passthrough: true }) res: CookieResponse) {
    return this.customers.loginWithCode(body, res);
  }

  @Get('session')
  session(@Req() req: CookieRequest) {
    return this.customers.session(req);
  }

  @Patch('profile')
  profile(@Req() req: CookieRequest, @Body() body: unknown) {
    return this.customers.updateProfile(req, body);
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  password(@Req() req: CookieRequest, @Body() body: unknown) {
    return this.customers.changePassword(req, body);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Req() req: CookieRequest, @Res({ passthrough: true }) res: CookieResponse) {
    this.auth.logout(requestCookie(req, REFRESH_COOKIE));
    clearAuthCookies(res);
    return { signedOut: true };
  }
}

@Module({
  imports: [AuthModule],
  controllers: [CustomerAuthController],
  providers: [CustomerAuthService],
  exports: [CustomerAuthService]
})
export class CustomerAuthModule {}
