import { describe, expect, it } from 'vitest';
import {
  cartLineSchema,
  checkoutSchema,
  emailSchema,
  reservationSchema,
  staffIdSchema,
  verifyOtpSchema
} from '@kizuna/shared';

const validCheckout = {
  orderType: 'dine-in' as const,
  outletCode: 'KZ-GI',
  paymentMethod: 'QRIS' as const,
  name: 'Tamu Kizuna',
  email: 'tamu@kizuna.id',
  lines: [{ id: 'shoyu-ramen', qty: 2 }]
};

describe('checkoutSchema', () => {
  it('menerima pesanan valid', () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });

  it('menolak keranjang kosong', () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, lines: [] }).success).toBe(false);
  });

  it('menolak email tidak valid', () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, email: 'bukan-email' }).success).toBe(false);
  });

  it('menolak qty di luar 1–99', () => {
    expect(cartLineSchema.safeParse({ id: 'miso-ramen', qty: 0 }).success).toBe(false);
    expect(cartLineSchema.safeParse({ id: 'miso-ramen', qty: 100 }).success).toBe(false);
  });

  it('menolak metode bayar di luar enum Midtrans', () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, paymentMethod: 'Bitcoin' }).success).toBe(false);
  });
});

describe('reservationSchema', () => {
  const base = {
    name: 'Ayu',
    email: 'ayu@kizuna.id',
    date: '2026-12-24',
    time: '19:00',
    people: 4,
    outletCode: 'KZ-GI'
  };

  it('menerima reservasi 1–20 tamu', () => {
    expect(reservationSchema.safeParse(base).success).toBe(true);
  });

  it('menolak jumlah tamu berlebihan', () => {
    expect(reservationSchema.safeParse({ ...base, people: 40 }).success).toBe(false);
  });

  it('menolak format tanggal salah', () => {
    expect(reservationSchema.safeParse({ ...base, date: '24-12-2026' }).success).toBe(false);
  });
});

describe('auth schemas', () => {
  it('hanya menerima kode OTP 6 digit', () => {
    expect(verifyOtpSchema.safeParse({ identifier: 'a@b.co', code: '123456' }).success).toBe(true);
    expect(verifyOtpSchema.safeParse({ identifier: 'a@b.co', code: '12345' }).success).toBe(false);
  });

  it('memvalidasi format ID karyawan', () => {
    expect(staffIdSchema.safeParse('KZ-GI-WTR01').success).toBe(true);
    expect(staffIdSchema.safeParse('KZ-GI-WTR1').success).toBe(false);
    expect(staffIdSchema.safeParse('employee-1').success).toBe(false);
  });

  it('menolak email tanpa domain', () => {
    expect(emailSchema.safeParse('tamu@').success).toBe(false);
  });
});
