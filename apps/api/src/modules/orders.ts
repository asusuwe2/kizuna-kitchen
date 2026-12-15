import { BadRequestException, Body, Controller, ForbiddenException, Get, Header, Injectable, Module, Param, Post, Req } from '@nestjs/common';
import { checkoutSchema, calcTotals, menus, outlets } from '@kizuna/shared';
import { z } from 'zod';
import { SessionUser } from './auth';
import { parseOrThrow } from '../common/zod';
import { AuthModule, AuthService } from './auth';
import { OutletBridge, OutletBridgeModule } from './outlet-bridge';
import { readStore, writeStore } from '../common/persist';
import { roleHasModule } from '../common/rbac-guard';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { createDatabase, type Database } from '../db';
import {
  orders as ordersTable,
  orderItems as orderItemsTable,
  outlets as outletsTable,
  payments as paymentsTable
} from '@kizuna/db/schema';
import { and, eq } from 'drizzle-orm';
import {
  canApplyPaymentStatus,
  paymentStatusFromMidtrans,
  paymentStatusFromMidtransSnap,
  type PaymentOrderStatus
} from './payment-state';

interface StoredOrder {
  id: string;
  createdAt: string;
  outletCode: string;
  outletName: string;
  status: 'pending_payment' | 'paid' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  totals: ReturnType<typeof calcTotals>;
  lines: { id: string; qty: number; price: number; name: string }[];
  customer: { name: string; email: string };
  paymentMethod: string;
  paymentType?: string;
}

function notesOf(order: StoredOrder): string {
  return JSON.stringify({ name: order.customer.name, email: order.customer.email, extra: order.paymentMethod === 'Tunai di kasir' ? '' : '' });
}

@Injectable()
export class OrdersService {
  private readonly db: Database | null;
  private readonly orders = new Map<string, StoredOrder>();
  private readonly outletIdCache = new Map<string, string>();
  private readonly midtransTokens = new Map<string, string>();

