import { BadRequestException, Controller, ForbiddenException, Get, Injectable, Module, Param, Post, Body, Req, Query, Patch } from '@nestjs/common';
import { outlets } from '@kizuna/shared';
import { SessionUser } from './auth';
import { AuthModule, AuthService } from './auth';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { createDatabase, type Database } from '../db';
import { outletStocks as outletStocksTable, ingredients as ingredientsTable, outlets as outletsTable } from '@kizuna/db/schema';
import { eq } from 'drizzle-orm';
import { roleHasModule } from '../common/rbac-guard';

interface StockRow {
  ingredientId: string;
  ingredientName: string;
  unit: string;
  quantity: number;
  minimumQuantity: number;
  expiryDate: string | null;
  low: boolean;
}

interface Movement {
  id: string;
  outletCode: string;
  itemId: string;
  ingredientName: string;
  type: 'in' | 'out' | 'adjust' | 'transfer' | 'opname';
  qty: number;
  fromOutlet?: string | null;
  toOutlet?: string | null;
  reason: string | null;
  userId: string;
  createdAt: string;
}

interface OpnameSession {
  id: string;
  outletCode: string;
  status: 'open' | 'finished';
  createdBy: string;
  createdAt: string;
  finishedAt: string | null;
  lines: { itemId: string; ingredientName: string; systemQty: number; countedQty: number; diff: number; note: string | null }[];
}

interface Lot {
  id: string;
  itemId: string;
  lotCode: string;
  qty: number;
  expiredAt: string | null;
  receivedAt: string;
  supplierId: string | null;
}

const uid = () => Math.random().toString(36).slice(2, 10);

@Injectable()
export class InventoryService {
  private readonly db: Database | null;
  private readonly movements: Movement[] = [];
  private readonly opnames: OpnameSession[] = [];
  private readonly lots: Lot[] = [];
  private readonly transfers: { id: string; itemId: string; ingredientName: string; fromOutlet: string; toOutlet: string; qty: number; userId: string; createdAt: string }[] = [];
  // in-memory stock override (per outlet+item) when no DB
  private readonly stockOverride = new Map<string, { quantity: number; minimumQuantity: number; unit: string; ingredientName: string; expiryDate: string | null }>();

  constructor() {
    const url = process.env.DATABASE_URL;
    this.db = url ? createDatabase(url).db : null;
  }

  private async ensureOutlet(code: string) {
    const shared = outlets.find((o) => o.code === code.toUpperCase());
    if (!shared) throw new BadRequestException('Outlet tidak ditemukan');
    return shared;
  }

