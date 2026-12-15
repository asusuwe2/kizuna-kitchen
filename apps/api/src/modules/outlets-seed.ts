import { Injectable, OnModuleInit } from '@nestjs/common';
import { outlets as sharedOutlets } from '@kizuna/shared';
import { createDatabase, type Database } from '../db';
import { outlets as outletsTable } from '@kizuna/db/schema';

/**
 * Seeds the `outlets` table from the shared catalog on startup so that
 * durable storage (orders, reservations) can map outlet codes to DB UUIDs
 * without creating rows on demand. No-op when DATABASE_URL is unset (dev).
 */
@Injectable()
export class OutletSeedService implements OnModuleInit {
  private readonly db: Database | null;

  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      this.db = null;
      return;
    }
    this.db = createDatabase(url).db;
  }

  async onModuleInit() {
    if (!this.db) return;
    for (const outlet of sharedOutlets) {
      await this.db
        .insert(outletsTable)
        .values({
          code: outlet.code,
          name: outlet.name,
          mall: outlet.mall,
          city: outlet.city,
          floor: outlet.floor,
          phone: outlet.phone
        })
        .onConflictDoNothing({ target: outletsTable.code });
    }
    console.log(`[kizuna:outlets] Seeded ${sharedOutlets.length} outlets.`);
  }
}