  constructor(private readonly bridge: OutletBridge) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      if (process.env.NODE_ENV === 'production') {
        console.warn('[kizuna:orders] DATABASE_URL kosong — pesanan disimpan di memori (dev saja).');
      }
      this.db = null;
      const saved = readStore<Record<string, StoredOrder>>('orders', {});
      for (const [id, order] of Object.entries(saved)) this.orders.set(id, order);
      if (Object.keys(saved).length) console.log(`[kizuna:orders] ${Object.keys(saved).length} pesanan dimuat dari file.`);
      return;
    }
    const { client, db } = createDatabase(url);
    this.db = db;
    console.log('[kizuna:orders] Memakai Postgres/Supabase.');
    // Idempotent: menu ids are catalog slugs ('gyu-tataki'), not UUIDs.
    void (async () => {
      try {
        await client.unsafe('ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_id_menus_id_fk');
        await client.unsafe(
          "DO $$ BEGIN IF (SELECT data_type FROM information_schema.columns WHERE table_name='order_items' AND column_name='menu_id') = 'uuid' THEN ALTER TABLE order_items ALTER COLUMN menu_id TYPE varchar(80) USING menu_id::text; END IF; END $$"
        );
        await client.unsafe('ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method varchar(80)');
        await client.unsafe('ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_type varchar(40)');
        console.log('[kizuna:orders] skema order_items.menu_id diverifikasi.');
      } catch (error) {
        console.error('[kizuna:orders] migrasi menu_id gagal', error);
      }
    })();
  }

  /** Simpan pesanan ke file saat tidak memakai database. */
  private persistOrders() {
    if (this.db) return;
    writeStore('orders', Object.fromEntries(this.orders));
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

  private async outletByCode(code: string) {
    if (!this.db) return null;
    const cached = this.outletIdCache.get(code);
    if (cached) {
      const [row] = await this.db.select().from(outletsTable).where(eq(outletsTable.id, cached)).limit(1);
      if (row) return row;
    }
    const [row] = await this.db.select().from(outletsTable).where(eq(outletsTable.code, code)).limit(1);
    if (row) this.outletIdCache.set(code, row.id);
    return row ?? null;
  }

  private async outletById(id: string) {
    if (!this.db) return null;
    const [row] = await this.db.select().from(outletsTable).where(eq(outletsTable.id, id)).limit(1);
    return row ?? null;
  }

  private rowToOrder(row: any, items: any[], outlet: any): StoredOrder {
    let customer = { name: '', email: '' };
    try {
      const parsed = JSON.parse(row.notes ?? '{}');
      customer = { name: parsed.name ?? '', email: parsed.email ?? '' };
    } catch {
      customer = { name: row.notes ?? '', email: '' };
    }
    return {
      id: row.code,
      createdAt: row.createdAt.toISOString(),
      outletCode: outlet?.code ?? '',
      outletName: outlet?.name ?? '',
      status: row.status,
      totals: {
        subtotal: row.subtotal,
        promoDiscount: row.discount ?? 0,
        pointsDiscount: 0,
        tax: row.tax,
        service: row.serviceCharge ?? 0,
        total: row.total,
        pointsEarned: 0
      } as any,
      lines: items.map((it) => ({ id: it.menuId, qty: it.quantity, price: it.unitPrice, name: it.menuId })),
      customer,
      paymentMethod: row.paymentMethod ?? '',
      paymentType: row.paymentType ?? undefined
    };
  }

  async create(body: unknown) {
    const data = parseOrThrow(checkoutSchema, body);
    const outlet = outlets.find((item) => item.code === data.outletCode);
    if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');

    const lines = data.lines.map((line) => {
      const menu = menus.find((item) => item.id === line.id);
      if (!menu) throw new BadRequestException(`Menu ${line.id} tidak tersedia`);
      return { id: menu.id, qty: line.qty, price: menu.price, name: menu.name.id };
    });

    const totals = calcTotals({ lines, promoValid: (data.promoCode ?? '').toUpperCase() === 'KIZUNA10', usePoints: data.usePoints });
    const order: StoredOrder = {
      id: `KZ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      outletCode: outlet.code,
      outletName: outlet.name,
      status: 'pending_payment',
      totals,
      lines,
      customer: { name: data.name, email: data.email },
      paymentMethod: data.paymentMethod
    };

    if (this.db) {
      const outletId = await this.ensureOutletId(outlet.code);
      await this.db.insert(ordersTable).values({
        code: order.id,
        outletId,
        orderType: data.orderType,
        status: 'pending_payment',
        subtotal: totals.subtotal,
        tax: totals.tax,
        serviceCharge: totals.service,
        discount: totals.promoDiscount + totals.pointsDiscount,
        total: totals.total,
        notes: JSON.stringify({ name: data.name, email: data.email }),
        paymentMethod: data.paymentMethod
      } as any);
      // fetch inserted order id
      const [inserted] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, order.id)).limit(1);
      if (inserted) {
        await this.db.insert(orderItemsTable).values(
          lines.map((l) => ({ orderId: inserted.id, menuId: l.id, quantity: l.qty, unitPrice: l.price }))
        );
      }
    } else {
      this.orders.set(order.id, order);
      this.persistOrders();
    }
    return order;
  }

  private readonly posSchema = z.object({
    table: z.string().trim().min(1).max(8),
    lines: z.array(z.object({ id: z.string(), qty: z.number().int().positive() })).min(1),
    paymentMethod: z.string().trim().min(1).max(80).optional()
  });

  async createPos(staff: SessionUser, body: unknown) {
    if (!staff.outletCode) throw new BadRequestException('Staf tidak terikat ke outlet');
    const data = parseOrThrow(this.posSchema, body);
    const outlet = outlets.find((item) => item.code === staff.outletCode);
    if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');

    const lines = data.lines.map((line) => {
      const menu = menus.find((item) => item.id === line.id);
      if (!menu) throw new BadRequestException(`Menu ${line.id} tidak tersedia`);
      return { id: menu.id, qty: line.qty, price: menu.price, name: menu.name.id };
    });

    const totals = calcTotals({ lines, promoValid: false, usePoints: false });
    const order: StoredOrder = {
      id: `KZ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      outletCode: outlet.code,
      outletName: outlet.name,
      status: 'pending_payment',
      totals,
      lines,
      customer: { name: `Meja ${data.table} · Tamu POS`, email: 'pos@kizuna.local' },
      paymentMethod: data.paymentMethod ?? 'Tunai di kasir'
    };

    if (this.db) {
      const outletId = await this.ensureOutletId(outlet.code);
      await this.db.insert(ordersTable).values({
        code: order.id,
        outletId,
        orderType: 'dine-in',
        status: 'pending_payment',
        subtotal: totals.subtotal,
        tax: totals.tax,
        serviceCharge: totals.service,
        discount: totals.promoDiscount + totals.pointsDiscount,
        total: totals.total,
        notes: JSON.stringify({ name: order.customer.name, email: order.customer.email }),
        paymentMethod: order.paymentMethod
      } as any);
      const [inserted] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, order.id)).limit(1);
      if (inserted) {
        await this.db.insert(orderItemsTable).values(
          lines.map((l) => ({ orderId: inserted.id, menuId: l.id, quantity: l.qty, unitPrice: l.price }))
        );
      }
    } else {
      this.orders.set(order.id, order);
      this.persistOrders();
    }
    return order;
  }

  async get(id: string) {
    if (this.db) {
      const [row] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, id)).limit(1);
      if (!row) return null;
      const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, row.id));
      const outlet = await this.outletById(row.outletId);
      return this.rowToOrder(row, items, outlet);
    }
    return this.orders.get(id) ?? null;
  }

  async updateStatus(id: string, status: StoredOrder['status'], paymentType?: string) {
    if (this.db) {
      const [row] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, id)).limit(1);
      if (!row) return null;
      await this.db.update(ordersTable).set({ status, paymentType: paymentType ?? row.paymentType, updatedAt: new Date() }).where(eq(ordersTable.code, id));
      const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, row.id));
      const outlet = await this.outletById(row.outletId);
      const updated = { ...row, status, paymentType: paymentType ?? row.paymentType };
      return this.rowToOrder(updated, items, outlet);
    }
    const order = this.orders.get(id);
    if (!order) return null;
    order.status = status;
    if (paymentType) order.paymentType = paymentType;
    this.persistOrders();
    if (status === 'paid') this.notifyPaid(order);
    return order;
  }

  async updatePaymentStatus(id: string, status: PaymentOrderStatus, paymentType?: string) {
    if (this.db) {
      const [row] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, id)).limit(1);
      if (!row) return null;

      if (!canApplyPaymentStatus(row.status, status)) {
        const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, row.id));
        const outlet = await this.outletById(row.outletId);
        return { order: this.rowToOrder(row, items, outlet), updated: false };
      }

      const [updated] = await this.db
        .update(ordersTable)
        .set({ status, paymentType: paymentType ?? row.paymentType, updatedAt: new Date() })
        .where(and(eq(ordersTable.code, id), eq(ordersTable.status, 'pending_payment')))
        .returning();

      if (!updated) {
        const [latest] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, id)).limit(1);
        if (!latest) return null;
        const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, latest.id));
        const outlet = await this.outletById(latest.outletId);
        return { order: this.rowToOrder(latest, items, outlet), updated: false };
      }

      const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, updated.id));
      const outlet = await this.outletById(updated.outletId);
      return { order: this.rowToOrder(updated, items, outlet), updated: true };
    }

    const order = this.orders.get(id);
    if (!order) return null;
    if (!canApplyPaymentStatus(order.status, status)) {
      return { order, updated: false };
    }

    order.status = status;
    if (paymentType) order.paymentType = paymentType;
    this.persistOrders();
    if (status === 'paid') this.notifyPaid(order);
    return { order, updated: true };
  }

  async storeMidtransTransaction(orderId: string, token: string) {
    if (this.db) {
      const [order] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, orderId)).limit(1);
      if (!order) throw new BadRequestException('Pesanan tidak ditemukan');
      await this.db
        .insert(paymentsTable)
        .values({
          orderId: order.id,
          method: 'midtrans',
          provider: 'midtrans',
          midtransId: token,
          amount: order.total,
          status: 'pending'
        })
        .onConflictDoUpdate({
          target: paymentsTable.orderId,
          set: { midtransId: token, status: 'pending', updatedAt: new Date() }
        });
      return;
    }
    this.midtransTokens.set(orderId, token);
  }

  private async getMidtransTransaction(orderId: string) {
    if (!this.db) return this.midtransTokens.get(orderId) ?? null;
    const [order] = await this.db.select().from(ordersTable).where(eq(ordersTable.code, orderId)).limit(1);
    if (!order) return null;
    const [payment] = await this.db.select().from(paymentsTable).where(eq(paymentsTable.orderId, order.id)).limit(1);
    return payment?.midtransId ?? null;
  }

  /** Mengirim pesanan pelanggan yang sudah dibayar ke papan outlet (KDS + POS). */
  private notifyPaid(order: StoredOrder) {
    if (order.customer.email.endsWith('@kizuna.local')) return;
    this.bridge.emitPaid({
      id: order.id,
      outletCode: order.outletCode,
      customerName: order.customer.name,
      status: order.status,
      lines: order.lines.map((line) => ({ menuId: line.id, name: line.name, qty: line.qty, price: line.price }))
    });
  }

  /** Public, PII-free view used by the payment return page. */
  async status(id: string) {
    let order = await this.get(id);
    if (!order) return null;
    if (order.status === 'pending_payment') {
      order = (await this.reconcilePendingPayment(order)) ?? order;
    }
    return {
      id: order.id,
      status: order.status,
      outletName: order.outletName,
      totals: order.totals,
      paymentMethod: order.paymentMethod,
      paymentType: order.paymentType ?? null,
      createdAt: order.createdAt
    };
  }

  private async reconcilePendingPayment(order: StoredOrder) {
    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
    if (!serverKey) return null;

    const token = await this.getMidtransTransaction(order.id);
    if (token) {
      const endpoints =
        process.env.MIDTRANS_IS_PRODUCTION === 'true'
          ? ['https://app.midtrans.com', 'https://app.sandbox.midtrans.com']
          : ['https://app.sandbox.midtrans.com', 'https://app.midtrans.com'];
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`${endpoint}/snap/v1/transactions/${encodeURIComponent(token)}`, {
            headers: {
              Accept: 'application/json',
              Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`
            },
            cache: 'no-store'
          });
          const data = (await response.json()) as unknown;
          const status = paymentStatusFromMidtransSnap(response.status, data);
          if (status) {
            const paymentType =
              typeof data === 'object' &&
              data !== null &&
              'result' in data &&
              typeof data.result === 'object' &&
              data.result !== null &&
              'payment_type' in data.result &&
              typeof data.result.payment_type === 'string'
                ? data.result.payment_type
                : undefined;
            const result = await this.updatePaymentStatus(order.id, status, paymentType);
            return result?.order ?? null;
          }
        } catch (error) {
          console.error('[kizuna:midtrans] Snap status reconciliation failed', endpoint, error);
        }
      }
    }

    const sandboxEndpoint = 'https://api.sandbox.midtrans.com';
    const productionEndpoint = 'https://api.midtrans.com';
    const endpoints =
      process.env.MIDTRANS_IS_PRODUCTION === 'true'
        ? [productionEndpoint, sandboxEndpoint]
        : [sandboxEndpoint, productionEndpoint];

    let data:
      | {
          order_id?: string;
          gross_amount?: string;
          transaction_status?: string;
          fraud_status?: string;
          payment_type?: string;
        }
      | undefined;

    for (const endpoint of endpoints) {
      let response: Response;
      try {
        response = await fetch(`${endpoint}/v2/${encodeURIComponent(order.id)}/status`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`
          },
          cache: 'no-store'
        });
      } catch (error) {
        console.error('[kizuna:midtrans] status reconciliation failed', endpoint, error);
        continue;
      }

      if (!response.ok) continue;
      try {
        data = (await response.json()) as typeof data;
      } catch (error) {
        console.error('[kizuna:midtrans] status reconciliation returned invalid JSON', endpoint, error);
        continue;
      }

      const gross = Number(data?.gross_amount);
      if (
        data?.order_id === order.id &&
        data.transaction_status &&
        Number.isFinite(gross) &&
        Math.round(gross) === order.totals.total
      ) {
        break;
      }
      data = undefined;
    }

    if (!data?.transaction_status) {
      console.error('[kizuna:midtrans] status reconciliation did not find a matching transaction', order.id);
      return null;
    }

    const status = paymentStatusFromMidtrans(data.transaction_status, data.fraud_status);
    const result = await this.updatePaymentStatus(order.id, status, data.payment_type);
    return result?.order ?? null;
  }

  async listForOutlet(code: string) {
    if (this.db) {
      const outlet = await this.outletByCode(code.toUpperCase());
      if (!outlet) return [];
      const rows = await this.db.select().from(ordersTable).where(eq(ordersTable.outletId, outlet.id));
      const result: StoredOrder[] = [];
      for (const row of rows) {
        const items = await this.db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, row.id));
        result.push(this.rowToOrder(row, items, outlet));
      }
      return result;
    }
    return [...this.orders.values()].filter((order) => order.outletCode === code.toUpperCase());
  }
}

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly auth: AuthService
  ) {}

  private async staff(req: CookieRequest, outletCode?: string, allowedRoles?: string[]) {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan outlet');
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Jabatan Anda tidak memiliki izin untuk aksi ini');
    }
    if (outletCode && user.outletCode !== outletCode.toUpperCase()) {
      throw new ForbiddenException('Anda hanya dapat mengakses outlet sendiri');
    }
    return user;
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  async create(@Body() body: unknown) {
    return this.orders.create(body);
  }

  @Post('pos')
  @Header('Cache-Control', 'no-store')
  async createPos(@Body() body: unknown, @Req() req: CookieRequest) {
    const user = await this.staff(req);
    if (!roleHasModule(user.role, 'pos')) {
      throw new ForbiddenException('Peran Anda tidak punya izin modul POS');
    }
    return this.orders.createPos(user, body);
  }

  @Get(':id/status')
  @Header('Cache-Control', 'no-store')
  async status(@Param('id') id: string) {
    return this.orders.status(id);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  async get(@Param('id') id: string, @Req() req: CookieRequest) {
    const user = await this.staff(req, undefined, ['waiter', 'kasir', 'chef', 'inventory', 'manajer', 'finance']);
    const order = await this.orders.get(id);
    if (!order) throw new BadRequestException('Pesanan tidak ditemukan');
    if (order.outletCode !== user.outletCode) throw new ForbiddenException('Pesanan milik outlet lain');
    return order;
  }

  @Get('outlet/:code')
  @Header('Cache-Control', 'no-store')
  async list(@Param('code') code: string, @Req() req: CookieRequest) {
    await this.staff(req, code, ['waiter', 'kasir', 'chef', 'inventory', 'manajer', 'finance']);
    return this.orders.listForOutlet(code.toUpperCase());
  }

  @Post(':id/status')
  async update(@Param('id') id: string, @Body() body: { status: StoredOrder['status'] }, @Req() req: CookieRequest) {
    const user = await this.staff(req);
    if (!roleHasModule(user.role, 'kds')) throw new ForbiddenException('Peran Anda tidak punya izin modul KDS');
    const order = await this.orders.get(id);
    if (!order) throw new BadRequestException('Pesanan tidak ditemukan');
    if (order.outletCode !== user.outletCode) throw new ForbiddenException('Pesanan milik outlet lain');
    return this.orders.updateStatus(id, body.status);
  }
}

@Module({ imports: [AuthModule, OutletBridgeModule], controllers: [OrdersController], providers: [OrdersService], exports: [OrdersService] })
export class OrdersModule {}