  async listStocks(code: string): Promise<StockRow[]> {
    const outletCode = code.toUpperCase();
    if (this.db) {
      const [outlet] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, outletCode)).limit(1);
      if (!outlet) return [];
      const rows = await this.db
        .select({ stock: outletStocksTable, ingredient: ingredientsTable })
        .from(outletStocksTable)
        .innerJoin(ingredientsTable, eq(outletStocksTable.ingredientId, ingredientsTable.id))
        .where(eq(outletStocksTable.outletId, outlet.id));
      return rows.map((r) => ({
        ingredientId: r.ingredient.id,
        ingredientName: r.ingredient.name,
        unit: r.ingredient.unit,
        quantity: Number(r.stock.quantity),
        minimumQuantity: Number(r.stock.minimumQuantity),
        expiryDate: r.stock.expiryDate ? r.stock.expiryDate.toISOString() : null,
        low: Number(r.stock.quantity) <= Number(r.stock.minimumQuantity)
      }));
    }
    // in-memory: return override or empty seeded demo
    const rows: StockRow[] = [];
    for (const [key, v] of this.stockOverride) {
      if (key.startsWith(outletCode + '::')) {
        const itemId = key.split('::')[1]!;
        rows.push({ ingredientId: itemId, ingredientName: v.ingredientName, unit: v.unit, quantity: v.quantity, minimumQuantity: v.minimumQuantity, expiryDate: v.expiryDate, low: v.quantity <= v.minimumQuantity });
      }
    }
    return rows;
  }

  // seed demo stock for an outlet (used when no DB)
  async seedDemo(code: string) {
    const outletCode = code.toUpperCase();
    const demo = [
      { id: 'ing-rice', name: 'Beras', unit: 'kg', qty: 25, min: 5, expiry: null },
      { id: 'ing-chicken', name: 'Ayam', unit: 'kg', qty: 8, min: 10, expiry: new Date(Date.now() + 3 * 86400000).toISOString() },
      { id: 'ing-oil', name: 'Minyak', unit: 'L', qty: 12, min: 4, expiry: null },
      { id: 'ing-salt', name: 'Garam', unit: 'kg', qty: 3, min: 2, expiry: null },
    ];
    for (const d of demo) {
      const key = `${outletCode}::${d.id}`;
      if (!this.stockOverride.has(key)) {
        this.stockOverride.set(key, { quantity: d.qty, minimumQuantity: d.min, unit: d.unit, ingredientName: d.name, expiryDate: d.expiry });
      }
    }
  }

  private getStock(outletCode: string, itemId: string) {
    const key = `${outletCode}::${itemId}`;
    let v = this.stockOverride.get(key);
    if (!v) {
      v = { quantity: 0, minimumQuantity: 0, unit: 'pcs', ingredientName: itemId, expiryDate: null };
      this.stockOverride.set(key, v);
    }
    return v;
  }

  private adjustStock(outletCode: string, itemId: string, ingredientName: string, unit: string, delta: number) {
    const v = this.getStock(outletCode, itemId);
    v.ingredientName = ingredientName || v.ingredientName;
    v.unit = unit || v.unit;
    v.quantity = Math.max(0, v.quantity + delta);
    return v;
  }

  async opnameStart(outletCode: string, userId: string) {
    await this.ensureOutlet(outletCode);
    await this.seedDemo(outletCode);
    const stocks = await this.listStocks(outletCode);
    const session: OpnameSession = {
      id: uid(),
      outletCode: outletCode.toUpperCase(),
      status: 'open',
      createdBy: userId,
      createdAt: new Date().toISOString(),
      finishedAt: null,
      lines: stocks.map((s) => ({ itemId: s.ingredientId, ingredientName: s.ingredientName, systemQty: s.quantity, countedQty: s.quantity, diff: 0, note: null }))
    };
    this.opnames.push(session);
    return session;
  }

  async opnameLines(outletCode: string, sessionId: string, lines: { itemId: string; countedQty: number; note?: string | null }[]) {
    const s = this.opnames.find((o) => o.id === sessionId && o.outletCode === outletCode.toUpperCase());
    if (!s) throw new BadRequestException('Session opname tidak ditemukan');
    if (s.status !== 'open') throw new BadRequestException('Session sudah ditutup');
    for (const l of lines) {
      const line = s.lines.find((x) => x.itemId === l.itemId);
      if (line) {
        line.countedQty = l.countedQty;
        line.diff = l.countedQty - line.systemQty;
        if (l.note !== undefined) line.note = l.note ?? null;
      }
    }
    return s;
  }

  async opnameFinish(outletCode: string, sessionId: string, userId: string) {
    const s = this.opnames.find((o) => o.id === sessionId && o.outletCode === outletCode.toUpperCase());
    if (!s) throw new BadRequestException('Session opname tidak ditemukan');
    if (s.status !== 'open') throw new BadRequestException('Session sudah ditutup');
    for (const line of s.lines) {
      const stock = await this.listStocks(outletCode).then((rows) => rows.find((r) => r.ingredientId === line.itemId));
      const unit = stock?.unit ?? 'pcs';
      const name = stock?.ingredientName ?? line.ingredientName;
      this.adjustStock(outletCode, line.itemId, name, unit, line.diff);
      if (line.diff !== 0) {
        this.movements.push({ id: uid(), outletCode: outletCode.toUpperCase(), itemId: line.itemId, ingredientName: name, type: 'opname', qty: line.diff, fromOutlet: null, toOutlet: null, reason: line.note ?? 'opname', userId, createdAt: new Date().toISOString() });
      }
    }
    s.status = 'finished';
    s.finishedAt = new Date().toISOString();
    return s;
  }

  async listOpnames(outletCode: string) {
    return this.opnames.filter((o) => o.outletCode === outletCode.toUpperCase());
  }

  async adjust(outletCode: string, itemId: string, ingredientName: string, unit: string, qty: number, reason: string, userId: string) {
    await this.ensureOutlet(outletCode);
    await this.seedDemo(outletCode);
    const v = this.adjustStock(outletCode, itemId, ingredientName, unit, qty);
    const rec = { id: uid(), itemId, ingredientName: v.ingredientName, qty, reason, userId, createdAt: new Date().toISOString() };
    this.movements.push({ id: uid(), outletCode: outletCode.toUpperCase(), itemId, ingredientName: v.ingredientName, type: 'adjust', qty, fromOutlet: null, toOutlet: null, reason, userId, createdAt: new Date().toISOString() });
    return rec;
  }

  async transfer(outletCode: string, itemId: string, ingredientName: string, unit: string, toOutlet: string, qty: number, userId: string) {
    await this.ensureOutlet(outletCode);
    await this.ensureOutlet(toOutlet);
    await this.seedDemo(outletCode);
    await this.seedDemo(toOutlet);
    const src = this.getStock(outletCode, itemId);
    if (src.quantity < qty) throw new BadRequestException('Stok sumber tidak cukup');
    src.quantity -= qty;
    src.ingredientName = ingredientName || src.ingredientName;
    src.unit = unit || src.unit;
    const dst = this.getStock(toOutlet, itemId);
    dst.quantity += qty;
    dst.ingredientName = ingredientName || dst.ingredientName;
    dst.unit = unit || dst.unit;
    const rec = { id: uid(), itemId, ingredientName: ingredientName || src.ingredientName, fromOutlet: outletCode.toUpperCase(), toOutlet: toOutlet.toUpperCase(), qty, userId, createdAt: new Date().toISOString() };
    this.transfers.push(rec);
    this.movements.push({ id: uid(), outletCode: outletCode.toUpperCase(), itemId, ingredientName: rec.ingredientName, type: 'transfer', qty: -qty, fromOutlet: outletCode.toUpperCase(), toOutlet: toOutlet.toUpperCase(), reason: 'transfer keluar', userId, createdAt: new Date().toISOString() });
    this.movements.push({ id: uid(), outletCode: toOutlet.toUpperCase(), itemId, ingredientName: rec.ingredientName, type: 'transfer', qty: qty, fromOutlet: outletCode.toUpperCase(), toOutlet: toOutlet.toUpperCase(), reason: 'transfer masuk', userId, createdAt: new Date().toISOString() });
    return rec;
  }

  async movementsList(outletCode: string, itemId?: string) {
    const code = outletCode.toUpperCase();
    let rows = this.movements.filter((m) => m.outletCode === code);
    if (itemId) rows = rows.filter((m) => m.itemId === itemId);
    return rows.slice(-200).reverse();
  }

  async expiring(outletCode: string, days = 7) {
    await this.seedDemo(outletCode);
    const stocks = await this.listStocks(outletCode);
    const cutoff = Date.now() + days * 86400000;
    return stocks.filter((s) => s.expiryDate && new Date(s.expiryDate).getTime() <= cutoff);
  }

  async receiveLot(outletCode: string, itemId: string, ingredientName: string, unit: string, lotCode: string, qty: number, expiredAt: string | null, supplierId: string | null, userId: string) {
    const lot: Lot = { id: uid(), itemId, lotCode, qty, expiredAt, receivedAt: new Date().toISOString(), supplierId };
    this.lots.push(lot);
    this.adjustStock(outletCode, itemId, ingredientName, unit, qty);
    this.movements.push({ id: uid(), outletCode: outletCode.toUpperCase(), itemId, ingredientName, type: 'in', qty, fromOutlet: null, toOutlet: outletCode.toUpperCase(), reason: `receive lot ${lotCode}`, userId, createdAt: new Date().toISOString() });
    return lot;
  }
}

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService, private readonly auth: AuthService) {}

  private async staff(req: CookieRequest, outletCode: string, roles = ['inventory', 'manajer']) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan outlet');
    if (!roleHasModule(user.role, 'inventory') && !roles.includes(user.role)) throw new ForbiddenException('Role tidak diizinkan');
    if (user.outletCode !== outletCode.toUpperCase()) throw new ForbiddenException('Outlet tidak sesuai');
    return user;
  }

  @Get('outlet/:code/stocks')
  async stocks(@Param('code') code: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    await this.inventory.seedDemo(code);
    return this.inventory.listStocks(code);
  }

  @Get('outlet/:code/expiring')
  async expiring(@Param('code') code: string, @Query('days') days: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.inventory.expiring(code, days ? Number(days) : 7);
  }

  @Get('outlet/:code/movements')
  async movements(@Param('code') code: string, @Query('itemId') itemId: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.inventory.movementsList(code, itemId);
  }

  @Get('outlet/:code/opnames')
  async opnames(@Param('code') code: string, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.inventory.listOpnames(code);
  }

  @Post('outlet/:code/opname/start')
  async opnameStart(@Param('code') code: string, @Req() req: CookieRequest) {
    const user = await this.staff(req, code);
    return this.inventory.opnameStart(code, user.sub);
  }

  @Post('outlet/:code/opname/:id/lines')
  async opnameLines(@Param('code') code: string, @Param('id') id: string, @Body() body: { lines: { itemId: string; countedQty: number; note?: string | null }[] }, @Req() req: CookieRequest) {
    await this.staff(req, code);
    return this.inventory.opnameLines(code, id, body.lines ?? []);
  }

  @Post('outlet/:code/opname/:id/finish')
  async opnameFinish(@Param('code') code: string, @Param('id') id: string, @Req() req: CookieRequest) {
    const user = await this.staff(req, code);
    return this.inventory.opnameFinish(code, id, user.sub);
  }

  @Post('outlet/:code/adjust')
  async adjust(@Param('code') code: string, @Body() body: { itemId: string; ingredientName: string; unit: string; qty: number; reason: string }, @Req() req: CookieRequest) {
    const user = await this.staff(req, code);
    return this.inventory.adjust(code, body.itemId, body.ingredientName, body.unit, Number(body.qty), body.reason, user.sub);
  }

  @Post('outlet/:code/transfer')
  async transfer(@Param('code') code: string, @Body() body: { itemId: string; ingredientName: string; unit: string; toOutlet: string; qty: number }, @Req() req: CookieRequest) {
    const user = await this.staff(req, code, ['manajer', 'inventory']);
    return this.inventory.transfer(code, body.itemId, body.ingredientName, body.unit, body.toOutlet, Number(body.qty), user.sub);
  }

  @Post('outlet/:code/receive')
  async receive(@Param('code') code: string, @Body() body: { itemId: string; ingredientName: string; unit: string; lotCode: string; qty: number; expiredAt?: string | null; supplierId?: string | null }, @Req() req: CookieRequest) {
    const user = await this.staff(req, code);
    return this.inventory.receiveLot(code, body.itemId, body.ingredientName, body.unit, body.lotCode, Number(body.qty), body.expiredAt ?? null, body.supplierId ?? null, user.sub);
  }

}

@Module({ imports: [AuthModule], controllers: [InventoryController], providers: [InventoryService], exports: [InventoryService] })
export class InventoryModule {}
