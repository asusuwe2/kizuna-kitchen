import { BadRequestException, Body, Controller, Get, HttpException, Injectable, Module, Param, Post, Query, Req } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { OrdersModule, OrdersService } from './orders';
import { assertSameOrigin, type CookieRequest } from '../common/cookies';
import { paymentStatusFromMidtrans } from './payment-state';

interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
}

const PAYMENT_CHANNELS: Record<string, string[]> = {
  QRIS: ['qris', 'other_qris'],
  'Virtual Account': ['bca_va', 'bni_va', 'bri_va', 'permata_va', 'other_va'],
  'E-wallet': ['gopay', 'shopeepay'],
  'Kartu kredit': ['credit_card'],
  'Tunai di kasir': []
};

@Injectable()
export class PaymentsService {
  constructor(private readonly orders: OrdersService) {}

  private get serverKey() {
    return process.env.MIDTRANS_SERVER_KEY?.trim();
  }

  private assertConfigured() {
    if (!this.serverKey) {
      throw new HttpException(
        {
          error: 'payment_not_configured',
          message: 'Pembayaran online belum dikonfigurasi. Pilih tunai di kasir atau hubungi admin.'
        },
        503
      );
    }
  }

  /** Snap only returns to origins we own; prevents open-redirect abuse. */
  private safeFinishUrl(value: string | undefined) {
    if (!value) return undefined;
    const allowed = (process.env.WEB_ORIGIN ?? 'http://127.0.0.1:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
    if (!allowed.some((origin) => value.startsWith(`${origin}/`))) {
      throw new BadRequestException('finishUrl harus berada di origin web Kizuna.');
    }
    return value;
  }

  verifySignature(payload: MidtransNotification) {
    this.assertConfigured();
    const raw = `${payload.order_id}${payload.status_code}${payload.gross_amount}${this.serverKey}`;
    return createHash('sha512').update(raw).digest('hex') === payload.signature_key;
  }

  /** Midtrans requires sum(price * quantity) of item_details to equal gross_amount. */
  private buildItemDetails(order: NonNullable<Awaited<ReturnType<OrdersService['get']>>>) {
    const items: { id: string; price: number; quantity: number; name: string }[] = order.lines.map((line) => ({
      id: line.id,
      price: Math.round(line.price),
      quantity: line.qty,
      name: line.name.slice(0, 50)
    }));
    const t = order.totals;
    const extras = [
      { id: 'tax', name: 'Pajak', price: Math.round(t.tax) },
      { id: 'service', name: 'Service charge', price: Math.round(t.service) },
      { id: 'discount', name: 'Diskon', price: -Math.round((t.promoDiscount ?? 0) + (t.pointsDiscount ?? 0)) }
    ];
    for (const extra of extras) if (extra.price !== 0) items.push({ ...extra, quantity: 1 });
    const sum = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const diff = order.totals.total - sum;
    if (diff !== 0) items.push({ id: 'rounding', name: 'Pembulatan', price: diff, quantity: 1 });
    return items;
  }

  async createSnapTransaction(body: { orderId?: string; finishUrl?: string }) {
    this.assertConfigured();
    if (!body.orderId) throw new BadRequestException('orderId wajib diisi.');
    const order = await this.orders.get(body.orderId);
    if (!order) throw new HttpException('Pesanan tidak ditemukan', 404);
    if (order.status === 'paid') throw new BadRequestException('Pesanan ini sudah dibayar.');

    const finishUrl = this.safeFinishUrl(body.finishUrl);
    const enabledPayments = PAYMENT_CHANNELS[order.paymentMethod] ?? [];
    if (enabledPayments.length === 0) {
      throw new BadRequestException('Metode pembayaran ini tidak memakai Midtrans.');
    }

    const endpoint =
      process.env.MIDTRANS_IS_PRODUCTION === 'true'
        ? 'https://app.midtrans.com/snap/v1/transactions'
        : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    let response: Response;
    try {
      response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${this.serverKey}:`).toString('base64')}`
      },
      body: JSON.stringify({
        transaction_details: { order_id: order.id, gross_amount: order.totals.total },
        item_details: this.buildItemDetails(order),
        customer_details: {
          first_name: (order.customer.name || 'Tamu').slice(0, 50),
          ...(order.customer.email ? { email: order.customer.email } : {})
        },
        enabled_payments: enabledPayments,
        ...(finishUrl
          ? {
              callbacks: {
                finish: finishUrl,
                error: finishUrl,
                pending: finishUrl
              }
            }
          : {})
      })
      });
    } catch (error) {
      console.error('[kizuna:midtrans] fetch failed', error);
      throw new HttpException({ error: 'midtrans_unreachable', message: 'Midtrans tidak dapat dihubungi.' }, 502);
    }

    if (!response.ok) {
      const detail = await response.text();
      console.error('[kizuna:midtrans]', response.status, detail.slice(0, 500));
      throw new HttpException({ error: 'midtrans_error', message: 'Midtrans menolak transaksi.' }, 502);
    }

    return (await response.json()) as { token: string; redirect_url: string };
  }

  async handleNotification(payload: MidtransNotification) {
    if (!this.verifySignature(payload)) {
      throw new HttpException('Signature Midtrans tidak valid', 401);
    }

    const order = await this.orders.get(payload.order_id);
    if (!order) throw new HttpException('Pesanan tidak ditemukan', 404);

    const gross = Number(payload.gross_amount);
    if (!Number.isFinite(gross) || Math.round(gross) !== order.totals.total) {
      throw new BadRequestException('Nominal notifikasi tidak cocok dengan pesanan.');
    }

    const status = paymentStatusFromMidtrans(payload.transaction_status, payload.fraud_status);

    if (order.status === status) {
      return { received: true, orderId: order.id, status, updated: false };
    }

    const result = await this.orders.updatePaymentStatus(order.id, status, payload.payment_type);
    if (!result) throw new HttpException('Pesanan tidak ditemukan', 404);
    return {
      received: true,
      orderId: order.id,
      status: result.order.status,
      updated: result.updated
    };
  }

  async debugStatus(orderId: string, token?: string) {
    this.assertConfigured();
    const endpoints =
      process.env.MIDTRANS_IS_PRODUCTION === 'true'
        ? ['https://api.midtrans.com', 'https://api.sandbox.midtrans.com']
        : ['https://api.sandbox.midtrans.com', 'https://api.midtrans.com'];
    const results = [];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${endpoint}/v2/${encodeURIComponent(orderId)}/status`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Basic ${Buffer.from(`${this.serverKey}:`).toString('base64')}`
          },
          cache: 'no-store'
        });
        const text = await response.text();
        let data: unknown;
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
        results.push({ endpoint, status: response.status, data });
      } catch (error) {
        results.push({ endpoint, error: error instanceof Error ? error.message : String(error) });
      }
    }

    if (token) {
      const endpoint = 'https://app.sandbox.midtrans.com';
      try {
        const response = await fetch(`${endpoint}/snap/v1/transactions/${encodeURIComponent(token)}`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Basic ${Buffer.from(`${this.serverKey}:`).toString('base64')}`
          },
          cache: 'no-store'
        });
        const text = await response.text();
        let data: unknown;
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
        results.push({ endpoint: `${endpoint}/snap/v1/transactions`, status: response.status, data });
      } catch (error) {
        results.push({
          endpoint: `${endpoint}/snap/v1/transactions`,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    return results;
  }
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('midtrans/snap')
  create(@Body() body: { orderId?: string; finishUrl?: string }, @Req() req: CookieRequest) {
    assertSameOrigin(req);
    return this.payments.createSnapTransaction(body);
  }

  /** Configure this URL in Midtrans Dashboard → Settings → Payment Notification. */
  @Post('midtrans/webhook')
  webhook(@Body() body: MidtransNotification) {
    return this.payments.handleNotification(body);
  }

  @Get('midtrans/debug-status/:orderId')
  debugStatus(@Param('orderId') orderId: string, @Query('token') token?: string) {
    return this.payments.debugStatus(orderId, token);
  }
}

@Module({ imports: [OrdersModule], controllers: [PaymentsController], providers: [PaymentsService] })
export class PaymentsModule {}
