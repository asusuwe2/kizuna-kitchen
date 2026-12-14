import { BadRequestException, Body, Controller, Get, Injectable, Module, Param, Post } from '@nestjs/common';
import { newsletterSchema, outlets, reservationSchema } from '@kizuna/shared';
import { parseOrThrow } from '../common/zod';
import { createDatabase, type Database } from '../db';
import { reservations as reservationsTable, newsletterSubscribers as newsletterTable, outlets as outletsTable } from '@kizuna/db/schema';
import { and, eq } from 'drizzle-orm';

interface StoredReservation {
  code: string;
  createdAt: string;
  name: string;
  email: string;
  date: string;
  time: string;
  people: number;
  outletCode: string;
  status: 'confirmed';
}

@Injectable()
export class EngagementService {
  private readonly db: Database | null;
  private readonly subscribers = new Map<string, string>();
  private readonly reservations = new Map<string, StoredReservation>();
  private readonly outletIdCache = new Map<string, string>();

  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      if (process.env.NODE_ENV === 'production') {
        console.warn('[kizuna:engagement] DATABASE_URL kosong — data disimpan di memori (dev saja).');
      }
      this.db = null;
      return;
    }
    this.db = createDatabase(url).db;
    console.log('[kizuna:engagement] Memakai Postgres/Supabase.');
  }

  private async ensureOutletId(code: string): Promise<string> {
    if (!this.db) return code;
    const cached = this.outletIdCache.get(code);
    if (cached) return cached;
    const [existing] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, code)).limit(1);
    if (existing) {
      this.outletIdCache.set(code, existing.id);
      return existing.id;
    }
    const shared = outlets.find((item) => item.code === code);
    if (!shared) throw new BadRequestException('Outlet tidak ditemukan');
    const [inserted] = await this.db
      .insert(outletsTable)
      .values({ code: shared.code, name: shared.name, mall: shared.mall, city: shared.city, floor: shared.floor, phone: shared.phone })
      .onConflictDoNothing({ target: outletsTable.code })
      .returning();
    if (inserted) {
      this.outletIdCache.set(code, inserted.id);
      return inserted.id;
    }
    const [again] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, code)).limit(1);
    if (again) {
      this.outletIdCache.set(code, again.id);
      return again.id;
    }
    throw new BadRequestException('Outlet tidak ditemukan');
  }

  async subscribe(body: unknown) {
    const { email } = parseOrThrow(newsletterSchema, body);
    const normalized = email.trim().toLowerCase();

    if (this.db) {
      await this.db.insert(newsletterTable).values({ email: normalized }).onConflictDoNothing({ target: newsletterTable.email });
    } else {
      this.subscribers.set(normalized, new Date().toISOString());
    }
    return { subscribed: true, email: normalized };
  }

  async reserve(body: unknown) {
    const data = parseOrThrow(reservationSchema, body);
    const outlet = outlets.find((item) => item.code === data.outletCode);
    if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');

    const code = `RSV-${outlet.code.replace('KZ-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reservation: StoredReservation = {
      code,
      createdAt: new Date().toISOString(),
      name: data.name,
      email: data.email,
      date: data.date,
      time: data.time,
      people: data.people,
      outletCode: outlet.code,
      status: 'confirmed'
    };

    if (this.db) {
      const outletId = await this.ensureOutletId(outlet.code);
      await this.db.insert(reservationsTable).values({
        code,
        outletId,
        guestName: data.name,
        guestEmail: data.email,
        guestPhone: null,
        reservedAt: new Date(`${data.date}T${data.time}:00`),
        partySize: data.people,
        status: 'confirmed'
      });
    } else {
      this.reservations.set(code, reservation);
    }
    return reservation;
  }

  async getReservation(code: string) {
    const key = code.toUpperCase();
    if (this.db) {
      const [row] = await this.db.select().from(reservationsTable).where(eq(reservationsTable.code, key)).limit(1);
      if (!row) throw new BadRequestException('Kode reservasi tidak ditemukan');
      const [outlet] = await this.db.select().from(outletsTable).where(eq(outletsTable.id, row.outletId)).limit(1);
      return {
        code: row.code,
        createdAt: row.createdAt.toISOString(),
        name: row.guestName,
        email: row.guestEmail,
        date: row.reservedAt.toISOString().slice(0, 10),
        time: row.reservedAt.toISOString().slice(11, 16),
        people: row.partySize,
        outletCode: outlet?.code ?? '',
        status: row.status as 'confirmed'
      };
    }
    const reservation = this.reservations.get(key);
    if (!reservation) throw new BadRequestException('Kode reservasi tidak ditemukan');
    return reservation;
  }
}

@Controller()
export class EngagementController {
  constructor(private readonly engagement: EngagementService) {}

  @Post('newsletter')
  async subscribe(@Body() body: unknown) {
    return this.engagement.subscribe(body);
  }

  @Post('reservations')
  async reserve(@Body() body: unknown) {
    return this.engagement.reserve(body);
  }

  @Get('reservations/:code')
  async reservation(@Param('code') code: string) {
    return this.engagement.getReservation(code);
  }
}

@Module({ controllers: [EngagementController], providers: [EngagementService] })
export class EngagementModule {}
