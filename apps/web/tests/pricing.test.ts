import { describe, expect, it } from 'vitest';
import { calcTotals, formatIDR, openStatus, pointsForTotal } from '@kizuna/shared';

const lines = [{ price: 68_000, qty: 1 }, { price: 45_000, qty: 2 }];

describe('calcTotals', () => {
  it('menghitung subtotal, pajak 10%, dan service 5%', () => {
    const totals = calcTotals({ lines });
    expect(totals.subtotal).toBe(158_000);
    expect(totals.tax).toBe(15_800);
    expect(totals.service).toBe(7_900);
    expect(totals.total).toBe(181_700);
    expect(totals.pointsEarned).toBe(15);
  });

  it('menerapkan promo 10% dengan batas maksimal Rp50.000', () => {
    const totals = calcTotals({ lines, promoValid: true });
    expect(totals.promoDiscount).toBe(15_800);
    const big = calcTotals({ lines: [{ price: 900_000, qty: 1 }], promoValid: true });
    expect(big.promoDiscount).toBe(50_000);
  });

  it('menukar poin maksimal 50% subtotal', () => {
    const totals = calcTotals({ lines, usePoints: true });
    expect(totals.pointsDiscount).toBeGreaterThan(0);
    expect(totals.pointsDiscount).toBeLessThanOrEqual(totals.subtotal * 0.5);
    expect(totals.total).toBeLessThan(181_700);
  });

  it('tidak pernah menghasilkan total negatif', () => {
    const totals = calcTotals({ lines: [{ price: 10_000, qty: 1 }], promoValid: true, usePoints: true });
    expect(totals.total).toBeGreaterThanOrEqual(0);
  });
});

describe('utilitas', () => {
  it('memformat rupiah tanpa desimal', () => {
    expect(formatIDR(183_280)).toContain('183.280');
  });

  it('menghitung poin dari subtotal', () => {
    expect(pointsForTotal(181_700)).toBe(18);
  });

  it('menentukan status buka outlet (10.00–22.00)', () => {
    expect(openStatus(12 * 60).open).toBe(true);
    expect(openStatus(23 * 60 + 30).open).toBe(false);
  });
});
